<?php
/** Chiamate all'app Influencee, solo dal server, con la chiave del feed (mai nel browser). */

defined( 'ABSPATH' ) || exit;

function itcm_base() {
	return trailingslashit( defined( 'INFLUENCEE_TALENT_APP' ) ? (string) INFLUENCEE_TALENT_APP : 'https://app.influencee.it/talent/' );
}

function itcm_chiave() {
	return defined( 'INFLUENCEE_TALENT_FEED_KEY' ) ? (string) INFLUENCEE_TALENT_FEED_KEY : '';
}

/** @return array{codice:int, dati:array, errore:string} */
function itcm_chiama( $metodo, $percorso, $corpo = null, $query = array() ) {
	if ( strlen( itcm_chiave() ) < 20 ) {
		return array( 'codice' => 0, 'dati' => array(), 'errore' => 'Talent non è ancora collegato all’app.' );
	}
	$url = itcm_base() . ltrim( $percorso, '/' );
	if ( $query ) {
		$url = add_query_arg( array_map( 'rawurlencode', $query ), $url );
	}
	$args = array(
		'method'      => $metodo,
		'timeout'     => 8,
		'redirection' => 0,
		'headers'     => array( 'Authorization' => 'Bearer ' . itcm_chiave(), 'Accept' => 'application/json' ),
	);
	if ( null !== $corpo ) {
		$args['headers']['Content-Type'] = 'application/json';
		$args['body']                    = wp_json_encode( $corpo );
	}
	$res = wp_remote_request( $url, $args );
	if ( is_wp_error( $res ) ) {
		return array( 'codice' => 0, 'dati' => array(), 'errore' => 'Il servizio non risponde: riprova fra poco.' );
	}
	$codice = (int) wp_remote_retrieve_response_code( $res );
	$dati   = json_decode( (string) wp_remote_retrieve_body( $res ), true );
	$dati   = is_array( $dati ) ? $dati : array();
	$errore = $codice >= 400 ? ( isset( $dati['errore'] ) ? (string) $dati['errore'] : ( 404 === $codice ? 'Le iscrizioni sono chiuse in questo momento.' : 'Qualcosa non è andato: riprova fra poco.' ) ) : '';
	return array( 'codice' => $codice, 'dati' => $dati, 'errore' => $errore );
}

/** Il roster: i talent salvati in WordPress (1.4, includes/locali.php) e quelli dell'app. */
function itcm_roster() {
	return itcm_talent_locali() + itcm_roster_app();
}

/** Il roster dell'app: creator.json, in cache 15 minuti. Solo creator approvati e con consenso; mai contatti né prezzi. */
function itcm_roster_app() {
	$cache = get_transient( 'itcm_roster' );
	if ( is_array( $cache ) ) {
		return $cache;
	}
	$r = itcm_chiama( 'GET', 'creator.json' );
	if ( $r['errore'] || ! isset( $r['dati']['creator'] ) ) {
		$vecchio = get_option( 'itcm_roster_ultimo', array() );
		return is_array( $vecchio ) ? $vecchio : array();
	}
	$lista = array();
	foreach ( (array) $r['dati']['creator'] as $c ) {
		if ( ! empty( $c['id'] ) ) {
			$lista[ (string) $c['id'] ] = $c;
		}
	}
	set_transient( 'itcm_roster', $lista, 15 * MINUTE_IN_SECONDS );
	update_option( 'itcm_roster_ultimo', $lista, false );
	return $lista;
}
