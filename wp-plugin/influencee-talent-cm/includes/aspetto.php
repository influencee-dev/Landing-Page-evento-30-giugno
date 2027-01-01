<?php
/**
 * Dalla 1.2: l'aspetto del prototipo «Talent Influencee» (artefatto del 27/11/2026) sulle pagine vere di talent.
 * Le pagine del plugin (home, roster, creator, accesso, selezione, richieste, candidatura) usano un guscio proprio
 * (templates/pagina.php) con la testata scura di influencee.it, indipendente dal tema: barra con Roster, Selezione e
 * Accedi o La mia area, Esci. Il tema resta per le altre pagine. I contenuti restano quelli degli shortcode.
 */

defined( 'ABSPATH' ) || exit;

/** Le pagine che usano il guscio: slug → array( occhiello, titolo con <em>, sottotitolo ) oppure null (hanno già la loro testata). */
function itcm_pagine_guscio() {
	return array(
		'creator-roster'   => null,
		'candidati'        => null,
		'accesso'          => array( 'Accesso per centri media e brand', 'Richiedi <em>l’accesso</em>', 'È gratuito. Con un’email di lavoro i Media Kit si aprono subito; con un indirizzo personale controlliamo noi, di solito in giornata. Niente password: ogni volta ti mandiamo un link per entrare.' ),
		'selezione'        => array( 'La tua selezione', 'La tua <em>selezione</em>', 'Una richiesta sola per tutti i creator scelti. I manager rispondono creator per creator, con disponibilità e proposta.' ),
		'le-mie-richieste' => array( 'La tua area', 'Le tue <em>richieste</em>', 'Le richieste che ci hai mandato e lo stato di ogni creator. Ti scriviamo anche per email quando qualcosa cambia.' ),
	);
}

function itcm_pagina_del_guscio() {
	if ( is_front_page() ) {
		return 'home';
	}
	if ( is_page() ) {
		$slug = (string) get_post_field( 'post_name', get_queried_object_id() );
		return array_key_exists( $slug, itcm_pagine_guscio() ) ? $slug : '';
	}
	return '';
}

add_filter(
	'template_include',
	function ( $t ) {
		return itcm_pagina_del_guscio() ? ITCM_DIR . 'templates/pagina.php' : $t;
	},
	99
);

/** La testata scura (hero) del prototipo. $titolo può contenere <em> (già sicuro). */
function itcm_hero( $occhiello, $titolo, $sotto = '', $azioni = '', $extra = '' ) {
	return '<section class="hero"><div class="wrap' . ( $extra ? ' hero-grid' : '' ) . '"><div><p class="eyebrow"><i></i>' . esc_html( $occhiello ) . '</p><h1>' . wp_kses( $titolo, array( 'em' => array() ) ) . '</h1>' .
		( $sotto ? '<p class="lead">' . esc_html( $sotto ) . '</p>' : '' ) . ( $azioni ? '<div class="hero-acts">' . $azioni . '</div>' : '' ) . '</div>' . $extra . '</div></section>';
}

/** Barra in alto: logo, Roster, Selezione (con il numero), Accedi o La mia area, Esci. */
function itcm_barra() {
	$dentro = function_exists( 'itcm_utente_lead' ) && itcm_utente_lead();
	// 1.8.4 (Giorgia, 04/12/2026): «Selezione» solo per chi è entrato (o per lo staff)
	$vede   = $dentro || ( function_exists( 'itcm_vede_roster' ) && itcm_vede_roster() );
	$voci   = array( array( home_url( '/creator-roster/' ), 'Roster' ) );
	if ( $vede ) {
		$voci[] = array( home_url( '/selezione/' ), 'Selezione <b class="cnt" data-itcm-conto hidden></b>' );
	}
	$voci[] = $dentro ? array( home_url( '/le-mie-richieste/' ), 'La mia area' ) : array( home_url( '/accesso/' ), 'Accedi' );
	$h = '<header class="proto"><div class="wrap"><a class="logo" href="' . esc_url( home_url( '/' ) ) . '">talent<i>.</i>influencee</a><nav aria-label="Talent">';
	if ( is_user_logged_in() ) {
		// 1.7.1: chi è dentro (cliente o staff) può uscire e rientrare con un altro account
		$voci[] = array( wp_logout_url( home_url( '/accesso/' ) ), 'Esci' );
	}
	foreach ( $voci as $v ) {
		$h .= '<a href="' . esc_url( $v[0] ) . '">' . $v[1] . '</a>';
	}
	return $h . '</nav></div></header>';
}

function itcm_fascia( $n ) {
	$n = (int) $n;
	return $n < 10000 ? 'Nano' : ( $n < 50000 ? 'Micro' : ( $n < 250000 ? 'Mid' : 'Macro' ) );
}

function itcm_iniziali( $nome ) {
	$p = preg_split( '/\s+/', trim( (string) $nome ) );
	$s = '';
	foreach ( array_slice( $p, 0, 2 ) as $x ) {
		$s .= mb_strtoupper( mb_substr( $x, 0, 1 ) );
	}
	return $s ? $s : 'C';
}

function itcm_gradiente( $id ) {
	$g = array( 'linear-gradient(135deg,#ff1f8f,#7a0046 60%,#0b0b0c)', 'linear-gradient(135deg,#9fd400,#3f5700 60%,#0b0b0c)', 'linear-gradient(135deg,#7b5cff,#2a1a7a 60%,#0b0b0c)', 'linear-gradient(135deg,#ff8a1f,#7a3300 60%,#0b0b0c)' );
	return $g[ hexdec( substr( md5( (string) $id ), 0, 2 ) ) % count( $g ) ];
}

add_action(
	'wp_enqueue_scripts',
	function () {
		if ( itcm_pagina_del_guscio() || get_query_var( 'itcm_creator' ) || get_query_var( 'itcm_kit_pub' ) ) {
			wp_enqueue_style( 'itcm-font', 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Montserrat:wght@600;700;800&display=swap', array(), null ); // phpcs:ignore WordPress.WP.EnqueuedResourceParameters.MissingVersion
			wp_enqueue_style( 'itcm-aspetto', ITCM_URL . 'assets/aspetto.css', array( 'itcm' ), ITCM_VERSION );
		}
	},
	20
);
