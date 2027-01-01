<?php
/**
 * Candidature → app Influencee (dalla 1.2).
 *
 * Dopo aver salvato una candidatura in WordPress, il sito ne manda una copia firmata all'app, che riconosce il creator
 * o lo crea senza doppioni. L'invio non parte mai dentro la richiesta del creator: la candidatura va in coda e parte
 * pochi secondi dopo; se l'app non risponde si riprova ogni ora. Senza indirizzo o senza segreto non parte niente e
 * la candidatura resta comunque salvata sul sito.
 *
 * Firma: HMAC-SHA256 di «<secondi>.<corpo>» con INFLUENCEE_CANDIDATURE_SECRET (solo in wp-config.php, mai nel database),
 * nelle intestazioni X-Influencee-Quando e X-Influencee-Firma.
 */

defined( 'ABSPATH' ) || exit;

define( 'INFO_APP_TENTATIVI', 72 ); // un tentativo l'ora: tre giorni, poi si ferma e lo dice nel pannello

function info_app_candidature_endpoint() {
	$u = defined( 'INFLUENCEE_CANDIDATURE_APP' ) ? INFLUENCEE_CANDIDATURE_APP : (string) info_impostazioni()['app_candidature'];
	$u = esc_url_raw( trim( (string) $u ) );
	return 0 === strpos( $u, 'https://' ) ? $u : '';
}

function info_app_candidature_secret() {
	return defined( 'INFLUENCEE_CANDIDATURE_SECRET' ) ? trim( (string) INFLUENCEE_CANDIDATURE_SECRET ) : '';
}

function info_app_candidature_attiva() {
	return '' !== info_app_candidature_endpoint() && strlen( info_app_candidature_secret() ) >= 32;
}

/** Identificativo stabile: lo stesso a ogni invio della stessa candidatura, così l'app aggiorna e non duplica. */
function info_uuid_di( $id, $chiave ) {
	$u = (string) get_post_meta( $id, $chiave, true );
	if ( ! $u ) {
		$u = wp_generate_uuid4();
		update_post_meta( $id, $chiave, $u );
	}
	return $u;
}

/** Quello che l'app riceve: candidatura, offerta e il modulo così com'è stato salvato. */
function info_app_corpo( $cid ) {
	$c = get_post( $cid );
	$o = $c ? get_post( $c->post_parent ) : null;
	$d = $c ? get_post_meta( $cid, '_infc_dati', true ) : null;
	if ( ! $c || INFO_CAND !== $c->post_type || ! $o || INFO_CPT !== $o->post_type || ! is_array( $d ) ) {
		return '';
	}
	unset( $d['offerta'] ); // l'id di WordPress non serve all'app: l'offerta viaggia con il suo uuid
	return (string) wp_json_encode(
		array(
			'candidatura' => array( 'uuid' => info_uuid_di( $cid, '_infc_uuid' ) ),
			'offerta'     => array(
				'uuid'      => info_uuid_di( $o->ID, '_info_uuid' ),
				'titolo'    => get_the_title( $o ),
				'url'       => home_url( info_path( $o ) ),
				'modalita'  => info_modalita( $o->ID ),
				'cliente'   => (string) info_get( $o->ID, 'azienda' ),
				'apply_by'  => (string) info_get( $o->ID, 'apply_by' ),
				'delicato'  => (bool) info_get( $o->ID, 'delicato' ),
				'categoria' => (string) info_get( $o->ID, 'categoria' ),
				'periodo'   => (string) info_get( $o->ID, 'periodo' ),
			),
			'dati'        => $d,
		),
		JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES
	);
}

/** Manda una candidatura. Restituisce lo stato: consegnata, coda (si riprova), rifiutata o errore (non si riprova). */
function info_consegna_candidatura( $cid ) {
	$cid = (int) $cid;
	if ( ! info_app_candidature_attiva() ) {
		return 'coda';
	}
	$corpo = info_app_corpo( $cid );
	if ( '' === $corpo ) {
		return 'errore';
	}
	$quando = (string) time();
	$res    = wp_remote_post(
		info_app_candidature_endpoint(),
		array(
			'timeout'     => 10,
			'redirection' => 0,
			'headers'     => array( 'Content-Type' => 'application/json', 'X-Influencee-Quando' => $quando, 'X-Influencee-Firma' => hash_hmac( 'sha256', $quando . '.' . $corpo, info_app_candidature_secret() ) ),
			'body'        => $corpo,
		)
	);
	$codice = is_wp_error( $res ) ? 0 : (int) wp_remote_retrieve_response_code( $res );
	$j      = $codice ? json_decode( (string) wp_remote_retrieve_body( $res ), true ) : null;
	$n      = (int) get_post_meta( $cid, '_infc_app_tentativi', true ) + 1;
	update_post_meta( $cid, '_infc_app_tentativi', $n );
	update_post_meta( $cid, '_infc_app_quando', current_time( 'mysql' ) );
	if ( 200 === $codice ) {
		$stato = 'consegnata';
		$nota  = is_array( $j ) && ! empty( $j['da_controllare'] ) ? 'da controllare nell’app' : '';
	} elseif ( in_array( $codice, array( 400, 413, 422 ), true ) ) {
		$stato = 'rifiutata'; // il contenuto non va bene: riprovare uguale non cambia niente
		$nota  = is_array( $j ) && ! empty( $j['errore'] ) ? sanitize_text_field( (string) $j['errore'] ) : 'risposta ' . $codice;
	} else {
		$stato = $n >= INFO_APP_TENTATIVI ? 'errore' : 'coda';
		$nota  = $codice ? 'risposta ' . $codice : 'app non raggiungibile';
	}
	update_post_meta( $cid, '_infc_app', $stato );
	update_post_meta( $cid, '_infc_app_nota', mb_substr( $nota, 0, 200 ) );
	return $stato;
}

/** Le candidature ancora da consegnare, le più vecchie prima. */
function info_app_in_coda( $quante = 20 ) {
	return get_posts( array( 'post_type' => INFO_CAND, 'post_status' => 'private', 'numberposts' => $quante, 'fields' => 'ids', 'orderby' => 'ID', 'order' => 'ASC', 'meta_key' => '_infc_app', 'meta_value' => 'coda' ) ); // phpcs:ignore WordPress.DB.SlowDBQuery
}

function info_app_svuota_coda( $quante = 20 ) {
	$esiti = array();
	if ( ! info_app_candidature_attiva() ) {
		return $esiti;
	}
	foreach ( info_app_in_coda( $quante ) as $cid ) {
		$s           = info_consegna_candidatura( $cid );
		$esiti[ $s ] = ( isset( $esiti[ $s ] ) ? $esiti[ $s ] : 0 ) + 1;
		if ( 'coda' === $s && empty( $esiti['consegnata'] ) ) {
			break; // l'app non risponde: inutile insistere con le altre, si riprova fra un'ora
		}
	}
	return $esiti;
}

/** Quante candidature per stato di consegna (per il pannello). */
function info_app_conteggi() {
	global $wpdb;
	$out = array( 'coda' => 0, 'consegnata' => 0, 'rifiutata' => 0, 'errore' => 0 );
	foreach ( (array) $wpdb->get_results( $wpdb->prepare( "SELECT m.meta_value AS s, COUNT(*) AS n FROM {$wpdb->postmeta} m JOIN {$wpdb->posts} p ON p.ID = m.post_id WHERE m.meta_key = '_infc_app' AND p.post_type = %s AND p.post_status = 'private' GROUP BY m.meta_value", INFO_CAND ) ) as $r ) { // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		if ( isset( $out[ $r->s ] ) ) {
			$out[ $r->s ] = (int) $r->n;
		}
	}
	return $out;
}

/* Candidatura salvata (nuova o aggiornata): in coda, e parte fra pochi secondi fuori dalla richiesta del creator */
add_action(
	'info_candidatura_ricevuta',
	function ( $cid ) {
		info_uuid_di( $cid, '_infc_uuid' );
		update_post_meta( $cid, '_infc_app', 'coda' );
		update_post_meta( $cid, '_infc_app_tentativi', 0 );
		delete_post_meta( $cid, '_infc_app_nota' );
		if ( info_app_candidature_attiva() ) {
			wp_schedule_single_event( time() + 5, 'info_app_consegna', array( (int) $cid ) );
		}
	}
);

add_action(
	'info_app_consegna',
	function ( $cid ) {
		if ( 'coda' === get_post_meta( (int) $cid, '_infc_app', true ) ) {
			info_consegna_candidatura( (int) $cid );
		}
	}
);

add_action( 'info_app_coda', 'info_app_svuota_coda' );

add_action(
	'init',
	function () {
		if ( ! wp_next_scheduled( 'info_app_coda' ) ) {
			wp_schedule_event( time() + 600, 'hourly', 'info_app_coda' );
		}
	}
);
