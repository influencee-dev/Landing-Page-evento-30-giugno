<?php
/**
 * Azioni del back office: moduli POST verso admin-post.php, con nonce e permesso. Ogni azione chiama l'app e torna
 * alla pagina con l'esito in un avviso (transient per utente, così non finisce nell'indirizzo).
 */

defined( 'ABSPATH' ) || exit;

function itbo_avviso( $testo, $tipo = 'success' ) {
	set_transient( 'itbo_avviso_' . get_current_user_id(), array( 'testo' => $testo, 'tipo' => $tipo ), 120 );
}

function itbo_torna( $offerta ) {
	wp_safe_redirect( add_query_arg( array( 'page' => 'itbo-candidature', 'offerta' => rawurlencode( $offerta ) ), admin_url( 'admin.php' ) ) );
	exit;
}

function itbo_uuid( $v ) {
	$v = sanitize_text_field( (string) $v );
	return preg_match( '/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i', $v ) ? strtolower( $v ) : '';
}

function itbo_esito( $r, $ok ) {
	if ( $r['errore'] ) {
		itbo_avviso( $r['errore'], 'error' );
	} else {
		itbo_avviso( $ok );
	}
}

add_action(
	'admin_post_itbo_azione',
	function () {
		if ( ! current_user_can( ITBO_CAP ) || ! check_admin_referer( 'itbo_azione' ) ) {
			wp_die( 'Permesso negato.', 403 );
		}
		$offerta = itbo_uuid( isset( $_POST['offerta'] ) ? wp_unslash( $_POST['offerta'] ) : '' );
		$azione  = isset( $_POST['azione'] ) ? sanitize_key( wp_unslash( $_POST['azione'] ) ) : '';
		$ids     = array_values( array_filter( array_map( 'itbo_uuid', isset( $_POST['ids'] ) ? (array) wp_unslash( $_POST['ids'] ) : array() ) ) );
		$creator = itbo_uuid( isset( $_POST['creator'] ) ? wp_unslash( $_POST['creator'] ) : '' );
		if ( ! $offerta ) {
			wp_die( 'Offerta mancante.', 400 );
		}
		if ( in_array( $azione, array( 'scelta', 'riserva', 'scartata' ), true ) ) {
			if ( ! $ids ) {
				itbo_avviso( 'Seleziona almeno una candidatura.', 'warning' );
			} else {
				$r = itbo_chiama( 'POST', 'candidature/stato/', array( 'offerta' => $offerta, 'ids' => $ids, 'stato' => $azione ) );
				itbo_esito( $r, sprintf( 'Fatto: %d candidature cambiate.', (int) ( $r['dati']['cambiate'] ?? 0 ) ) );
			}
		} elseif ( 'finale' === $azione ) {
			$r = itbo_chiama( 'POST', 'candidature/finale/', array( 'offerta' => $offerta, 'ids' => $ids, 'avvisa' => ! empty( $_POST['avvisa'] ) ) );
			itbo_esito( $r, sprintf( 'In finale: %d. Avvisati per email: %d. (Solo le candidature «scelte» vanno in finale.)', (int) ( $r['dati']['in_finale'] ?? 0 ), (int) ( $r['dati']['avvisati'] ?? 0 ) ) );
		} elseif ( 'documento' === $azione ) {
			$r = itbo_chiama(
				'POST',
				'documenti/',
				array(
					'offerta'     => $offerta,
					'ids'         => $ids,
					'settore'     => isset( $_POST['settore'] ) ? sanitize_text_field( wp_unslash( $_POST['settore'] ) ) : '',
					'titolo'      => isset( $_POST['titolo'] ) ? sanitize_text_field( wp_unslash( $_POST['titolo'] ) ) : '',
					'con_stories' => ! empty( $_POST['con_stories'] ),
				)
			);
			if ( ! $r['errore'] && ! empty( $r['dati']['link'] ) ) {
				itbo_avviso( 'Documento pronto: ' . $r['dati']['link'] . ' (vale 20 giorni; mandalo al cliente).' );
			} else {
				itbo_esito( $r, 'Documento creato ma da approvare nell’app (Gestione › Documenti): ' . implode( ' ', (array) ( $r['dati']['motivi'] ?? array() ) ) );
			}
		} elseif ( 'avvisa_non_scelti' === $azione ) {
			$r = itbo_chiama( 'POST', 'offerte/' . $offerta . '/avvisa/', array() );
			itbo_esito( $r, sprintf( 'Avvisati: %d.', (int) ( $r['dati']['avvisati'] ?? 0 ) ) );
		} elseif ( in_array( $azione, array( 'approva', 'togli', 'stella', 'togli_stella' ), true ) && $creator ) {
			$r = itbo_chiama( 'POST', 'creator/' . $creator . '/talent/', array( 'azione' => $azione ) );
			itbo_esito( $r, 'Talent aggiornato.' );
		} elseif ( 'aggiorna' === $azione && $creator ) {
			$r = itbo_chiama( 'POST', 'creator/' . $creator . '/aggiorna/', array() );
			itbo_esito( $r, 'Lettura dei profili in coda con le API ufficiali: fra un minuto ricarica la pagina e vedi la data nuova.' );
		} elseif ( in_array( $azione, array( 'porta', 'togli_sito' ), true ) && $creator ) {
			$r = itbo_chiama( 'POST', 'creator/' . $creator . '/sito/', array( 'azione' => 'porta' === $azione ? 'porta' : 'togli' ) );
			itbo_esito( $r, 'porta' === $azione ? 'Scheda mandata a influencee.it in bozza: la trovi lì, da mettere a mano nella pagina della categoria.' : 'Scheda tolta da influencee.it.' );
		} elseif ( 'media_kit' === $azione && $creator ) {
			if ( ! empty( $_POST['togli'] ) ) {
				$r = itbo_chiama( 'DELETE', 'creator/' . $creator . '/media-kit/' );
				itbo_esito( $r, 'Media kit tolto: su talent torna quello automatico.' );
			} elseif ( empty( $_FILES['pdf']['tmp_name'] ) || ! is_uploaded_file( $_FILES['pdf']['tmp_name'] ) ) {
				itbo_avviso( 'Scegli un PDF.', 'warning' );
			} elseif ( (int) $_FILES['pdf']['size'] > 10 * 1024 * 1024 ) {
				itbo_avviso( 'Il PDF è troppo grande: al massimo 10 MB.', 'error' );
			} else {
				$r = itbo_chiama( 'POST', 'creator/' . $creator . '/media-kit/', (string) file_get_contents( $_FILES['pdf']['tmp_name'] ), 'application/pdf' ); // phpcs:ignore
				itbo_esito( $r, 'Media kit caricato: su talent si vede questo.' );
			}
		} else {
			itbo_avviso( 'Azione non valida.', 'error' );
		}
		itbo_torna( $offerta );
	}
);
