<?php
/**
 * Iscrizione e accesso dei centri media (piano 2026-11-29-centri-media dell'app). Niente password: un link via email
 * che vale 15 minuti e una volta sola. Dalla 1.5 chi si iscrive entra subito e il lead resta anche qui (utente
 * «Centro media» con azienda, consenso e stato); l'app lo riceve se risponde.
 */

defined( 'ABSPATH' ) || exit;

function itcm_utente_lead() {
	$u = wp_get_current_user();
	if ( ! $u || ! $u->exists() || ! in_array( 'centro_media', (array) $u->roles, true ) ) {
		return null;
	}
	return $u;
}

/**
 * Stato del lead: quello dell'app se l'app lo conosce (in cache 5 minuti, una sospensione arriva entro 5 minuti),
 * altrimenti quello salvato qui all'iscrizione (dalla 1.5: l'iscrizione non dipende più dall'app).
 * «attivo» = vede roster e Media Kit; «da_verif» = vede il roster, i Media Kit dopo la verifica del team.
 */
function itcm_stato_lead( $u = null ) {
	$u = $u ? $u : itcm_utente_lead();
	if ( ! $u ) {
		return '';
	}
	$chiave = 'itcm_stato_' . $u->ID;
	$stato  = get_transient( $chiave );
	if ( false === $stato ) {
		$r     = itcm_chiama( 'GET', 'lead/', null, array( 'email' => $u->user_email ) );
		$stato = $r['errore'] ? '' : (string) ( $r['dati']['stato'] ?? '' );
		if ( ! $r['errore'] && ! empty( $r['dati']['id'] ) ) {
			update_user_meta( $u->ID, 'itcm_lead_id', sanitize_text_field( (string) $r['dati']['id'] ) );
		}
		$locale = (string) get_user_meta( $u->ID, 'itcm_stato', true );
		if ( '' === $stato || ( 'da_verif' === $stato && 'attivo' === $locale ) ) {
			$stato = $locale ? $locale : ( itcm_email_di_lavoro( $u->user_email ) ? 'attivo' : 'da_verif' );
		}
		set_transient( $chiave, $stato, 5 * MINUTE_IN_SECONDS );
	}
	if ( 'sospeso' === $stato ) {
		wp_logout();
	}
	return $stato;
}

/** Le caselle personali (gmail, libero…) non aprono i Media Kit da sole: li apre il team dopo un controllo. */
function itcm_email_di_lavoro( $email ) {
	$dominio = strtolower( (string) substr( strrchr( (string) $email, '@' ), 1 ) );
	$liberi  = array( 'gmail.com', 'googlemail.com', 'yahoo.com', 'yahoo.it', 'hotmail.com', 'hotmail.it', 'outlook.com', 'outlook.it', 'live.com', 'live.it', 'msn.com', 'icloud.com', 'me.com', 'aol.com', 'libero.it', 'virgilio.it', 'tiscali.it', 'alice.it', 'tim.it', 'email.it', 'inwind.it', 'fastwebnet.it', 'proton.me', 'protonmail.com', 'gmx.com', 'gmx.it', 'pec.it' );
	return '' !== $dominio && ! in_array( $dominio, $liberi, true );
}

function itcm_lead_id( $u = null ) {
	$u = $u ? $u : itcm_utente_lead();
	if ( ! $u ) {
		return '';
	}
	$id = (string) get_user_meta( $u->ID, 'itcm_lead_id', true );
	return $id ? $id : 'wp-' . $u->ID;   // lead solo in WordPress: serve a contare una volta per centro media
}

function itcm_manda_link( $u ) {
	$token = wp_generate_password( 40, false, false );
	update_user_meta( $u->ID, 'itcm_token', wp_hash_password( $token ) );
	update_user_meta( $u->ID, 'itcm_token_scade', time() + 15 * MINUTE_IN_SECONDS );
	$link  = add_query_arg( array( 'talent_accesso' => $token, 'u' => $u->ID ), home_url( '/' ) );
	$testo = "Ciao,\n\necco il link per entrare su talent di Influencee. Vale 15 minuti e una volta sola:\n\n" . $link . "\n\nSe non l’hai chiesto tu, ignora questa email.\n\nIl team di Influencee";
	$ok = wp_mail( $u->user_email, 'Il tuo link per entrare su talent', $testo, array( 'Content-Type: text/plain; charset=UTF-8', 'Reply-To: info@influencee.it' ) );
	update_user_meta( $u->ID, 'itcm_link_esito', ( $ok ? 'inviato' : 'non partito' ) . ' · ' . current_time( 'mysql' ) );
	return (bool) $ok;
}

/* 1.7.2: se un'email non parte, l'errore resta per lo staff (avviso in bacheca) invece di perdersi. */
add_action(
	'wp_mail_failed',
	function ( $e ) {
		$d = is_wp_error( $e ) ? $e->get_error_data() : array();
		update_option( 'itcm_ultimo_errore_mail', array( 'quando' => current_time( 'mysql' ), 'a' => implode( ', ', (array) ( $d['to'] ?? array() ) ), 'oggetto' => (string) ( $d['subject'] ?? '' ), 'errore' => is_wp_error( $e ) ? $e->get_error_message() : '' ), false );
	}
);
add_action(
	'admin_notices',
	function () {
		$e = get_option( 'itcm_ultimo_errore_mail' );
		if ( current_user_can( 'manage_options' ) && is_array( $e ) && ! empty( $e['quando'] ) ) {
			echo '<div class="notice notice-error"><p><strong>Un’email di talent non è partita</strong> (' . esc_html( $e['quando'] . ' · ' . $e['oggetto'] . ' → ' . $e['a'] ) . '): ' . esc_html( $e['errore'] ) . '</p></div>';
		}
	}
);

function itcm_limite( $nome, $max ) {
	$ip  = isset( $_SERVER['REMOTE_ADDR'] ) ? (string) $_SERVER['REMOTE_ADDR'] : '';
	$key = 'itcm_' . $nome . '_' . md5( $ip );
	$n   = (int) get_transient( $key );
	if ( $n >= $max ) {
		return false;
	}
	set_transient( $key, $n + 1, HOUR_IN_SECONDS );
	return true;
}

/**
 * Iscrizione (tre campi + consenso) o richiesta del link.
 * Dalla 1.5 (decisione di Giorgia del 03/12/2026: chi lascia il contatto vede subito il roster) l'iscrizione nuova
 * entra subito, senza aspettare l'email, e il lead arriva al team per email. L'app riceve il lead se risponde, ma non
 * è più necessaria. Un'email già iscritta riceve il link (mai l'accesso diretto: non si entra al posto di un altro).
 * Ritorna array( messaggio, utente da far entrare o null ).
 */
function itcm_iscrivi_o_accedi( $in ) {
	if ( ! itcm_limite( 'acc', 10 ) ) {
		return array( 'Troppe richieste: riprova fra un’ora.', null );
	}
	$email = strtolower( sanitize_email( (string) ( $in['email'] ?? '' ) ) );
	if ( ! is_email( $email ) ) {
		return array( 'Scrivi un’email valida.', null );
	}
	$u = get_user_by( 'email', $email );
	if ( ! empty( $in['iscrizione'] ) && ! $u ) {
		if ( empty( $in['consenso'] ) ) {
			return array( 'Per entrare serve il consenso all’uso dei dati.', null );
		}
		$nome    = sanitize_text_field( (string) ( $in['nome'] ?? '' ) );
		$azienda = sanitize_text_field( (string) ( $in['azienda'] ?? '' ) );
		$tel     = itcm_telefono( $in['telefono'] ?? '' );
		$news    = ! empty( $in['newsletter'] );
		if ( '' === $tel ) {
			return array( 'Scrivi un numero di telefono valido: ci serve per ricontattarti sulle richieste.', null );
		}
		$id      = wp_insert_user( array( 'user_login' => $email, 'user_email' => $email, 'user_pass' => wp_generate_password( 32 ), 'role' => 'centro_media', 'display_name' => $nome ? $nome : $email ) );
		if ( is_wp_error( $id ) ) {
			return array( 'Iscrizione non riuscita: riprova.', null );
		}
		$u     = get_user_by( 'id', $id );
		$stato = itcm_email_di_lavoro( $email ) ? 'attivo' : 'da_verif';
		update_user_meta( $id, 'itcm_azienda', $azienda );
		update_user_meta( $id, 'itcm_telefono', $tel );
		update_user_meta( $id, 'itcm_stato', $stato );
		update_user_meta( $id, 'itcm_newsletter', $news ? 1 : 0 );
		update_user_meta( $id, 'itcm_consenso', ITCM_CONSENSO . ' · ' . current_time( 'mysql' ) );
		$r = itcm_chiama( 'POST', 'lead/', array( 'nome' => $nome, 'azienda' => $azienda, 'email' => $email, 'telefono' => $tel, 'consenso' => ITCM_CONSENSO, 'newsletter' => $news ) );
		if ( ! $r['errore'] && ! empty( $r['dati']['id'] ) ) {
			update_user_meta( $id, 'itcm_lead_id', sanitize_text_field( (string) $r['dati']['id'] ) );
		}
		// 1.8.3 (Giorgia, 04/12/2026): ogni nuovo iscritto arriva anche a Fabrizia e Manuel, come le richieste
		$a     = itcm_destinatari_richieste();
		$testo = "Nuovo centro media iscritto su talent.\n\nNome: {$nome}\nAzienda: {$azienda}\nEmail: {$email}\nTelefono: {$tel}\nNewsletter: " . ( $news ? 'sì' : 'no' ) . "\n\n"
			. ( 'attivo' === $stato ? 'Email di lavoro: vede già roster e Media Kit.' : 'Email personale: vede il roster; i Media Kit si aprono quando lo verificate in talent › Utenti › «Apri i Media Kit».' );
		wp_mail( $a, 'Nuovo iscritto su talent: ' . ( $azienda ? $azienda : $email ) . ( $nome ? ' · ' . $nome : '' ), $testo . "\n\nTutti gli iscritti: " . admin_url( 'users.php?role=centro_media' ), array( 'Content-Type: text/plain; charset=UTF-8', 'Reply-To: ' . $email ) );
		return array( '', $u );
	}
	// 1.7.2 (Giorgia, 04/12/2026): il link per rientrare è solo per chi si è già iscritto; agli altri lo diciamo chiaro.
	if ( ! $u ) {
		return array( 'Questa email non è ancora iscritta a talent: la prima volta compila il modulo «Apri i Media Kit» qui sopra ed entri subito. Il link serve solo per rientrare.', null );
	}
	if ( ! in_array( 'centro_media', (array) $u->roles, true ) ) {
		return array( 'Questa email è di un account del team di Influencee: entra da talent.influencee.it/wp-admin con la tua password.', null );
	}
	if ( ! itcm_manda_link( $u ) ) {
		return array( 'Non siamo riusciti a mandarti l’email: riprova fra qualche minuto o scrivi a info@influencee.it.', null );
	}
	// 1.8.3 (Giorgia, 04/12/2026): anche chi chiede il link per rientrare arriva al team. Il link non si inoltra mai:
	// è personale e fa entrare nell'account.
	$az = (string) get_user_meta( $u->ID, 'itcm_azienda', true );
	wp_mail(
		itcm_destinatari_richieste(),
		'Rientra su talent: ' . ( $az ? $az : $email ) . ( $u->display_name && $u->display_name !== $email ? ' · ' . $u->display_name : '' ),
		"Un iscritto ha chiesto il link per rientrare su talent.\n\nNome: {$u->display_name}\nAzienda: {$az}\nEmail: {$email}\nTelefono: " . get_user_meta( $u->ID, 'itcm_telefono', true ) . "\n\nIl link è andato solo a lui (è personale). Tutti gli iscritti: " . admin_url( 'users.php?role=centro_media' ),
		array( 'Content-Type: text/plain; charset=UTF-8', 'Reply-To: ' . $email )
	);
	return array( 'Ti abbiamo mandato il link a ' . $email . ': aprilo entro 15 minuti. Se non lo trovi, guarda nello spam o nelle promozioni.', null );
}

/* Il modulo si gestisce prima della pagina, così chi si iscrive entra subito e va al roster. */
add_action(
	'template_redirect',
	function () {
		if ( 'POST' !== ( $_SERVER['REQUEST_METHOD'] ?? '' ) || ! isset( $_POST['itcm_accesso'] ) || ! check_admin_referer( 'itcm_accesso' ) ) {
			return;
		}
		list( $msg, $u ) = itcm_iscrivi_o_accedi( wp_unslash( $_POST ) );
		if ( $u ) {
			wp_set_current_user( $u->ID );
			wp_set_auth_cookie( $u->ID, true, is_ssl() );
			delete_transient( 'itcm_stato_' . $u->ID );
			wp_safe_redirect( home_url( '/creator-roster/' ) );
			exit;
		}
		$GLOBALS['itcm_msg_accesso'] = $msg;
	},
	5
);

/* Il team apre i Media Kit a chi si è iscritto con un'email personale: talent › Utenti › «Apri i Media Kit». */
add_filter(
	'user_row_actions',
	function ( $azioni, $u ) {
		if ( current_user_can( 'edit_users' ) && in_array( 'centro_media', (array) $u->roles, true ) && 'attivo' !== get_user_meta( $u->ID, 'itcm_stato', true ) ) {
			$azioni['itcm_verifica'] = '<a href="' . esc_url( wp_nonce_url( admin_url( 'admin-post.php?action=itcm_verifica&u=' . $u->ID ), 'itcm_verifica_' . $u->ID ) ) . '">Apri i Media Kit</a>';
		}
		return $azioni;
	},
	10,
	2
);

add_action(
	'admin_post_itcm_verifica',
	function () {
		$id = (int) ( $_GET['u'] ?? 0 );
		if ( ! current_user_can( 'edit_users' ) || ! check_admin_referer( 'itcm_verifica_' . $id ) ) {
			wp_die( 'Non puoi farlo.' );
		}
		update_user_meta( $id, 'itcm_stato', 'attivo' );
		delete_transient( 'itcm_stato_' . $id );
		wp_safe_redirect( admin_url( 'users.php?role=centro_media' ) );
		exit;
	}
);

/* Il link dell'email: una volta sola, 15 minuti. */
add_action(
	'template_redirect',
	function () {
		if ( empty( $_GET['talent_accesso'] ) || empty( $_GET['u'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification
			return;
		}
		$u     = get_user_by( 'id', (int) $_GET['u'] ); // phpcs:ignore WordPress.Security.NonceVerification
		$token = sanitize_text_field( wp_unslash( $_GET['talent_accesso'] ) ); // phpcs:ignore WordPress.Security.NonceVerification
		$ok    = $u && in_array( 'centro_media', (array) $u->roles, true ) && (int) get_user_meta( $u->ID, 'itcm_token_scade', true ) >= time()
			&& wp_check_password( $token, (string) get_user_meta( $u->ID, 'itcm_token', true ), $u->ID );
		if ( $u ) {
			delete_user_meta( $u->ID, 'itcm_token' );
			delete_user_meta( $u->ID, 'itcm_token_scade' );
		}
		if ( ! $ok ) {
			wp_die( 'Il link è scaduto o è già stato usato. Chiedine uno nuovo dalla pagina di accesso.', 'Link scaduto', array( 'response' => 403 ) );
		}
		wp_set_auth_cookie( $u->ID, false, is_ssl() );
		delete_transient( 'itcm_stato_' . $u->ID );
		wp_safe_redirect( home_url( '/' ) );
		exit;
	}
);

add_shortcode(
	'talent_accesso',
	function () {
		$msg = (string) ( $GLOBALS['itcm_msg_accesso'] ?? '' );
		if ( itcm_utente_lead() ) {
			$stato = itcm_stato_lead();
			return '<div class="itcm"><p>Sei dentro: <a href="' . esc_url( home_url( '/creator-roster/' ) ) . '">apri il roster</a>.' . ( 'da_verif' === $stato ? ' I Media Kit si aprono appena verifichiamo la tua email: intanto puoi preparare la selezione.' : '' ) . '</p></div>';
		}
		$h  = '<div class="itcm itcm-accesso">';
		$h .= $msg ? '<p class="itcm-msg" role="status">' . esc_html( $msg ) . '</p>' : '';
		$h .= '<form method="post" class="itcm-form">' . wp_nonce_field( 'itcm_accesso', '_wpnonce', true, false ) . '<input type="hidden" name="itcm_accesso" value="1"><input type="hidden" name="iscrizione" value="1">';
		$h .= '<h2>Apri i Media Kit</h2><p>Quattro campi e sei dentro. Con un’email di lavoro i Media Kit si aprono subito.</p>';
		$h .= '<label>Nome <input name="nome" required maxlength="120" autocomplete="name"></label>';
		$h .= '<label>Azienda <input name="azienda" required maxlength="160" autocomplete="organization"></label>';
		$h .= '<label>Email di lavoro <input type="email" name="email" required maxlength="254" autocomplete="email"></label>';
		$h .= '<label>Telefono <input type="tel" name="telefono" required maxlength="30" autocomplete="tel" placeholder="+39 333 1234567"></label>';
		$h .= '<label class="itcm-check"><input type="checkbox" name="consenso" value="1" required><span>Acconsento all’uso dei miei dati per l’accesso a talent e per le richieste (<a href="https://influencee.it/privacy-policy/" target="_blank" rel="noopener">informativa</a>).</span></label>';
		$h .= '<label class="itcm-check"><input type="checkbox" name="newsletter" value="1"><span>Mandatemi la newsletter (facoltativa).</span></label>';
		$h .= '<button type="submit" class="itcm-btn">Entra</button></form>';
		$h .= '<form method="post" class="itcm-form itcm-gia">' . wp_nonce_field( 'itcm_accesso', '_wpnonce', true, false ) . '<input type="hidden" name="itcm_accesso" value="1"><p>Sei già iscritto? Ti mandiamo il link.</p><label>Email <input type="email" name="email" required maxlength="254" autocomplete="email"></label><button type="submit" class="itcm-btn itcm-btn--linea">Mandami il link</button></form></div>';
		return $h;
	}
);

/* 1.9: in talent › Utenti, azienda e telefono degli iscritti, per richiamarli. */
add_filter(
	'manage_users_columns',
	function ( $c ) {
		$c['itcm_azienda']  = 'Azienda';
		$c['itcm_telefono'] = 'Telefono';
		return $c;
	}
);
add_filter(
	'manage_users_custom_column',
	function ( $out, $col, $id ) {
		if ( 'itcm_azienda' === $col ) {
			return esc_html( (string) get_user_meta( $id, 'itcm_azienda', true ) );
		}
		if ( 'itcm_telefono' === $col ) {
			$t = (string) get_user_meta( $id, 'itcm_telefono', true );
			return $t ? '<a href="tel:' . esc_attr( $t ) . '">' . esc_html( $t ) . '</a>' : '—';
		}
		return $out;
	},
	10,
	3
);
