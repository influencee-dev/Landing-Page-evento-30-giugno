<?php
/**
 * 1.8: le email di talent partono da Brevo (dominio influencee.it già verificato), non dal server.
 * Il server di talent non è autorizzato a scrivere per influencee.it: Zoho scartava le email senza metterle in spam.
 * La chiave API di Brevo si mette in Impostazioni › Email di talent; non si mostra mai per intero.
 * Se Brevo non risponde, l'email prova a partire come prima e l'errore resta per lo staff.
 */
defined( 'ABSPATH' ) || exit;

const ITCM_POSTA = 'itcm_posta';

function itcm_posta_impostazioni() {
	$s = get_option( ITCM_POSTA, array() );
	$s = is_array( $s ) ? $s : array();
	// 1.8.2 (Giorgia, 04/12/2026): le richieste vanno in una lista loro, «Richieste Talent», creata da talent
	if ( ! isset( $s['lista_nome'] ) ) {
		$s['lista_nome'] = 'Richieste Talent';
		$s['lista']      = 0;
	}
	return array_merge( array( 'chiave' => '', 'mittente' => 'info@influencee.it', 'nome' => 'Influencee talent', 'ultimo' => '', 'lista' => 0, 'lista_nome' => 'Richieste Talent', 'lista_news' => 4 ), $s );
}

/** Id della lista delle richieste: quello scritto, o la lista con quel nome in Brevo (se non c'è, la crea). 0 se non riesce. */
function itcm_brevo_lista() {
	$s = itcm_posta_impostazioni();
	if ( (int) $s['lista'] > 0 || ! $s['chiave'] || '' === trim( (string) $s['lista_nome'] ) ) {
		return (int) $s['lista'];
	}
	$h    = array( 'api-key' => $s['chiave'], 'Content-Type' => 'application/json', 'Accept' => 'application/json' );
	$id   = 0;
	$nome = trim( (string) $s['lista_nome'] );
	for ( $off = 0; $off < 500 && ! $id; $off += 50 ) {
		$r = wp_remote_get( 'https://api.brevo.com/v3/contacts/lists?limit=50&offset=' . $off, array( 'timeout' => 10, 'headers' => $h ) );
		$j = is_wp_error( $r ) ? array() : json_decode( (string) wp_remote_retrieve_body( $r ), true );
		$l = (array) ( $j['lists'] ?? array() );
		foreach ( $l as $x ) {
			if ( 0 === strcasecmp( trim( (string) ( $x['name'] ?? '' ) ), $nome ) ) {
				$id = (int) $x['id'];
				break;
			}
		}
		if ( count( $l ) < 50 ) {
			break;
		}
	}
	if ( ! $id ) {
		$r  = wp_remote_post( 'https://api.brevo.com/v3/contacts/lists', array( 'timeout' => 10, 'headers' => $h, 'body' => wp_json_encode( array( 'name' => $nome, 'folderId' => 1 ) ) ) );
		$j  = is_wp_error( $r ) ? array() : json_decode( (string) wp_remote_retrieve_body( $r ), true );
		$id = (int) ( $j['id'] ?? 0 );
	}
	if ( $id ) {
		$o          = get_option( ITCM_POSTA, array() );
		$o          = is_array( $o ) ? $o : array();
		$o['lista'] = $id;
		$o['lista_nome'] = $nome;
		update_option( ITCM_POSTA, $o, false );
	}
	return $id;
}

/* Appena c'è la chiave, la lista si prepara (una volta: poi l'id resta salvato). */
add_action(
	'admin_init',
	function () {
		$s = itcm_posta_impostazioni();
		if ( current_user_can( 'manage_options' ) && $s['chiave'] && ! (int) $s['lista'] && ! get_transient( 'itcm_lista_tentata' ) ) {
			set_transient( 'itcm_lista_tentata', 1, 10 * MINUTE_IN_SECONDS );
			itcm_brevo_lista();
		}
	}
);

/** Indirizzi: stringa con virgole o array, anche nella forma «Nome <email>». */
function itcm_posta_indirizzi( $x ) {
	$out = array();
	foreach ( is_array( $x ) ? $x : explode( ',', (string) $x ) as $a ) {
		$a = trim( (string) $a );
		if ( preg_match( '/<([^>]+)>/', $a, $m ) ) {
			$a = $m[1];
		}
		$a = sanitize_email( $a );
		if ( is_email( $a ) ) {
			$out[ strtolower( $a ) ] = array( 'email' => $a );
		}
	}
	return array_values( $out );
}

/** Manda con Brevo. Ritorna true, oppure il messaggio d'errore. */
function itcm_posta_brevo( $a ) {
	$s = itcm_posta_impostazioni();
	$to = itcm_posta_indirizzi( $a['to'] ?? array() );
	if ( ! $to ) {
		return 'nessun destinatario valido';
	}
	$html     = false;
	$reply_to = '';
	$righe    = is_array( $a['headers'] ?? '' ) ? $a['headers'] : preg_split( '/\r?\n/', (string) ( $a['headers'] ?? '' ) );
	foreach ( $righe as $h ) {
		if ( stripos( $h, 'content-type:' ) === 0 && stripos( $h, 'text/html' ) !== false ) {
			$html = true;
		} elseif ( stripos( $h, 'reply-to:' ) === 0 ) {
			$r        = itcm_posta_indirizzi( trim( substr( $h, 9 ) ) );
			$reply_to = $r ? $r[0]['email'] : '';
		}
	}
	$msg  = (string) ( $a['message'] ?? '' );
	$body = array(
		'sender'  => array( 'email' => $s['mittente'], 'name' => $s['nome'] ),
		'to'      => count( $to ) > 50 ? array_slice( $to, 0, 50 ) : $to,
		'subject' => (string) ( $a['subject'] ?? '' ),
	);
	if ( $html ) {
		$body['htmlContent'] = $msg;
	} else {
		$body['textContent'] = $msg;
		$body['htmlContent'] = '<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5;white-space:pre-wrap">' . make_clickable( esc_html( $msg ) ) . '</div>';
	}
	if ( $reply_to ) {
		$body['replyTo'] = array( 'email' => $reply_to );
	}
	$r = wp_remote_post(
		'https://api.brevo.com/v3/smtp/email',
		array(
			'timeout' => 12,
			'headers' => array( 'api-key' => $s['chiave'], 'Content-Type' => 'application/json', 'Accept' => 'application/json' ),
			'body'    => wp_json_encode( $body ),
		)
	);
	if ( is_wp_error( $r ) ) {
		return $r->get_error_message();
	}
	$code = (int) wp_remote_retrieve_response_code( $r );
	if ( $code >= 200 && $code < 300 ) {
		return true;
	}
	$j = json_decode( (string) wp_remote_retrieve_body( $r ), true );
	return 'Brevo HTTP ' . $code . ( ! empty( $j['message'] ) ? ': ' . $j['message'] : '' );
}

/**
 * 1.8.1 (Giorgia, 04/12/2026): chi manda una richiesta da talent si salva anche nei contatti di Brevo,
 * nella lista dei preventivi (impostazione «lista»); chi ha chiesto la newsletter anche nella lista «lista_news».
 * $d: email, nome, azienda, fonte, budget, messaggio, id_richiesta, newsletter. Ritorna true o il messaggio d'errore.
 */
function itcm_brevo_contatto( $d ) {
	$s     = itcm_posta_impostazioni();
	$email = sanitize_email( (string) ( $d['email'] ?? '' ) );
	if ( ! $s['chiave'] ) {
		return 'chiave di Brevo non impostata';
	}
	if ( ! is_email( $email ) ) {
		return 'email non valida';
	}
	$parti = preg_split( '/\s+/', trim( (string) ( $d['nome'] ?? '' ) ), 2 );
	$attr  = array_filter(
		array(
			'FIRSTNAME'       => (string) ( $parti[0] ?? '' ),
			'LASTNAME'        => (string) ( $parti[1] ?? '' ),
			'NOME_AZIENDA'    => (string) ( $d['azienda'] ?? '' ),
			'TELEFONO'        => (string) ( $d['telefono'] ?? '' ),
			'SOURCE'          => (string) ( $d['fonte'] ?? 'talent.influencee.it' ),
			'BUDGET_CAMPAGNA' => (string) ( $d['budget'] ?? '' ),
			'MESSAGE_FORM'    => mb_substr( (string) ( $d['messaggio'] ?? '' ), 0, 1000 ),
			'ID_RICHIESTA'    => (string) ( $d['id_richiesta'] ?? '' ),
		),
		'strlen'
	);
	$liste = array_values( array_filter( array( itcm_brevo_lista(), ! empty( $d['newsletter'] ) ? (int) $s['lista_news'] : 0 ) ) );
	$body  = array( 'email' => $email, 'attributes' => (object) $attr, 'updateEnabled' => true );
	if ( $liste ) {
		$body['listIds'] = $liste;
	}
	$r = wp_remote_post(
		'https://api.brevo.com/v3/contacts',
		array(
			'timeout' => 10,
			'headers' => array( 'api-key' => $s['chiave'], 'Content-Type' => 'application/json', 'Accept' => 'application/json' ),
			'body'    => wp_json_encode( $body ),
		)
	);
	if ( is_wp_error( $r ) ) {
		return $r->get_error_message();
	}
	$code = (int) wp_remote_retrieve_response_code( $r );
	if ( $code >= 200 && $code < 300 ) {
		return true;
	}
	$j = json_decode( (string) wp_remote_retrieve_body( $r ), true );
	// un attributo che in Brevo non c'è più non deve far perdere il contatto: riprova con email e liste
	if ( 400 === $code && ! empty( $attr ) && false !== stripos( (string) ( $j['message'] ?? '' ), 'attribute' ) ) {
		$body['attributes'] = (object) array();
		$r                  = wp_remote_post( 'https://api.brevo.com/v3/contacts', array( 'timeout' => 10, 'headers' => array( 'api-key' => $s['chiave'], 'Content-Type' => 'application/json', 'Accept' => 'application/json' ), 'body' => wp_json_encode( $body ) ) );
		if ( ! is_wp_error( $r ) && (int) wp_remote_retrieve_response_code( $r ) < 300 ) {
			return true;
		}
	}
	return 'Brevo HTTP ' . $code . ( ! empty( $j['message'] ) ? ': ' . $j['message'] : '' );
}

/* Ogni wp_mail di talent passa da Brevo quando la chiave c'è. Allegati: non ne usiamo, in quel caso resta il server. */
add_filter(
	'pre_wp_mail',
	function ( $nulla, $a ) {
		$s = itcm_posta_impostazioni();
		if ( null !== $nulla || ! $s['chiave'] || ! empty( $a['attachments'] ) ) {
			return $nulla;
		}
		$esito = itcm_posta_brevo( $a );
		$to    = implode( ', ', wp_list_pluck( itcm_posta_indirizzi( $a['to'] ?? array() ), 'email' ) );
		$s['ultimo'] = current_time( 'mysql' ) . ' · ' . ( true === $esito ? 'partita da Brevo' : 'Brevo non riuscito (' . $esito . '), riprovo dal server' ) . ' · ' . $to . ' · ' . ( $a['subject'] ?? '' );
		update_option( ITCM_POSTA, $s, false );
		if ( true === $esito ) {
			return true;
		}
		update_option( 'itcm_ultimo_errore_mail', array( 'quando' => current_time( 'mysql' ), 'a' => $to, 'oggetto' => (string) ( $a['subject'] ?? '' ), 'errore' => 'Brevo: ' . $esito ), false );
		return null; // prova il server, come prima
	},
	10,
	2
);

/* Impostazioni › Email di talent: chiave Brevo e email di prova. */
add_action(
	'admin_menu',
	function () {
		add_options_page( 'Email di talent', 'Email di talent', 'manage_options', 'itcm-posta', 'itcm_posta_pagina' );
	}
);

function itcm_posta_pagina() {
	if ( ! current_user_can( 'manage_options' ) ) {
		return;
	}
	$s   = itcm_posta_impostazioni();
	$msg = '';
	if ( isset( $_POST['itcm_posta'] ) && check_admin_referer( 'itcm_posta' ) ) {
		$in    = wp_unslash( $_POST );
		$nuova = trim( sanitize_text_field( (string) ( $in['chiave'] ?? '' ) ) );
		if ( '' !== $nuova ) {
			$s['chiave'] = $nuova;
		}
		if ( ! empty( $in['togli'] ) ) {
			$s['chiave'] = '';
		}
		$m = sanitize_email( (string) ( $in['mittente'] ?? '' ) );
		if ( is_email( $m ) ) {
			$s['mittente'] = $m;
		}
		$s['nome']       = sanitize_text_field( (string) ( $in['nome'] ?? $s['nome'] ) );
		$nuovo_nome      = sanitize_text_field( (string) ( $in['lista_nome'] ?? $s['lista_nome'] ) );
		$s['lista']      = $nuovo_nome !== $s['lista_nome'] ? 0 : absint( $in['lista'] ?? $s['lista'] );
		$s['lista_nome'] = $nuovo_nome;
		$s['lista_news'] = absint( $in['lista_news'] ?? $s['lista_news'] );
		update_option( ITCM_POSTA, $s, false );
		$msg = 'Salvato.';
		$prova = sanitize_email( (string) ( $in['prova'] ?? '' ) );
		if ( is_email( $prova ) ) {
			$ok  = wp_mail( $prova, 'Prova email di talent', "Se leggi questa email, le email di talent arrivano.\n\nInviata da " . home_url( '/' ) );
			$s   = itcm_posta_impostazioni();
			$msg .= ' Email di prova a ' . $prova . ': ' . ( $ok ? 'partita' : 'non partita' ) . ' (' . $s['ultimo'] . ').';
		}
		delete_option( 'itcm_ultimo_errore_mail' );
	}
	$coda = $s['chiave'] ? '…' . substr( $s['chiave'], -4 ) : '';
	echo '<div class="wrap"><h1>Email di talent</h1>';
	echo $msg ? '<div class="notice notice-info"><p>' . esc_html( $msg ) . '</p></div>' : '';
	echo '<p>Le email di talent (link per entrare, richieste di selezione, richieste dai Media Kit, nuovi iscritti) partono da Brevo con il dominio influencee.it, così arrivano anche alle caselle Zoho del team. Chi manda una richiesta si salva anche nei contatti di Brevo.</p>';
	echo '<form method="post">';
	wp_nonce_field( 'itcm_posta' );
	echo '<input type="hidden" name="itcm_posta" value="1"><table class="form-table">';
	echo '<tr><th>Chiave API di Brevo</th><td><input type="password" name="chiave" class="regular-text" autocomplete="off" placeholder="' . esc_attr( $coda ? 'impostata (' . $coda . '): lascia vuoto per tenerla' : 'xkeysib-…' ) . '"><p class="description">Brevo › Impostazioni › SMTP e API › Chiavi API › «Genera una nuova chiave». Non la scrivere in chat o per email.</p>' . ( $coda ? '<label><input type="checkbox" name="togli" value="1"> Togli la chiave (le email tornano a partire dal server)</label>' : '' ) . '</td></tr>';
	echo '<tr><th>Mittente</th><td><input name="mittente" class="regular-text" value="' . esc_attr( $s['mittente'] ) . '"><p class="description">Deve essere un mittente attivo in Brevo.</p></td></tr>';
	echo '<tr><th>Nome del mittente</th><td><input name="nome" class="regular-text" value="' . esc_attr( $s['nome'] ) . '"></td></tr>';
	echo '<tr><th>Lista Brevo delle richieste</th><td><input name="lista_nome" class="regular-text" value="' . esc_attr( (string) $s['lista_nome'] ) . '"> <input type="hidden" name="lista" value="' . esc_attr( (string) $s['lista'] ) . '"><p class="description">Chi manda una richiesta di selezione o dal Media Kit si salva in Brevo in questa lista. Se non esiste, talent la crea. ' . ( (int) $s['lista'] ? 'Lista collegata: n. ' . (int) $s['lista'] . '.' : 'Non ancora collegata.' ) . '</p></td></tr>';
	echo '<tr><th>Lista Brevo newsletter</th><td><input type="number" min="0" name="lista_news" value="' . esc_attr( (string) $s['lista_news'] ) . '"><p class="description">Solo per chi ha spuntato la newsletter all’iscrizione (4 = Aziende).</p></td></tr>';
	echo '<tr><th>Email di prova</th><td><input type="email" name="prova" class="regular-text" placeholder="la tua email"><p class="description">Se la scrivi, dopo il salvataggio ti mandiamo una prova.</p></td></tr>';
	echo '<tr><th>Ultima email</th><td>' . esc_html( $s['ultimo'] ? $s['ultimo'] : '—' ) . '</td></tr>';
	echo '</table>';
	submit_button( 'Salva' );
	echo '</form></div>';
}

/* Finché la chiave non c'è, lo staff lo vede in bacheca. */
add_action(
	'admin_notices',
	function () {
		if ( current_user_can( 'manage_options' ) && ! itcm_posta_impostazioni()['chiave'] ) {
			echo '<div class="notice notice-warning"><p><strong>Le email di talent possono non arrivare al team.</strong> Metti la chiave di Brevo in <a href="' . esc_url( admin_url( 'options-general.php?page=itcm-posta' ) ) . '">Impostazioni › Email di talent</a>.</p></div>';
		}
	}
);
