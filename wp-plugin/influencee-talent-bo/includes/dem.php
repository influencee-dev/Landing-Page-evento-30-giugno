<?php
/**
 * DEM delle offerte dalla bacheca di talent (dalla 1.4, piano 2026-12-03-dem-da-talent dell'app).
 *
 * Candidature › DEM: le offerte aperte → un'offerta (a chi arriverebbe, con categoria e città; le DEM già fatte) →
 * «Prepara la DEM» → la scheda della DEM con l'anteprima e i tre bottoni: «Sì, mandala», «Mandami una prova»,
 * «No, buttala». Le stesse azioni di Gestione › Offerte e DEM nell'app: niente parte senza il sì di una persona.
 * Nessun indirizzo dei creator arriva qui: solo i numeri.
 */

defined( 'ABSPATH' ) || exit;

add_action(
	'admin_menu',
	function () {
		add_submenu_page( 'itbo-candidature', 'DEM delle offerte', 'DEM', ITBO_CAP, 'itbo-dem', 'itbo_pagina_dem' );
	},
	15
);

function itbo_dem_url( $args = array() ) {
	return add_query_arg( array_merge( array( 'page' => 'itbo-dem' ), $args ), admin_url( 'admin.php' ) );
}

add_action(
	'admin_post_itbo_dem',
	function () {
		if ( ! current_user_can( ITBO_CAP ) || ! check_admin_referer( 'itbo_dem' ) ) {
			wp_die( 'Permesso negato.', 403 );
		}
		$p      = wp_unslash( $_POST );
		$azione = isset( $p['azione'] ) ? sanitize_key( (string) $p['azione'] ) : '';
		if ( 'prepara' === $azione ) {
			$offerta = itbo_uuid( $p['offerta'] ?? '' );
			$r       = itbo_chiama(
				'POST',
				'dem/offerte/' . $offerta . '/prepara/',
				array(
					'categoria'    => sanitize_key( (string) ( $p['categoria'] ?? '' ) ),
					'citta'        => sanitize_text_field( (string) ( $p['citta'] ?? '' ) ),
					'oggetto'      => sanitize_text_field( (string) ( $p['oggetto'] ?? '' ) ),
					'introduzione' => sanitize_textarea_field( (string) ( $p['introduzione'] ?? '' ) ),
				)
			);
			if ( $r['errore'] ) {
				itbo_avviso( $r['errore'], 'error' );
				wp_safe_redirect( itbo_dem_url( array( 'offerta' => $offerta ) ) );
				exit;
			}
			itbo_avviso( sprintf( 'DEM pronta per %d creator: guardala e decidi. Non parte finché non dici sì.', (int) $r['dati']['destinatari'] ) );
			wp_safe_redirect( itbo_dem_url( array( 'dem' => (string) $r['dati']['dem'] ) ) );
			exit;
		}
		$dem = itbo_uuid( $p['dem'] ?? '' );
		if ( $dem && in_array( $azione, array( 'approva', 'prova', 'butta' ), true ) ) {
			$r = itbo_chiama( 'POST', 'dem/' . $dem . '/azione/', array( 'azione' => $azione ) );
			itbo_esito( $r, (string) ( $r['dati']['messaggio'] ?? 'Fatto.' ) );
		} else {
			itbo_avviso( 'Azione non valida.', 'error' );
		}
		wp_safe_redirect( itbo_dem_url( array( 'dem' => $dem ) ) );
		exit;
	}
);

function itbo_dem_form( $azione, $campi, $bottone, $classe = 'button' ) {
	$h  = '<form method="post" action="' . esc_url( admin_url( 'admin-post.php' ) ) . '" class="itbo-inline">' . wp_nonce_field( 'itbo_dem', '_wpnonce', true, false );
	$h .= '<input type="hidden" name="action" value="itbo_dem"><input type="hidden" name="azione" value="' . esc_attr( $azione ) . '">';
	foreach ( $campi as $k => $v ) {
		$h .= '<input type="hidden" name="' . esc_attr( $k ) . '" value="' . esc_attr( $v ) . '">';
	}
	return $h . '<button class="' . esc_attr( $classe ) . '">' . esc_html( $bottone ) . '</button></form>';
}

function itbo_pagina_dem() {
	if ( ! current_user_can( ITBO_CAP ) ) {
		wp_die( 'Permesso negato.', 403 );
	}
	echo '<div class="wrap itbo">';
	itbo_avvisi();
	$dem     = itbo_uuid( isset( $_GET['dem'] ) ? wp_unslash( $_GET['dem'] ) : '' ); // phpcs:ignore WordPress.Security.NonceVerification
	$offerta = itbo_uuid( isset( $_GET['offerta'] ) ? wp_unslash( $_GET['offerta'] ) : '' ); // phpcs:ignore WordPress.Security.NonceVerification
	if ( $dem ) {
		itbo_dem_scheda( $dem );
	} elseif ( $offerta ) {
		itbo_dem_offerta( $offerta );
	} else {
		itbo_dem_offerte();
	}
	echo '</div>';
}

function itbo_dem_spenta( $r ) {
	echo '<div class="notice notice-error"><p>' . esc_html( 404 === (int) ( $r['codice'] ?? 0 ) ? 'Nell’app le DEM sono spente: va acceso lo switch gestione.dem_offerte (admin › Waffle › Switches).' : $r['errore'] ) . '</p></div>';
}

function itbo_dem_offerte() {
	echo '<h1>DEM delle offerte</h1><p class="description">Le offerte aperte. Aprine una per vedere a quanti creator arriverebbe la DEM e prepararla. Non parte niente finché qualcuno non dice sì.</p>';
	$r = itbo_chiama( 'GET', 'dem/offerte/' );
	if ( $r['errore'] ) {
		itbo_dem_spenta( $r );
		return;
	}
	$offerte = (array) ( $r['dati']['offerte'] ?? array() );
	if ( ! $offerte ) {
		echo '<p>Nessuna offerta aperta nell’app. Le offerte arrivano da influencee.it appena sono pubblicate.</p>';
		return;
	}
	echo '<table class="widefat striped itbo-tabella"><thead><tr><th>Offerta</th><th>Dove</th><th>Scadenza</th><th class="num">Candidature</th><th class="num">DEM</th><th class="num">Da decidere</th></tr></thead><tbody>';
	foreach ( $offerte as $o ) {
		printf(
			'<tr><td><a href="%s"><strong>%s</strong></a></td><td>%s</td><td>%s</td><td class="num">%d</td><td class="num">%d</td><td class="num">%s</td></tr>',
			esc_url( itbo_dem_url( array( 'offerta' => (string) $o['id'] ) ) ),
			esc_html( (string) $o['titolo'] ),
			esc_html( $o['citta'] ? (string) $o['citta'] : 'Tutta Italia' ),
			esc_html( $o['scadenza'] ? date_i18n( 'j M Y', strtotime( (string) $o['scadenza'] ) ) : '—' ),
			(int) $o['candidature'],
			(int) $o['dem'],
			$o['da_decidere'] ? '<span class="itbo-chip">' . (int) $o['da_decidere'] . '</span>' : '0'
		);
	}
	echo '</tbody></table>';
}

function itbo_dem_offerta( $offerta ) {
	echo '<p><a href="' . esc_url( itbo_dem_url() ) . '">← Tutte le offerte</a></p>';
	$q = array();
	if ( isset( $_GET['categoria'] ) || isset( $_GET['citta'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification
		$q = array( 'categoria' => sanitize_key( wp_unslash( (string) ( $_GET['categoria'] ?? '' ) ) ), 'citta' => sanitize_text_field( wp_unslash( (string) ( $_GET['citta'] ?? '' ) ) ) ); // phpcs:ignore WordPress.Security.NonceVerification
	}
	$r = itbo_chiama( 'GET', 'dem/offerte/' . $offerta . '/', null, 'application/json', $q );
	if ( $r['errore'] ) {
		itbo_dem_spenta( $r );
		return;
	}
	$d = $r['dati'];
	printf( '<h1>%s</h1>', esc_html( (string) $d['offerta']['titolo'] ) );
	$dem = (array) $d['dem'];
	if ( $dem ) {
		echo '<h2>DEM di questa offerta</h2><table class="widefat striped itbo-tabella"><thead><tr><th>Oggetto</th><th>Stato</th><th class="num">Creator</th><th>Creata</th></tr></thead><tbody>';
		foreach ( $dem as $x ) {
			printf( '<tr><td><a href="%s">%s</a>%s</td><td>%s</td><td class="num">%d</td><td>%s</td></tr>', esc_url( itbo_dem_url( array( 'dem' => (string) $x['id'] ) ) ), esc_html( (string) $x['oggetto'] ), $x['automatica'] ? ' <span class="description">(preparata dall’app)</span>' : '', esc_html( (string) $x['stato_testo'] ), (int) $x['destinatari'], esc_html( date_i18n( 'j M Y H:i', strtotime( (string) $x['creata_il'] ) ) ) );
		}
		echo '</tbody></table>';
	}
	echo '<h2>Prepara una DEM</h2><form method="get" class="itbo-riga"><input type="hidden" name="page" value="itbo-dem"><input type="hidden" name="offerta" value="' . esc_attr( $offerta ) . '">';
	echo '<label>Categoria <select name="categoria"><option value="">Tutte</option>';
	foreach ( (array) $d['categorie'] as $c ) {
		printf( '<option value="%s"%s>%s</option>', esc_attr( (string) $c[0] ), selected( (string) $d['filtri']['categoria'], (string) $c[0], false ), esc_html( (string) $c[1] ) );
	}
	echo '</select></label> <label>Città <input type="text" name="citta" value="' . esc_attr( (string) $d['filtri']['citta'] ) . '" placeholder="tutta Italia"></label> <button class="button">Aggiorna il conteggio</button></form>';
	printf( '<p><strong>La riceverebbero %d creator</strong> (con il consenso «offerte per email»).', (int) $d['destinatari'] );
	$tolti = array();
	foreach ( (array) $d['esclusi'] as $e ) {
		if ( (int) $e[1] ) {
			$tolti[] = $e[0] . ': ' . (int) $e[1];
		}
	}
	echo ( $tolti ? ' Tolti: ' . esc_html( implode( ' · ', $tolti ) ) . '.' : '' ) . '</p>';
	if ( (int) $d['destinatari'] < 1 ) {
		echo '<p class="description">Nessuno da raggiungere: allarga la categoria o togli la città.</p>';
		return;
	}
	echo '<form method="post" action="' . esc_url( admin_url( 'admin-post.php' ) ) . '">' . wp_nonce_field( 'itbo_dem', '_wpnonce', true, false ); // phpcs:ignore WordPress.Security.EscapeOutput
	echo '<input type="hidden" name="action" value="itbo_dem"><input type="hidden" name="azione" value="prepara"><input type="hidden" name="offerta" value="' . esc_attr( $offerta ) . '">';
	echo '<input type="hidden" name="categoria" value="' . esc_attr( (string) $d['filtri']['categoria'] ) . '"><input type="hidden" name="citta" value="' . esc_attr( (string) $d['filtri']['citta'] ) . '">';
	echo '<p><label>Oggetto<br><input type="text" name="oggetto" class="large-text" maxlength="150" value="' . esc_attr( (string) $d['oggetto'] ) . '" required></label></p>';
	echo '<p><label>Introduzione (sopra il riquadro dell’offerta)<br><textarea name="introduzione" rows="3" class="large-text" maxlength="1200">' . esc_textarea( (string) $d['introduzione'] ) . '</textarea></label></p>';
	echo '<p class="description">Sotto l’introduzione vanno titolo, due righe del brief, città, scadenza e il bottone «Candidati», che porta alla survey su talent. {nome} diventa il nome del creator. In fondo c’è il link per disiscriversi.</p>';
	echo '<p><button class="button button-primary">Prepara la DEM</button> <span class="description">Non parte ancora: vedi l’anteprima, puoi mandarti una prova e poi dici sì o no.</span></p></form>';
}

function itbo_dem_scheda( $dem ) {
	$r = itbo_chiama( 'GET', 'dem/' . $dem . '/' );
	if ( $r['errore'] ) {
		echo '<p><a href="' . esc_url( itbo_dem_url() ) . '">← Tutte le offerte</a></p>';
		itbo_dem_spenta( $r );
		return;
	}
	$d = $r['dati'];
	$x = (array) $d['dem'];
	echo '<p><a href="' . esc_url( itbo_dem_url( array( 'offerta' => (string) $d['offerta']['id'] ) ) ) . '">← ' . esc_html( (string) $d['offerta']['titolo'] ) . '</a></p>';
	printf( '<h1>%s</h1><p><strong>%s</strong> · %d creator%s</p>', esc_html( (string) $x['oggetto'] ), esc_html( (string) $x['stato_testo'] ), (int) $x['destinatari'], $x['inviate'] ? ' · mandate ' . (int) $x['inviate'] : '' );
	if ( $x['errore'] ) {
		echo '<div class="notice notice-warning"><p>' . esc_html( (string) $x['errore'] ) . '</p></div>';
	}
	if ( ! empty( $d['offerta']['delicato'] ) ) {
		echo '<div class="notice notice-warning"><p><strong>Settore delicato</strong>: controlla bene testo e destinatari prima di dire sì.</p></div>';
	}
	if ( empty( $d['email_accese'] ) ) {
		echo '<div class="notice notice-warning"><p><strong>Email spente</strong>: lo switch email.ses dell’app è spento, finché non si accende né la prova né la DEM partono.</p></div>';
	}
	if ( 'da_decidere' === $x['stato'] ) {
		echo '<div class="itbo-riga">' . itbo_dem_form( 'approva', array( 'dem' => $dem ), 'Sì, mandala a ' . (int) $x['destinatari'] . ' creator', 'button button-primary' ) . ' ' . itbo_dem_form( 'prova', array( 'dem' => $dem ), 'Mandami una prova' ) . ' ' . itbo_dem_form( 'butta', array( 'dem' => $dem ), 'No, buttala', 'button-link' ) . '</div>'; // phpcs:ignore WordPress.Security.EscapeOutput
		echo '<p class="description">Al momento dell’invio l’app ricontrolla consenso ed email: chi nel frattempo li ha persi resta fuori. La prova arriva solo a te.</p>';
	}
	echo '<h2>Anteprima</h2><iframe title="Anteprima della DEM" sandbox="" style="width:100%;max-width:680px;height:720px;border:1px solid #dcdcde;background:#fff" srcdoc="' . esc_attr( (string) $d['anteprima'] ) . '"></iframe>';
}
