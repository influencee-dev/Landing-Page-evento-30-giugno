<?php
/**
 * Copia delle offerte → app Influencee (dalla 1.4).
 *
 * A ogni pubblicazione, modifica, scadenza o cestino il sito manda all'app una copia dell'offerta (titolo, link,
 * categoria, città, scadenza, modalità, un estratto del brief, se è chiusa). Serve alle DEM: la sales le prepara
 * dall'app (Gestione › Offerte e DEM) per i creator giusti. Telefono e dati riservati restano sul sito. Dalla 1.8, solo
 * per le offerte arrivate dal modulo delle aziende, vanno anche nome ed email del referente: l'app li usa per le email di
 * servizio all'azienda (grazie, riepilogo serale, chiusura) e non li mostra mai ai creator.
 *
 * Stesso segreto e stessa firma delle candidature (INFLUENCEE_CANDIDATURE_SECRET); l'indirizzo è quello delle
 * candidature con «offerte/» al posto di «candidature/», oppure INFLUENCEE_OFFERTE_COPIA in wp-config.php.
 * L'invio parte pochi secondi dopo il salvataggio, fuori dalla richiesta; se l'app non risponde si riprova ogni ora.
 * Dalla 1.9 vanno all'app anche le offerte mandate dalle aziende e ancora in attesa (stato «attesa»), con il link per
 * correggerle in bacheca: l'app avvisa il team e le fa approvare (includes/approva.php). Se l'app risponde che
 * l'avviso lo manda lei, il sito non manda il suo. Dalla 1.10 vanno anche il brief intero, compenso o valore della
 * merce, piattaforme, età minima e le domande del brand: servono alla survey su talent.influencee.it.
 */

defined( 'ABSPATH' ) || exit;

define( 'INFO_COPIA_TENTATIVI', 72 );

function info_copia_endpoint() {
	if ( defined( 'INFLUENCEE_OFFERTE_COPIA' ) ) {
		$u = esc_url_raw( trim( (string) INFLUENCEE_OFFERTE_COPIA ) );
	} else {
		$c = info_app_candidature_endpoint();
		$u = $c && preg_match( '#/candidature/?$#', $c ) ? preg_replace( '#/candidature/?$#', '/offerte/', $c ) : '';
	}
	return 0 === strpos( (string) $u, 'https://' ) ? $u : '';
}

function info_copia_attiva() {
	return '' !== info_copia_endpoint() && strlen( info_app_candidature_secret() ) >= 32;
}

/** Il corpo della copia: solo campi pubblici o utili alle DEM. Il cliente viaggia come nelle candidature (riservato). */
function info_copia_corpo( $id ) {
	$p = get_post( $id );
	if ( ! $p || INFO_CPT !== $p->post_type ) {
		return '';
	}
	$chiusa = 'publish' !== $p->post_status || '' !== (string) info_chiusa( $id );
	$brief  = trim( preg_replace( '/\s+/', ' ', wp_strip_all_tags( (string) $p->post_content ) ) );
	return (string) wp_json_encode(
		array(
			'versione' => 1,
			'offerta'  => array(
				'uuid'          => info_uuid_di( $id, '_info_uuid' ),
				'titolo'        => get_the_title( $p ),
				'url'           => home_url( info_path( $p ) ),
				'modalita'      => info_modalita( $id ),
				'cliente'       => (string) info_get( $id, 'azienda' ),
				'apply_by'      => (string) info_get( $id, 'apply_by' ),
				'delicato'      => (bool) info_get( $id, 'delicato' ),
				'categoria'     => (string) info_get( $id, 'categoria' ),
				'citta'         => (string) info_get( $id, 'citta' ),
				'periodo'       => (string) info_get( $id, 'periodo' ),
				'pubblicata_il' => 'publish' === $p->post_status ? mysql2date( 'c', $p->post_date_gmt, false ) : '',
				'chiusa'        => $chiusa,
				'brief'         => mb_substr( $brief, 0, 600 ),
				'stato'         => info_copia_stato( $p ),
				// dalla 1.10, per la survey su talent (piano 2026-12-01-candidature-su-talent dell'app)
				'brief_completo' => mb_substr( $brief, 0, 6000 ),
				'fee_amount'    => (string) info_get( $id, 'fee_amount' ),
				'product_value' => (string) info_get( $id, 'product_value' ),
				'platforms'     => array_values( array_filter( (array) info_get( $id, 'platforms', array() ), 'is_string' ) ),
				'eta_minima'    => (int) info_get( $id, 'eta_minima', 18 ),
				'domanda_1'     => mb_substr( (string) info_get( $id, 'domanda_1' ), 0, 300 ),
				'domanda_2'     => mb_substr( (string) info_get( $id, 'domanda_2' ), 0, 300 ),
				'modifica'      => admin_url( 'post.php?post=' . (int) $id . '&action=edit' ),
			) + ( 'sito_azienda' === (string) info_get( $id, 'fonte' ) && is_email( (string) info_get( $id, 'contatto_email' ) ) ? array(
				'fonte'     => 'sito_azienda',
				'referente' => array( 'nome' => (string) info_get( $id, 'contatto_nome' ), 'email' => (string) info_get( $id, 'contatto_email' ) ),
			) : array() ),
		),
		JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES
	);
}

/** Lo stato per l'app: pubblicata, attesa (mandata da un'azienda, da approvare), bozza, cestino o altro. */
function info_copia_stato( $p ) {
	$mappa = array( 'publish' => 'pubblicata', 'pending' => 'attesa', 'draft' => 'bozza', 'trash' => 'cestino' );
	return isset( $mappa[ $p->post_status ] ) ? $mappa[ $p->post_status ] : 'altro';
}

/** Un'offerta in attesa mandata da un'azienda dal sito: va all'app anche prima di uscire (dalla 1.9). */
function info_copia_da_approvare( $p ) {
	return 'pending' === $p->post_status && 'sito_azienda' === (string) get_post_meta( $p->ID, '_info_fonte', true );
}

/** Manda la copia. Stato: consegnata, coda (si riprova), rifiutata o errore. */
function info_copia_manda( $id ) {
	$id = (int) $id;
	if ( ! info_copia_attiva() ) {
		return 'coda';
	}
	$corpo = info_copia_corpo( $id );
	if ( '' === $corpo ) {
		delete_post_meta( $id, '_info_copia' );
		return 'errore';
	}
	$quando = (string) time();
	$res    = wp_remote_post(
		info_copia_endpoint(),
		array(
			'timeout'     => 10,
			'redirection' => 0,
			'headers'     => array( 'Content-Type' => 'application/json', 'X-Influencee-Quando' => $quando, 'X-Influencee-Firma' => hash_hmac( 'sha256', $quando . '.' . $corpo, info_app_candidature_secret() ) ),
			'body'        => $corpo,
		)
	);
	$codice = is_wp_error( $res ) ? 0 : (int) wp_remote_retrieve_response_code( $res );
	$n      = (int) get_post_meta( $id, '_info_copia_tentativi', true ) + 1;
	if ( 200 === $codice ) {
		$stato = 'consegnata';
		$n     = 0;
		$j     = json_decode( (string) wp_remote_retrieve_body( $res ), true );
		if ( is_array( $j ) && ! empty( $j['avviso'] ) ) {
			update_post_meta( $id, '_info_avviso_app', current_time( 'mysql' ) ); // l'avviso al team lo manda l'app
		}
	} elseif ( in_array( $codice, array( 400, 413, 422 ), true ) ) {
		$stato = 'rifiutata';
	} else {
		$stato = $n >= INFO_COPIA_TENTATIVI ? 'errore' : 'coda';
	}
	update_post_meta( $id, '_info_copia', $stato );
	update_post_meta( $id, '_info_copia_tentativi', $n );
	update_post_meta( $id, '_info_copia_quando', current_time( 'mysql' ) . ( $codice && 200 !== $codice ? ' · risposta ' . $codice : ( $codice ? '' : ' · app non raggiungibile' ) ) );
	return $stato;
}

/** Mette l'offerta in coda e la manda fra pochi secondi (un solo invio anche se si salva più volte di fila). */
function info_copia_in_coda( $id ) {
	$id = (int) $id;
	if ( INFO_CPT !== get_post_type( $id ) || wp_is_post_revision( $id ) || wp_is_post_autosave( $id ) ) {
		return;
	}
	$p = get_post( $id );
	if ( ! $p || in_array( $p->post_status, array( 'auto-draft', 'draft', 'pending' ), true ) && ! get_post_meta( $id, '_info_copia', true ) && ! info_copia_da_approvare( $p ) ) {
		return; // una bozza mai uscita non interessa all'app (tranne quelle delle aziende da approvare)
	}
	update_post_meta( $id, '_info_copia', 'coda' );
	if ( info_copia_attiva() && ! wp_next_scheduled( 'info_copia_manda', array( $id ) ) ) {
		wp_schedule_single_event( time() + 5, 'info_copia_manda', array( $id ) );
	}
}

add_action( 'info_copia_manda', 'info_copia_manda' );
add_action( 'save_post_' . INFO_CPT, 'info_copia_in_coda', 20 );
add_action( 'info_salvata', function ( $post ) {
	if ( $post ) {
		info_copia_in_coda( $post->ID );
	}
} );
add_action( 'transition_post_status', function ( $nuovo, $vecchio, $post ) {
	if ( $post && INFO_CPT === $post->post_type && $nuovo !== $vecchio ) {
		info_copia_in_coda( $post->ID );
	}
}, 10, 3 );
add_action( 'info_offerta_scaduta', 'info_copia_in_coda' );

/** Le offerte in coda (le più vecchie prima) e il giro orario. */
function info_copia_svuota_coda( $quante = 30 ) {
	$esiti = array();
	if ( ! info_copia_attiva() ) {
		return $esiti;
	}
	$ids = get_posts( array( 'post_type' => INFO_CPT, 'post_status' => 'any', 'numberposts' => $quante, 'fields' => 'ids', 'orderby' => 'ID', 'order' => 'ASC', 'meta_key' => '_info_copia', 'meta_value' => 'coda' ) ); // phpcs:ignore WordPress.DB.SlowDBQuery
	foreach ( $ids as $id ) {
		$s           = info_copia_manda( $id );
		$esiti[ $s ] = ( isset( $esiti[ $s ] ) ? $esiti[ $s ] : 0 ) + 1;
		if ( 'coda' === $s && empty( $esiti['consegnata'] ) ) {
			break; // l'app non risponde: si riprova fra un'ora
		}
	}
	return $esiti;
}
add_action( 'info_copia_coda', 'info_copia_svuota_coda' );
add_action( 'init', function () {
	if ( ! wp_next_scheduled( 'info_copia_coda' ) ) {
		wp_schedule_event( time() + 900, 'hourly', 'info_copia_coda' );
	}
} );

/** Prima accensione: tutte le offerte pubblicate (aperte) entrano in coda. */
function info_copia_tutte() {
	$ids = get_posts( array( 'post_type' => INFO_CPT, 'post_status' => 'publish', 'numberposts' => 500, 'fields' => 'ids' ) );
	foreach ( $ids as $id ) {
		update_post_meta( (int) $id, '_info_copia', 'coda' );
	}
	return count( $ids );
}

function info_copia_conteggi() {
	global $wpdb;
	$out = array( 'coda' => 0, 'consegnata' => 0, 'rifiutata' => 0, 'errore' => 0 );
	foreach ( (array) $wpdb->get_results( $wpdb->prepare( "SELECT m.meta_value AS s, COUNT(*) AS n FROM {$wpdb->postmeta} m JOIN {$wpdb->posts} p ON p.ID = m.post_id WHERE m.meta_key = '_info_copia' AND p.post_type = %s GROUP BY m.meta_value", INFO_CPT ) ) as $r ) { // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		if ( isset( $out[ $r->s ] ) ) {
			$out[ $r->s ] = (int) $r->n;
		}
	}
	return $out;
}

/* ─── Stato deciso dall'app (dalla 1.5): il sito legge aperta/chiusa e scadenza e si adegua ─── */

function info_stato_endpoint() {
	$c = info_copia_endpoint();
	return $c ? trailingslashit( $c ) . 'stato/' : '';
}

/** Applica a un'offerta di WordPress lo stato deciso dall'app. Non manda copie indietro (solo meta, niente save_post). */
function info_stato_applica( $id, $chiusa, $apply_by ) {
	$cambiato = false;
	if ( $apply_by && (string) get_post_meta( $id, '_info_apply_by', true ) !== $apply_by ) {
		update_post_meta( $id, '_info_apply_by', $apply_by );
		$cambiato = true;
	}
	$ora = (string) get_post_meta( $id, '_info_chiusa', true );
	if ( $chiusa && '' === $ora ) {
		update_post_meta( $id, '_info_chiusa', 'chiusa' );
		update_post_meta( $id, '_info_chiusa_il', current_time( 'Y-m-d' ) );
		$cambiato = true;
	} elseif ( ! $chiusa && '' !== $ora ) {
		delete_post_meta( $id, '_info_chiusa' );
		delete_post_meta( $id, '_info_chiusa_il' );
		$cambiato = true;
	}
	return $cambiato;
}

/** Chiede all'app le offerte cambiate dall'ultima volta e le applica. Ritorna quante ne ha cambiate, o un errore. */
function info_stato_sincronizza() {
	$end = info_stato_endpoint();
	if ( ! $end || strlen( info_app_candidature_secret() ) < 32 ) {
		return 0;
	}
	$dal    = (string) get_option( 'info_stato_dal', '' );
	$query  = $dal ? 'dal=' . rawurlencode( $dal ) : '';
	$quando = (string) time();
	$res    = wp_remote_get(
		$end . ( $query ? '?' . $query : '' ),
		array(
			'timeout'     => 10,
			'redirection' => 0,
			'headers'     => array( 'X-Influencee-Quando' => $quando, 'X-Influencee-Firma' => hash_hmac( 'sha256', $quando . '.' . $query, info_app_candidature_secret() ) ),
		)
	);
	$codice = is_wp_error( $res ) ? 0 : (int) wp_remote_retrieve_response_code( $res );
	update_option( 'info_stato_esito', current_time( 'mysql' ) . ' · ' . ( $codice ? 'risposta ' . $codice : 'app non raggiungibile' ), false );
	if ( 200 !== $codice ) {
		return new WP_Error( 'info_stato', 'Stato non letto (' . ( $codice ? $codice : 'app non raggiungibile' ) . ').' );
	}
	$j = json_decode( (string) wp_remote_retrieve_body( $res ), true );
	if ( ! is_array( $j ) || ! isset( $j['offerte'] ) ) {
		return new WP_Error( 'info_stato', 'Risposta dell’app non leggibile.' );
	}
	$n = 0;
	foreach ( (array) $j['offerte'] as $o ) {
		if ( empty( $o['uuid'] ) ) {
			continue;
		}
		$ids = get_posts( array( 'post_type' => INFO_CPT, 'post_status' => 'any', 'numberposts' => 1, 'fields' => 'ids', 'meta_key' => '_info_uuid', 'meta_value' => sanitize_text_field( (string) $o['uuid'] ) ) ); // phpcs:ignore WordPress.DB.SlowDBQuery
		if ( ! $ids ) {
			continue; // offerta che il sito non ha (per esempio nata nell'app): non si tocca
		}
		$apply_by = isset( $o['apply_by'] ) && preg_match( '/^\d{4}-\d{2}-\d{2}$/', (string) $o['apply_by'] ) ? (string) $o['apply_by'] : '';
		if ( info_stato_applica( (int) $ids[0], ! empty( $o['chiusa'] ), $apply_by ) ) {
			$n++;
		}
	}
	if ( ! empty( $j['adesso'] ) ) {
		update_option( 'info_stato_dal', sanitize_text_field( (string) $j['adesso'] ), false );
	}
	if ( $n ) {
		do_action( 'litespeed_purge_all' );
	}
	return $n;
}

add_action( 'info_stato_giro', 'info_stato_sincronizza' );
add_action( 'init', function () {
	if ( ! wp_next_scheduled( 'info_stato_giro' ) ) {
		wp_schedule_event( time() + 300, 'hourly', 'info_stato_giro' );
	}
} );
/* Dopo ogni copia consegnata all'app, una lettura dello stato poco dopo */
add_action( 'info_copia_manda', function () {
	if ( ! wp_next_scheduled( 'info_stato_giro_presto' ) ) {
		wp_schedule_single_event( time() + 60, 'info_stato_giro_presto' );
	}
}, 20 );
add_action( 'info_stato_giro_presto', 'info_stato_sincronizza' );
