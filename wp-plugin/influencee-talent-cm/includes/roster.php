<?php
/**
 * Roster e pagina del creator. Chiunque sfoglia (nome, categoria, città, follower arrotondati e fascia); il Media Kit
 * si apre solo ai centri media attivi, passa dal server (il link dell'app non arriva al browser) e diventa un segnale.
 */

defined( 'ABSPATH' ) || exit;

function itcm_regole() {
	add_rewrite_rule( '^creator/([0-9a-f-]{36})/?$', 'index.php?itcm_creator=$matches[1]', 'top' );
	add_rewrite_rule( '^creator/([0-9a-f-]{36})/media-kit/?$', 'index.php?itcm_creator=$matches[1]&itcm_kit=1', 'top' );
}
add_action( 'init', 'itcm_regole' );
add_filter(
	'query_vars',
	function ( $v ) {
		$v[] = 'itcm_creator';
		$v[] = 'itcm_kit';
		return $v;
	}
);

/** 1.4: la foto del talent (se caricata in WordPress) o le iniziali. */
function itcm_avatar( $c ) {
	return ! empty( $c['foto'] ) ? '<img src="' . esc_url( (string) $c['foto'] ) . '" alt="" loading="lazy">' : esc_html( itcm_iniziali( $c['nome'] ?? '' ) );
}

/** 1.3: chi vede il roster: un centro media iscritto (anche in verifica) o lo staff collegato a WordPress. */
function itcm_vede_roster() {
	return (bool) itcm_utente_lead() || current_user_can( 'edit_posts' );
}

function itcm_arrotonda( $n ) {
	$n = (int) $n;
	if ( $n >= 1000000 ) {
		return number_format_i18n( $n / 1000000, 1 ) . ' mln';
	}
	if ( $n >= 1000 ) {
		return number_format_i18n( round( $n / 1000 ) ) . 'k';
	}
	return (string) $n;
}

function itcm_follower( $c ) {
	$max = 0;
	foreach ( (array) ( $c['canali'] ?? array() ) as $k ) {
		$max = max( $max, (int) ( $k['follower'] ?? 0 ) );
	}
	return $max;
}

function itcm_scheda( $c ) {
	$id   = (string) $c['id'];
	$fol  = itcm_follower( $c );
	$user = '';
	foreach ( (array) ( $c['canali'] ?? array() ) as $k ) {
		if ( ! empty( $k['username'] ) ) {
			$user = (string) $k['username'];
			break;
		}
	}
	$cat = (string) ( $c['categoria_testo'] ?? '' );
	$url = esc_url( home_url( '/creator/' . $id . '/' ) );
	$h   = '<div class="cardw" data-cat="' . esc_attr( $cat ) . '"><a class="card" href="' . $url . '"><span class="card-top" style="background:' . esc_attr( itcm_gradiente( $id ) ) . '">' . ( $cat ? '<span>' . esc_html( $cat ) . '</span>' : '' ) . '</span>';
	$h  .= '<span class="ava">' . itcm_avatar( $c ) . '</span><span class="card-name"><b>' . esc_html( (string) $c['nome'] ) . ( ! empty( $c['validato'] ) ? ' <i class="stella" title="Validato dal nostro team">★</i>' : '' ) . '</b>' . ( $user ? '<small>@' . esc_html( $user ) . '</small>' : '' ) . '</span>';
	$h  .= '<span class="stats"><span><b>' . esc_html( itcm_arrotonda( $fol ) ) . '</b>follower</span><span><b>' . esc_html( itcm_fascia( $fol ) ) . '</b>fascia</span><span><b>' . esc_html( (string) ( $c['citta'] ?? '' ) ? (string) $c['citta'] : 'Italia' ) . '</b>città</span></span></a>';
	$h  .= '<div class="card-foot"><button type="button" class="selb" data-itcm-aggiungi="' . esc_attr( $id ) . '" data-nome="' . esc_attr( (string) $c['nome'] ) . '">+ Aggiungi alla selezione</button>' . ( 'attivo' === itcm_stato_lead() ? '' : '<span class="lock">🔒 Media Kit riservato</span>' ) . '</div></div>';
	return $h;
}

add_shortcode(
	'talent_roster',
	function ( $atts ) {
		$atts   = shortcode_atts( array( 'categoria' => '' ), $atts );
		$roster = array_values( array_filter( itcm_roster(), function ( $c ) use ( $atts ) {
			return ! $atts['categoria'] || ( $c['categoria'] ?? '' ) === $atts['categoria'];
		} ) );
		$dentro = 'attivo' === itcm_stato_lead();
		$cats   = array();
		foreach ( $roster as $c ) {
			if ( ! empty( $c['categoria_testo'] ) ) {
				$cats[ (string) $c['categoria_testo'] ] = true;
			}
		}
		$azioni = $dentro ? '<a class="btn acid" href="#lista">Sfoglia il roster</a><a class="btn line" href="' . esc_url( home_url( '/le-mie-richieste/' ) ) . '">La mia area</a>'
			: '<a class="btn acid" href="' . esc_url( home_url( '/accesso/' ) ) . '">Richiedi l’accesso</a><a class="btn line" href="#lista">Sfoglia il roster</a>';
		$perk   = function ( $t, $libero = false ) use ( $dentro ) {
			$ok = $libero || $dentro;
			return '<li class="' . ( $ok ? '' : 'off' ) . '"><i>' . ( $ok ? '✓' : '🔒' ) . '</i><span>' . esc_html( $t ) . '</span></li>';
		};
		$perks  = '<ul class="perks"><li class="perks-t"><h3>' . ( $dentro ? 'Con il tuo accesso' : 'Con l’accesso per centri media' ) . '</h3></li>' . $perk( 'Il roster completo, con categoria, città e fascia di follower' ) .
			$perk( 'Media Kit completi, con i numeri letti da noi' ) . $perk( 'Fasce di prezzo confermate dai nostri manager' ) . $perk( 'Una richiesta su più creator insieme e lo storico delle tue richieste' ) . '</ul>';
		$n      = count( $roster );
		$h      = itcm_hero( 'Per centri media e brand', 'Il roster <em>premium</em> di Influencee, pronto per la tua prossima campagna', ( $n ? $n . ' creator che seguiamo direttamente' : 'I creator che seguiamo direttamente' ) . ', con i numeri letti da noi e un manager che ti risponde. Scegli i profili e mandaci una richiesta sola.', $azioni, $perks );
		$h     .= '<section class="sec"><div class="wrap"><div class="facts"><div><b>' . (int) $n . '</b><span>talent nel roster</span></div><div><b>' . count( $cats ) . '</b><span>categorie</span></div><div><b>30 giorni</b><span>al massimo tra una lettura dei numeri e l’altra</span></div><div><b>2 giorni</b><span>lavorativi per la risposta di un manager</span></div></div></div></section>';
		$h     .= '<section class="sec grey"><div class="wrap"><p class="tag">Come funziona</p><h2>Dalla selezione alla proposta, senza giri di email</h2><div class="steps">' .
			'<div class="step"><b>1</b><h3>Scegli i creator</h3><p>Aggiungi alla selezione i profili che ti interessano, anche prima di iscriverti: la selezione ti aspetta.</p></div>' .
			'<div class="step"><b>2</b><h3>Apri i Media Kit</h3><p>Con l’accesso vedi numeri completi e Media Kit di ogni creator, letti da noi e con la data.</p></div>' .
			'<div class="step"><b>3</b><h3>Manda una richiesta sola</h3><p>Brief, periodo e budget per tutti i creator scelti. Un manager torna con disponibilità e proposta.</p></div></div></div></section>';
		$h     .= '<section class="sec" id="lista"><div class="wrap"><p class="tag">Roster</p><h2>Scegli per categoria</h2>';
		// 1.3 (Giorgia, 03/12/2026): il roster si vede solo dopo l'iscrizione, che lascia il lead. Lo staff lo vede sempre.
		if ( ! itcm_vede_roster() ) {
			$h .= '<div class="locked"><p><strong>Il roster completo si vede con l’accesso per centri media e brand.</strong> È gratuito: nome, azienda ed email di lavoro, e sei dentro.</p><div class="hero-acts" style="margin-top:0"><a class="btn" href="' . esc_url( home_url( '/accesso/' ) ) . '">Richiedi l’accesso</a><a class="btn line" href="' . esc_url( home_url( '/accesso/' ) ) . '">Ho già l’accesso</a></div></div></div></section>';
			return $h . '<section class="band"><div class="wrap"><h2>Lavori in un centro media? L’accesso è gratuito.</h2><a class="btn" href="' . esc_url( home_url( '/accesso/' ) ) . '">Richiedi l’accesso</a></div></section>';
		}
		if ( ! $roster ) {
			$h .= '<p class="empty">Il roster si sta preparando: i primi creator arrivano a giorni. Intanto puoi richiedere l’accesso.</p>';
		} else {
			$h .= '<div class="filters" data-itcm-filtri><button type="button" class="chip" data-filtro="" aria-pressed="true">Tutti</button>';
			foreach ( array_keys( $cats ) as $cat ) {
				$h .= '<button type="button" class="chip" data-filtro="' . esc_attr( $cat ) . '" aria-pressed="false">' . esc_html( $cat ) . '</button>';
			}
			$h .= '</div><div class="grid">';
			foreach ( $roster as $c ) {
				$h .= itcm_scheda( $c );
			}
			$h .= '</div>';
		}
		$h .= '<p class="note">Compare solo chi ha dato il consenso o ha un contratto con noi, ed è stato approvato dal nostro team.</p></div></section>';
		if ( ! $dentro ) {
			$h .= '<section class="band"><div class="wrap"><h2>Lavori in un centro media? L’accesso è gratuito e lo approviamo noi.</h2><a class="btn" href="' . esc_url( home_url( '/accesso/' ) ) . '">Richiedi l’accesso</a></div></section>';
		}
		return $h;
	}
);

add_action(
	'wp_enqueue_scripts',
	function () {
		wp_enqueue_style( 'itcm', ITCM_URL . 'assets/talent.css', array(), ITCM_VERSION );
		wp_enqueue_script( 'itcm', ITCM_URL . 'assets/talent.js', array(), ITCM_VERSION, array( 'in_footer' => true, 'strategy' => 'defer' ) );
		wp_add_inline_script( 'itcm', 'window.ITCM=' . wp_json_encode( array( 'ajax' => admin_url( 'admin-ajax.php' ), 'nonce' => wp_create_nonce( 'itcm' ), 'dentro' => (bool) itcm_utente_lead() ) ) . ';', 'before' );
	}
);

/* Pagina del creator e Media Kit. */
add_action(
	'template_redirect',
	function () {
		$id = (string) get_query_var( 'itcm_creator' );
		if ( ! $id ) {
			return;
		}
		if ( ! itcm_vede_roster() ) {
			wp_safe_redirect( home_url( '/accesso/' ) ); // 1.3: la pagina del creator solo con l'accesso
			exit;
		}
		$roster = itcm_roster();
		$c      = $roster[ $id ] ?? null;
		if ( ! $c ) {
			status_header( 404 );
			nocache_headers();
			wp_die( 'Questo creator non è più nel roster.', 'Non trovato', array( 'response' => 404 ) );
		}
		if ( get_query_var( 'itcm_kit' ) ) {
			itcm_media_kit( $c );
			exit;
		}
		nocache_headers();
		itcm_guscio_creator( $c );
		exit;
	}
);

function itcm_guscio_creator( $c ) {
	echo '<!doctype html><html ' . get_language_attributes() . '><head><meta charset="' . esc_attr( get_bloginfo( 'charset' ) ) . '"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>' . esc_html( (string) $c['nome'] ) . ' · talent.influencee</title>'; // phpcs:ignore WordPress.Security.EscapeOutput
	wp_head();
	echo '</head><body class="itcm-guscio">' . itcm_barra() . '<main class="itcm">' . itcm_pagina_creator( $c ) . '</main><footer class="piede"><div class="wrap">talent.influencee.it · il roster premium di Influencee · Partidea SRL</div></footer>'; // phpcs:ignore WordPress.Security.EscapeOutput
	wp_footer();
	echo '</body></html>';
}

function itcm_pagina_creator( $c ) {
	$stato  = itcm_stato_lead();
	$vedi   = 'attivo' === $stato;
	$fol    = itcm_follower( $c );
	$user   = '';
	foreach ( (array) $c['canali'] as $k ) {
		if ( ! empty( $k['username'] ) ) {
			$user = (string) $k['username'];
			break;
		}
	}
	$meta   = implode( ' · ', array_filter( array( $user ? '@' . $user : '', (string) ( $c['categoria_testo'] ?? '' ), (string) ( $c['citta'] ?? '' ) ) ) );
	$ha_kit = ! empty( $c['locale'] ) || ! empty( $c['media_kit'] ); // 1.6: i talent di WordPress hanno sempre il Media Kit standard
	$kit    = $vedi && $ha_kit ? '<a class="btn acid" href="' . esc_url( home_url( '/creator/' . $c['id'] . '/media-kit/' ) ) . '">Apri il Media Kit</a>' : ( $vedi ? '' : '<a class="btn acid" href="' . esc_url( home_url( '/accesso/' ) ) . '">🔒 Apri il Media Kit</a>' );
	$h      = '<section class="hero"><div class="wrap"><a class="back" href="' . esc_url( home_url( '/creator-roster/' ) ) . '">← Tutto il roster</a><div class="t-head"><span class="ava" style="background:' . esc_attr( itcm_gradiente( $c['id'] ) ) . ';color:#fff">' . itcm_avatar( $c ) . '</span>';
	$h     .= '<div><h1>' . esc_html( (string) $c['nome'] ) . ( ! empty( $c['validato'] ) ? ' <i class="stella" title="Validato dal nostro team">★</i>' : '' ) . '</h1><p class="t-meta">' . esc_html( $meta ) . '</p></div>';
	$h     .= '<div class="t-acts">' . $kit . '<button type="button" class="btn line" data-itcm-aggiungi="' . esc_attr( (string) $c['id'] ) . '" data-nome="' . esc_attr( (string) $c['nome'] ) . '">+ Aggiungi alla selezione</button></div></div></div></section>';
	if ( ! empty( $c['bio'] ) ) {
		$h .= '<section class="sec"><div class="wrap"><p class="tag">Chi è</p><p class="bio">' . esc_html( wp_trim_words( (string) $c['bio'], 80 ) ) . '</p></div></section>';
	}
	$h     .= '<section class="sec grey"><div class="wrap"><div class="kpi">';
	if ( $vedi ) {
		foreach ( (array) $c['canali'] as $k ) {
			$h .= '<div><b>' . esc_html( number_format_i18n( (int) $k['follower'] ) ) . '</b><span>follower ' . esc_html( ucfirst( (string) $k['piattaforma'] ) ) . ' · ' . ( 'declared' === ( $k['livello'] ?? '' ) ? 'dichiarati dal creator' : 'letti da Influencee' ) . '</span></div>';
		}
		$h .= '<div><b>' . esc_html( itcm_fascia( $fol ) ) . '</b><span>fascia</span></div></div>';
		$h .= ! $ha_kit ? '<p class="note">Media Kit su richiesta: aggiungilo alla selezione e mandaci una richiesta.</p>' : '';
	} else {
		$h .= '<div><b>' . esc_html( itcm_arrotonda( $fol ) ) . '</b><span>follower (arrotondati)</span></div><div><b>' . esc_html( itcm_fascia( $fol ) ) . '</b><span>fascia</span></div><div><b>' . esc_html( (string) ( $c['categoria_testo'] ?? '—' ) ) . '</b><span>categoria</span></div><div class="blur" aria-hidden="true"><b>0,0%</b><span>engagement</span></div></div>';
		$h .= 'da_verif' === $stato ? '<p class="note">Il Media Kit si apre appena verifichiamo la tua email. Intanto puoi preparare la selezione.</p>' : '<div class="locked"><p><strong>Media Kit e numeri completi sono per i centri media con l’accesso.</strong> È gratuito: tre campi e, con un’email di lavoro, sei dentro subito.</p><div><a class="btn" href="' . esc_url( home_url( '/accesso/' ) ) . '">Richiedi l’accesso</a></div></div>';
	}
	return $h . '</div></section>';
}

function itcm_media_kit( $c ) {
	$staff = current_user_can( 'edit_posts' );
	if ( ( 'attivo' !== itcm_stato_lead() && ! $staff ) || ( empty( $c['locale'] ) && empty( $c['media_kit'] ) ) ) {
		wp_safe_redirect( home_url( '/creator/' . $c['id'] . '/' ) );
		exit;
	}
	if ( ! empty( $c['locale'] ) ) { // 1.6: il Media Kit di un talent di WordPress è la pagina standard (includes/kit.php)
		if ( ! $staff ) {
			itcm_conta( (int) $c['post_id'], 'media_kit', (string) itcm_lead_id() );
		}
		itcm_guscio_kit( $c );
		exit;
	}
	$res = wp_remote_get( (string) $c['media_kit'], array( 'timeout' => 15, 'redirection' => 0 ) );
	if ( is_wp_error( $res ) || 200 !== (int) wp_remote_retrieve_response_code( $res ) ) {
		wp_die( 'Il Media Kit non è disponibile adesso: riprova fra poco.', 'Non disponibile', array( 'response' => 503 ) );
	}
	itcm_chiama( 'POST', 'segnali/', array( 'lead' => itcm_lead_id(), 'tipo' => 'media_kit', 'creator' => (string) $c['id'] ) );
	nocache_headers();
	header( 'Content-Type: application/pdf' );
	header( 'Content-Disposition: inline; filename="media-kit.pdf"' );
	header( 'X-Robots-Tag: noindex, nofollow' );
	echo wp_remote_retrieve_body( $res ); // phpcs:ignore WordPress.Security.EscapeOutput
}
