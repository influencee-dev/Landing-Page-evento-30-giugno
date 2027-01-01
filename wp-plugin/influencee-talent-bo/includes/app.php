<?php
/**
 * Chiamate all'app Influencee (piano 2026-11-29-talent-back-office). Partono solo dal server: la chiave non arriva
 * mai al browser. Ogni chiamata porta l'email dell'utente collegato: l'app la accetta solo se è dello staff.
 */

defined( 'ABSPATH' ) || exit;

function itbo_base() {
	$base = defined( 'INFLUENCEE_TALENT_BO_APP' ) ? (string) INFLUENCEE_TALENT_BO_APP : 'https://app.influencee.it/talent/api/';
	return trailingslashit( $base );
}

function itbo_chiave() {
	return defined( 'INFLUENCEE_TALENT_BO_KEY' ) ? (string) INFLUENCEE_TALENT_BO_KEY : '';
}

/**
 * @return array{codice:int, dati:array, errore:string}
 */
function itbo_chiama( $metodo, $percorso, $corpo = null, $tipo = 'application/json', $query = array() ) {
	if ( strlen( itbo_chiave() ) < 20 ) {
		return array( 'codice' => 0, 'dati' => array(), 'errore' => 'Manca INFLUENCEE_TALENT_BO_KEY in wp-config.php.' );
	}
	$utente = wp_get_current_user();
	$url    = itbo_base() . ltrim( $percorso, '/' );
	if ( $query ) {
		$url = add_query_arg( array_map( 'rawurlencode', $query ), $url );
	}
	$args = array(
		'method'      => $metodo,
		'timeout'     => 0 === strpos( $percorso, 'roster/nuovo' ) ? 25 : 8, // 1.3: creare un creator nuovo aggiorna la ricerca dell'app
		'redirection' => 0,
		'headers'     => array(
			'Authorization'       => 'Bearer ' . itbo_chiave(),
			'X-Influencee-Utente' => $utente && $utente->exists() ? $utente->user_email : '',
			'Accept'              => 'application/json',
		),
	);
	if ( null !== $corpo ) {
		$args['headers']['Content-Type'] = $tipo;
		$args['body']                    = 'application/json' === $tipo ? wp_json_encode( $corpo ) : $corpo;
	}
	$res = wp_remote_request( $url, $args );
	if ( is_wp_error( $res ) ) {
		return array( 'codice' => 0, 'dati' => array(), 'errore' => 'L’app non risponde: riprova fra poco.' );
	}
	$codice = (int) wp_remote_retrieve_response_code( $res );
	$dati   = json_decode( (string) wp_remote_retrieve_body( $res ), true );
	$dati   = is_array( $dati ) ? $dati : array();
	$errore = '';
	if ( $codice >= 400 || 0 === $codice ) {
		$errore = isset( $dati['errore'] ) ? (string) $dati['errore'] : ( 404 === $codice ? 'Il back office è spento nell’app.' : 'Risposta ' . $codice . ' dall’app.' );
	}
	return array( 'codice' => $codice, 'dati' => $dati, 'errore' => $errore );
}
