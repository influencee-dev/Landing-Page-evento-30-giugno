<?php
/**
 * 1.7: dove vanno le richieste di talent.
 * - email al team (info@, Fabrizia, Manuel e l'amministratore del sito);
 * - in Tandem come «Richiesta», tramite il plugin Tandem Forms collegato a talent.
 */
defined( 'ABSPATH' ) || exit;

/**
 * 1.9 (Giorgia, 04/12/2026): il telefono serve per richiamare il lead. Lo puliamo: con il prefisso se c'è
 * (+ o 00), altrimenti italiano. Vuoto se non sembra un numero.
 */
function itcm_telefono( $v ) {
	$v = trim( (string) $v );
	$d = preg_replace( '/\D/', '', $v );
	if ( 0 === strpos( $v, '+' ) ) {
		$d = '+' . $d;
	} elseif ( 0 === strpos( $d, '00' ) ) {
		$d = '+' . substr( $d, 2 );
	} else {
		$d = '+39' . $d;
	}
	$n = strlen( $d ) - 1;
	return $n >= 10 && $n <= 15 ? $d : '';
}

/** Chi riceve le email delle richieste. Si cambia con il filtro itcm_destinatari_richieste. */
function itcm_destinatari_richieste() {
	$a = array( 'fabrizia@influencee.it', 'manuel.arlotti@influencee.it', 'info@influencee.it', get_option( 'admin_email' ) );
	return array_values( array_unique( array_filter( array_map( 'strtolower', (array) apply_filters( 'itcm_destinatari_richieste', $a ) ), 'is_email' ) ) );
}

/**
 * Manda la richiesta a Tandem. $d: rid, fonte, nome, azienda, email, telefono, brief, talent (nomi), consenso_marketing.
 * Ritorna «inviata», «in coda: motivo» o «Tandem Forms non attivo»; il risultato resta sulla richiesta.
 */
function itcm_richiesta_a_tandem( $d ) {
	if ( ! class_exists( 'Tandem_Forms' ) || ! method_exists( 'Tandem_Forms', 'build' ) || ! method_exists( 'Tandem_Forms', 'send' ) ) {
		$esito = 'Tandem Forms non attivo';
	} else {
		$b      = (array) ( $d['brief'] ?? array() );
		$talent = implode( ', ', (array) ( $d['talent'] ?? array() ) );
		$kit    = 'media_kit_condiviso' === ( $d['fonte'] ?? '' );
		$fields = array(
			array( 'key' => 'nome', 'label' => 'Nome e cognome', 'value' => (string) ( $d['nome'] ?? '' ) ),
			array( 'key' => 'azienda', 'label' => 'Azienda', 'value' => (string) ( $d['azienda'] ?? '' ) ),
			array( 'key' => 'email', 'label' => 'Email', 'value' => (string) ( $d['email'] ?? '' ), 'type' => 'email' ),
			array( 'key' => 'telefono', 'label' => 'Telefono', 'value' => (string) ( $d['telefono'] ?? '' ), 'type' => 'tel' ),
			array( 'key' => 'talent', 'label' => 'Talent scelti', 'value' => $talent ),
			array( 'key' => 'obiettivo', 'label' => 'Obiettivo della campagna', 'value' => (string) ( $b['obiettivo'] ?? '' ) ),
			array( 'key' => 'periodo', 'label' => 'Periodo', 'value' => (string) ( $b['periodo'] ?? '' ) ),
			array( 'key' => 'budget', 'label' => 'Budget', 'value' => (string) ( $b['budget'] ?? '' ) ),
			array( 'key' => 'contenuti', 'label' => 'Contenuti', 'value' => (string) ( $b['contenuti'] ?? '' ) ),
			array( 'key' => 'messaggio', 'label' => 'Richiesta', 'type' => 'textarea', 'value' => ( $kit ? 'Richiesta dal Media Kit condiviso di ' : 'Selezione dal roster di talent: ' ) . $talent . '. Obiettivo: ' . ( $b['obiettivo'] ?? '' ) . '. Periodo: ' . ( $b['periodo'] ?? '' ) . '. Budget: ' . ( $b['budget'] ?? '' ) . '. Contenuti: ' . ( $b['contenuti'] ?? '' ) . '. Su talent: ' . admin_url( 'post.php?post=' . (int) $d['rid'] . '&action=edit' ) ),
			array( 'key' => 'marketing', 'label' => 'Consenso marketing', 'value' => ! empty( $d['consenso_marketing'] ) ? 'sì' : '' ),
		);
		$r     = Tandem_Forms::send(
			Tandem_Forms::build(
				$fields,
				array(
				'form_key'    => $kit ? 'talent-media-kit' : 'talent-selezione',
				'form_name'   => $kit ? 'Talent · Media Kit condiviso' : 'Talent · Selezione dal roster',
				'page_url'    => (string) ( $d['pagina'] ?? home_url( '/' ) ),
				'external_id' => 'talent.influencee.it:richiesta:' . (int) $d['rid'],
				'intent'      => 'REQUEST',
					'kind'        => 'BRAND',
				)
			)
		);
		$esito = ! empty( $r['ok'] ) ? 'inviata' : 'in coda: ' . ( $r['error'] ? $r['error'] : 'HTTP ' . (int) $r['code'] );
	}
	// 1.8.1: il lead della richiesta anche nei contatti di Brevo
	$b     = (array) ( $d['brief'] ?? array() );
	$brevo = function_exists( 'itcm_brevo_contatto' ) ? itcm_brevo_contatto(
		array(
			'email'        => $d['email'] ?? '',
			'nome'         => $d['nome'] ?? '',
			'azienda'      => $d['azienda'] ?? '',
			'telefono'     => $d['telefono'] ?? '',
			'fonte'        => 'media_kit_condiviso' === ( $d['fonte'] ?? '' ) ? 'talent · Media Kit condiviso' : 'talent · Selezione dal roster',
			'budget'       => $b['budget'] ?? '',
			'messaggio'    => 'Talent: ' . implode( ', ', (array) ( $d['talent'] ?? array() ) ) . ' · Obiettivo: ' . ( $b['obiettivo'] ?? '' ) . ' · Periodo: ' . ( $b['periodo'] ?? '' ) . ' · Contenuti: ' . ( $b['contenuti'] ?? '' ),
			'id_richiesta' => 'talent-' . (int) ( $d['rid'] ?? 0 ),
			'newsletter'   => ! empty( $d['consenso_marketing'] ),
		)
	) : 'non attivo';
	if ( ! empty( $d['rid'] ) ) {
		update_post_meta( (int) $d['rid'], '_itcm_tandem', $esito . ' · ' . current_time( 'mysql' ) );
		update_post_meta( (int) $d['rid'], '_itcm_brevo', ( true === $brevo ? 'salvato' : (string) $brevo ) . ' · ' . current_time( 'mysql' ) );
	}
	return $esito;
}

/* Nella lista delle richieste: a chi è andata e se è arrivata in Tandem. */
add_filter(
	'manage_' . ITCM_RICHIESTA . '_posts_columns',
	function ( $c ) {
		$c['itcm_tandem'] = 'Tandem e Brevo';
		return $c;
	}
);
add_action(
	'manage_' . ITCM_RICHIESTA . '_posts_custom_column',
	function ( $col, $id ) {
		if ( 'itcm_tandem' === $col ) {
			$t = (string) get_post_meta( $id, '_itcm_tandem', true );
			$b = (string) get_post_meta( $id, '_itcm_brevo', true );
			echo esc_html( ( $t ? $t : '—' ) . ' · Brevo: ' . ( $b ? $b : '—' ) );
		}
	},
	10,
	2
);

/* Avviso nella bacheca finché Tandem Forms non è attivo e collegato. */
add_action(
	'admin_notices',
	function () {
		if ( ! current_user_can( 'manage_options' ) ) {
			return;
		}
		$ok = class_exists( 'Tandem_Forms' ) && method_exists( 'Tandem_Forms', 'settings' ) && ! empty( Tandem_Forms::settings()['key'] );
		if ( ! $ok ) {
			echo '<div class="notice notice-warning"><p><strong>Le richieste di talent non arrivano ancora in Tandem.</strong> Apri Impostazioni › Tandem Forms e premi «Collega a Tandem». Le email al team partono comunque.</p></div>';
		}
	}
);
