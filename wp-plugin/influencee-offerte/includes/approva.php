<?php
/**
 * Approvazione dall'app delle offerte mandate dalle aziende (1.9, piano 2026-12-01-approva-offerte dell'app).
 *
 * POST /wp-json/influencee-offerte/v1/approva, firmato come le schede (X-Influencee-Quando, X-Influencee-Firma =
 * HMAC-SHA256 di «quando.corpo» con INFLUENCEE_CANDIDATURE_SECRET, 5 minuti di scarto).
 *   {azione: pubblica, uuid}: se l'offerta è in attesa la pubblica (la copia aggiornata parte da sola verso l'app).
 *   {azione: rifiuta, uuid}: la riporta in bozza e segna il rifiuto; all'azienda non parte nessuna mail.
 * Tocca solo offerte in attesa arrivate dal modulo delle aziende: le altre restano come sono.
 * Dalla 1.11 anche {azione: crea, offerta: {uuid, titolo, brief, …}}: pubblica un'offerta creata dalla bacheca di talent
 * (piano 2026-12-03-offerte-da-talent dell'app), con lo stesso id dell'app; la candidatura è la survey su talent.
 * Una seconda chiamata con lo stesso id non crea un doppione: risponde con l'offerta che c'è già.
 * Dalla 1.12 «crea» accetta anche gli annunci veloci dell'app (piano 2026-12-18-annunci-veloci-sul-sito dell'app):
 * offerta.fonte = «app» e offerta.app_url = pagina https dell'annuncio nell'app. «Candidati» porta lì, la survey resta
 * chiusa. Un app_url che non è dell'app viene rifiutato (400) e non crea niente.
 */

defined( 'ABSPATH' ) || exit;

add_action(
	'rest_api_init',
	function () {
		register_rest_route( 'influencee-offerte/v1', '/approva', array( 'methods' => 'POST', 'permission_callback' => '__return_true', 'callback' => 'info_ricevi_approvazione' ) );
	}
);

function info_ricevi_approvazione( WP_REST_Request $req ) {
	$corpo = (string) $req->get_body();
	if ( strlen( $corpo ) > 20000 || ! info_firma_app_valida( $corpo, $req->get_header( 'x_influencee_firma' ), $req->get_header( 'x_influencee_quando' ) ) ) {
		return new WP_REST_Response( array( 'errore' => 'Firma non valida.' ), 403 );
	}
	$in     = json_decode( $corpo, true );
	$azione = is_array( $in ) ? (string) ( $in['azione'] ?? '' ) : '';
	$uuid   = is_array( $in ) ? sanitize_text_field( (string) ( $in['uuid'] ?? '' ) ) : '';
	if ( 'crea' === $azione ) {
		return info_crea_da_talent( (array) ( $in['offerta'] ?? array() ) );
	}
	if ( ! in_array( $azione, array( 'pubblica', 'rifiuta' ), true ) || ! preg_match( '/^[0-9a-f-]{36}$/', $uuid ) ) {
		return new WP_REST_Response( array( 'errore' => 'Richiesta non valida.' ), 400 );
	}
	$ids = get_posts( array( 'post_type' => INFO_CPT, 'post_status' => 'any', 'numberposts' => 1, 'fields' => 'ids', 'meta_key' => '_info_uuid', 'meta_value' => $uuid ) ); // phpcs:ignore WordPress.DB.SlowDBQuery
	if ( ! $ids ) {
		return new WP_REST_Response( array( 'errore' => 'Offerta non trovata sul sito.' ), 404 );
	}
	$p = get_post( (int) $ids[0] );
	if ( 'publish' === $p->post_status ) {
		return new WP_REST_Response( array( 'stato' => 'gia_pubblicata', 'url' => home_url( info_path( $p ) ) ), 200 );
	}
	if ( 'pending' !== $p->post_status ) {
		return new WP_REST_Response( array( 'errore' => 'L’offerta non è in attesa (è «' . $p->post_status . '»): decidila dalla bacheca del sito.' ), 422 );
	}
	if ( 'rifiuta' === $azione ) {
		update_post_meta( $p->ID, '_info_rifiutata_il', current_time( 'mysql' ) );
		wp_update_post( array( 'ID' => $p->ID, 'post_status' => 'draft' ) );
		return new WP_REST_Response( array( 'stato' => 'rifiutata' ), 200 );
	}
	$r = wp_update_post( array( 'ID' => $p->ID, 'post_status' => 'publish' ), true );
	if ( is_wp_error( $r ) ) {
		return new WP_REST_Response( array( 'errore' => 'WordPress non l’ha pubblicata: ' . $r->get_error_message() ), 422 );
	}
	$p = get_post( $p->ID );
	do_action( 'litespeed_purge_all' );
	return new WP_REST_Response( array( 'stato' => 'pubblicata', 'url' => home_url( info_path( $p ) ) ), 200 );
}

/** 1.11: l'offerta scritta in talent diventa un'offerta pubblicata del sito, con lo stesso id dell'app. */
function info_crea_da_talent( $o ) {
	$uuid = sanitize_text_field( (string) ( $o['uuid'] ?? '' ) );
	if ( ! preg_match( '/^[0-9a-f-]{36}$/', $uuid ) || '' === trim( (string) ( $o['titolo'] ?? '' ) ) ) {
		return new WP_REST_Response( array( 'errore' => 'Offerta senza id o senza titolo.' ), 400 );
	}
	$gia = get_posts( array( 'post_type' => INFO_CPT, 'post_status' => 'any', 'numberposts' => 1, 'fields' => 'ids', 'meta_key' => '_info_uuid', 'meta_value' => $uuid ) ); // phpcs:ignore WordPress.DB.SlowDBQuery
	if ( $gia ) {
		$p = get_post( (int) $gia[0] );
		return new WP_REST_Response( array( 'stato' => 'gia_pubblicata', 'url' => home_url( info_path( $p ) ) ), 200 );
	}
	// 1.12.0: annuncio veloce dell'app (fonte «app»): «Candidati» porta alla pagina dell'annuncio nell'app, niente survey.
	$da_app  = 'app' === (string) ( $o['fonte'] ?? '' );
	$app_url = '';
	if ( $da_app ) {
		$app_url  = esc_url_raw( (string) ( $o['app_url'] ?? '' ) );
		$host_app = function_exists( 'infn_settings' ) ? (string) wp_parse_url( (string) ( infn_settings()['annunci_app'] ?? '' ), PHP_URL_HOST ) : '';
		if ( '' === $host_app ) {
			$host_app = 'app.influencee.it';
		}
		if ( 'https' !== (string) wp_parse_url( $app_url, PHP_URL_SCHEME ) || (string) wp_parse_url( $app_url, PHP_URL_HOST ) !== $host_app ) {
			return new WP_REST_Response( array( 'errore' => 'Indirizzo dell’annuncio non dell’app.' ), 400 );
		}
	}
	$mod = (string) ( $o['modalita'] ?? 'preventivo' );
	$id  = wp_insert_post(
		array(
			'post_type'    => INFO_CPT,
			'post_status'  => 'draft',
			'post_title'   => sanitize_text_field( (string) $o['titolo'] ),
			'post_content' => wp_kses_post( wpautop( sanitize_textarea_field( (string) ( $o['brief'] ?? '' ) ) ) ),
		),
		true
	);
	if ( is_wp_error( $id ) ) {
		return new WP_REST_Response( array( 'errore' => 'WordPress non l’ha creata: ' . $id->get_error_message() ), 422 );
	}
	$meta = array(
		'uuid'             => $uuid,
		'azienda'          => sanitize_text_field( (string) ( $o['cliente'] ?? '' ) ),
		'categoria'        => sanitize_key( (string) ( $o['categoria'] ?? '' ) ),
		'citta'            => sanitize_text_field( (string) ( $o['citta'] ?? '' ) ),
		'apply_by'         => preg_match( '/^\d{4}-\d{2}-\d{2}$/', (string) ( $o['apply_by'] ?? '' ) ) ? (string) $o['apply_by'] : '',
		'kind'             => 'merce' === $mod ? 'product_gifting' : 'paid_fee',
		'preventivo'       => 'preventivo' === $mod ? '1' : '',
		'fee_amount'       => 'fisso' === $mod ? (string) (float) ( $o['fee_amount'] ?? 0 ) : '',
		'product_value'    => 'merce' === $mod ? (string) (float) ( $o['product_value'] ?? 0 ) : '',
		'periodo'          => sanitize_text_field( (string) ( $o['periodo'] ?? '' ) ),
		'eta_minima'       => max( 18, (int) ( $o['eta_minima'] ?? 18 ) ),
		'delicato'         => empty( $o['delicato'] ) ? '' : '1',
		'domanda_1'        => sanitize_text_field( (string) ( $o['domanda_1'] ?? '' ) ),
		'domanda_2'        => sanitize_text_field( (string) ( $o['domanda_2'] ?? '' ) ),
		'platforms'        => array_values( array_intersect( (array) ( $o['platforms'] ?? array() ), array( 'instagram', 'tiktok', 'youtube' ) ) ),
		'candidatura_sito' => $da_app ? '' : '1',
		'fonte'            => $da_app ? 'app' : 'talent',
		'app_url'          => $app_url,
	);
	foreach ( $meta as $k => $v ) {
		if ( '' !== $v && array() !== $v ) {
			update_post_meta( $id, '_info_' . $k, $v );
		}
	}
	wp_update_post( array( 'ID' => $id, 'post_status' => 'publish' ) );
	$p = get_post( $id );
	do_action( 'litespeed_purge_all' );
	return new WP_REST_Response( array( 'stato' => 'pubblicata', 'url' => home_url( info_path( $p ) ) ), 200 );
}
