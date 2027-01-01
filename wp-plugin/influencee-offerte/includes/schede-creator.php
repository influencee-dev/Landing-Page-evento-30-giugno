<?php
/**
 * Schede dei creator mandate dall'app (1.7, piano 2026-11-29-talent-back-office dell'app).
 *
 * POST /wp-json/influencee-offerte/v1/scheda-creator, firmato come le candidature (X-Influencee-Quando,
 * X-Influencee-Firma = HMAC-SHA256 di «quando.corpo», 5 minuti di scarto). {azione: salva, scheda: {...}} crea o
 * aggiorna una «Scheda creator» SEMPRE IN BOZZA: non compare da nessuna parte finché una persona non la usa nella
 * pagina della categoria. {azione: togli, id} la manda nel cestino (consenso «sito» tolto). Niente contatti né prezzi.
 */

defined( 'ABSPATH' ) || exit;

define( 'INFO_SCHEDA', 'inf_scheda_creator' );

add_action(
	'init',
	function () {
		register_post_type(
			INFO_SCHEDA,
			array(
				'labels'          => array( 'name' => 'Schede creator', 'singular_name' => 'Scheda creator' ),
				'public'          => false,
				'show_ui'         => true,
				'show_in_menu'    => 'edit.php?post_type=' . INFO_CPT,
				'show_in_rest'    => false,
				'supports'        => array( 'title', 'thumbnail' ),
				'capability_type' => 'post',
			)
		);
	}
);

add_action(
	'rest_api_init',
	function () {
		register_rest_route( 'influencee-offerte/v1', '/scheda-creator', array( 'methods' => 'POST', 'permission_callback' => '__return_true', 'callback' => 'info_ricevi_scheda' ) );
	}
);

function info_firma_app_valida( $corpo, $firma, $quando ) {
	$segreto = info_app_candidature_secret();
	if ( strlen( $segreto ) < 32 || ! ctype_digit( (string) $quando ) || abs( time() - (int) $quando ) > 300 ) {
		return false;
	}
	return hash_equals( hash_hmac( 'sha256', $quando . '.' . $corpo, $segreto ), (string) $firma );
}

function info_ricevi_scheda( WP_REST_Request $req ) {
	$corpo = (string) $req->get_body();
	if ( strlen( $corpo ) > 20000 || ! info_firma_app_valida( $corpo, $req->get_header( 'x_influencee_firma' ), $req->get_header( 'x_influencee_quando' ) ) ) {
		return new WP_REST_Response( array( 'errore' => 'Firma non valida.' ), 403 );
	}
	$in = json_decode( $corpo, true );
	if ( ! is_array( $in ) ) {
		return new WP_REST_Response( array( 'errore' => 'Corpo non valido.' ), 400 );
	}
	if ( 'togli' === ( $in['azione'] ?? '' ) ) {
		$id = (int) ( $in['id'] ?? 0 );
		if ( $id && INFO_SCHEDA === get_post_type( $id ) ) {
			wp_trash_post( $id );
		}
		return new WP_REST_Response( array( 'ok' => true ), 200 );
	}
	$s   = isset( $in['scheda'] ) && is_array( $in['scheda'] ) ? $in['scheda'] : array();
	$tid = sanitize_text_field( (string) ( $s['talent_id'] ?? '' ) );
	if ( ! preg_match( '/^[0-9a-f-]{36}$/', $tid ) ) {
		return new WP_REST_Response( array( 'errore' => 'Manca l’id del talent.' ), 422 );
	}
	$esistenti = get_posts( array( 'post_type' => INFO_SCHEDA, 'post_status' => array( 'draft', 'publish', 'private', 'trash' ), 'numberposts' => 1, 'fields' => 'ids', 'meta_key' => '_info_talent_id', 'meta_value' => $tid ) ); // phpcs:ignore WordPress.DB.SlowDBQuery
	$canali    = array();
	foreach ( (array) ( $s['canali'] ?? array() ) as $c ) {
		if ( is_array( $c ) && ! empty( $c['username'] ) ) {
			$canali[] = array(
				'piattaforma' => sanitize_key( (string) ( $c['piattaforma'] ?? '' ) ),
				'username'    => sanitize_text_field( (string) $c['username'] ),
				'follower'    => isset( $c['follower'] ) && is_numeric( $c['follower'] ) ? (int) $c['follower'] : null,
			);
		}
	}
	$dati = array(
		'post_type'   => INFO_SCHEDA,
		'post_title'  => mb_substr( sanitize_text_field( (string) ( $s['nome'] ?? 'Creator' ) ), 0, 120 ),
		'post_status' => 'draft',
	);
	if ( $esistenti ) {
		$dati['ID'] = (int) $esistenti[0];
		if ( 'trash' === get_post_status( $dati['ID'] ) ) {
			wp_untrash_post( $dati['ID'] );
		}
		$dati['post_status'] = 'draft';
		$id                  = wp_update_post( $dati, true );
	} else {
		$id = wp_insert_post( $dati, true );
	}
	if ( is_wp_error( $id ) ) {
		return new WP_REST_Response( array( 'errore' => 'Scheda non salvata.' ), 500 );
	}
	update_post_meta( $id, '_info_talent_id', $tid );
	update_post_meta( $id, '_info_categoria', sanitize_key( (string) ( $s['categoria'] ?? '' ) ) );
	update_post_meta( $id, '_info_categoria_testo', sanitize_text_field( (string) ( $s['categoria_testo'] ?? '' ) ) );
	update_post_meta( $id, '_info_citta', sanitize_text_field( (string) ( $s['citta'] ?? '' ) ) );
	update_post_meta( $id, '_info_canali', $canali );
	update_post_meta( $id, '_info_ricevuta_il', current_time( 'mysql' ) );
	return new WP_REST_Response( array( 'ok' => true, 'id' => (string) $id ), 200 );
}
