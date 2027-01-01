<?php
/**
 * «Richieste dei centri media» (dalla 1.6, piano 2026-12-03-talent-autonomo dell'app): le richieste mandate dai centri
 * media dal roster di talent, con i creator scelti e i contatti di chi le ha mandate, e per ogni talent del roster
 * quante richieste, in quante selezioni e quanti Media Kit aperti (il «tasso di richiesta»).
 */

defined( 'ABSPATH' ) || exit;

add_action(
	'admin_menu',
	function () {
		add_submenu_page( 'itbo-candidature', 'Richieste dei centri media', 'Richieste', ITBO_CAP, 'itbo-richieste', 'itbo_pagina_richieste' );
	},
	18
);

function itbo_pagina_richieste() {
	if ( ! current_user_can( ITBO_CAP ) ) {
		wp_die( 'Permesso negato.', 403 );
	}
	echo '<div class="wrap itbo"><h1>Richieste dei centri media</h1>';
	$r = itbo_chiama( 'GET', 'richieste/' );
	$d = $r['errore'] ? array( 'talent' => array(), 'richieste' => array() ) : $r['dati'];
	// 1.7: i talent e le richieste salvati in WordPress (plugin Centri media 1.4), insieme a quelli dell'app
	if ( post_type_exists( 'itcm_talent' ) ) {
		foreach ( get_posts( array( 'post_type' => 'itcm_talent', 'post_status' => 'publish', 'numberposts' => 300 ) ) as $p ) {
			$d['talent'][] = array( 'nome' => get_the_title( $p ), 'richieste' => (int) get_post_meta( $p->ID, '_itcm_richieste', true ), 'selezioni' => (int) get_post_meta( $p->ID, '_itcm_selezioni', true ), 'media_kit' => (int) get_post_meta( $p->ID, '_itcm_media_kit', true ) );
		}
		foreach ( get_posts( array( 'post_type' => 'itcm_richiesta', 'post_status' => 'private', 'numberposts' => 50 ) ) as $p ) {
			$b             = (array) get_post_meta( $p->ID, '_itcm_brief', true );
			$d['richieste'][] = array( 'quando' => get_post_time( 'c', true, $p ), 'stato' => 'Nuova', 'azienda' => (string) get_post_meta( $p->ID, '_itcm_azienda', true ), 'nome' => (string) get_post_meta( $p->ID, '_itcm_nome', true ), 'email' => (string) get_post_meta( $p->ID, '_itcm_email', true ), 'obiettivo' => (string) ( $b['obiettivo'] ?? '' ), 'periodo' => (string) ( $b['periodo'] ?? '' ), 'budget' => (string) ( $b['budget'] ?? '' ), 'contenuti' => (string) ( $b['contenuti'] ?? '' ), 'creator' => array_map( 'get_the_title', (array) get_post_meta( $p->ID, '_itcm_talent', true ) ) );
		}
		usort( $d['talent'], function ( $a, $b ) {
			return array( $b['richieste'], $b['selezioni'] ) <=> array( $a['richieste'], $a['selezioni'] );
		} );
		usort( $d['richieste'], function ( $a, $b ) {
			return strcmp( (string) $b['quando'], (string) $a['quando'] );
		} );
	}
	echo '<h2>Quanto viene richiesto ogni talent</h2><p class="description">Richieste: in quante richieste è stato scelto. Selezioni: quanti centri media lo hanno messo nella selezione. Media Kit: quanti lo hanno aperto.</p>';
	echo '<table class="widefat striped itbo-tabella"><thead><tr><th>Talent</th><th class="num">Richieste</th><th class="num">Selezioni</th><th class="num">Media Kit aperti</th></tr></thead><tbody>';
	foreach ( (array) $d['talent'] as $t ) {
		printf( '<tr><td>%s</td><td class="num">%d</td><td class="num">%d</td><td class="num">%d</td></tr>', esc_html( (string) $t['nome'] ), (int) $t['richieste'], (int) $t['selezioni'], (int) $t['media_kit'] );
	}
	if ( ! $d['talent'] ) {
		echo '<tr><td colspan="4">Nessun talent nel roster.</td></tr>';
	}
	echo '</tbody></table><h2>Le richieste</h2>';
	if ( ! $d['richieste'] ) {
		echo '<p>Nessuna richiesta ancora.</p></div>';
		return;
	}
	echo '<table class="widefat striped itbo-tabella"><thead><tr><th>Quando</th><th>Chi</th><th>Brief</th><th>Creator scelti</th><th>Stato</th></tr></thead><tbody>';
	foreach ( (array) $d['richieste'] as $x ) {
		printf(
			'<tr><td>%s</td><td><strong>%s</strong><br>%s<br><a href="mailto:%s">%s</a></td><td>%s<br><span class="description">%s · %s · %s</span></td><td>%s</td><td>%s</td></tr>',
			esc_html( date_i18n( 'j M Y H:i', strtotime( (string) $x['quando'] ) ) ),
			esc_html( (string) $x['azienda'] ),
			esc_html( (string) $x['nome'] ),
			esc_attr( (string) $x['email'] ),
			esc_html( (string) $x['email'] ),
			esc_html( (string) $x['obiettivo'] ),
			esc_html( (string) $x['periodo'] ),
			esc_html( (string) $x['budget'] ),
			esc_html( (string) $x['contenuti'] ),
			esc_html( implode( ', ', (array) $x['creator'] ) ),
			esc_html( (string) $x['stato'] )
		);
	}
	echo '</tbody></table><p class="description">Per rispondere creator per creator usa Gestione › Lead da talent nell’app; qui si vedono e si contano.</p></div>';
}
