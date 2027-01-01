<?php
/**
 * «Nuova offerta» (dalla 1.5, piano 2026-12-03-offerte-da-talent dell'app): la sales scrive il brief qui e in un
 * clic l'offerta è aperta, con la sua survey su talent; con la spunta esce anche su influencee.it. Subito dopo si
 * apre «Prepara la DEM» per quell'offerta, con categoria e città già scelte. Niente parte senza il sì.
 */

defined( 'ABSPATH' ) || exit;

add_action(
	'admin_menu',
	function () {
		add_submenu_page( 'itbo-candidature', 'Nuova offerta', 'Nuova offerta', ITBO_CAP, 'itbo-offerta-nuova', 'itbo_pagina_offerta_nuova' );
	},
	12
);

add_action(
	'admin_post_itbo_offerta_nuova',
	function () {
		if ( ! current_user_can( ITBO_CAP ) || ! check_admin_referer( 'itbo_offerta_nuova' ) ) {
			wp_die( 'Permesso negato.', 403 );
		}
		$p     = wp_unslash( $_POST );
		$t     = function ( $k, $max = 200 ) use ( $p ) {
			return isset( $p[ $k ] ) ? mb_substr( sanitize_text_field( (string) $p[ $k ] ), 0, $max ) : '';
		};
		$corpo = array(
			'titolo'       => $t( 'titolo' ),
			'brief'        => isset( $p['brief'] ) ? mb_substr( sanitize_textarea_field( (string) $p['brief'] ), 0, 6000 ) : '',
			'cliente'      => $t( 'cliente' ),
			'categoria'    => sanitize_key( $t( 'categoria', 20 ) ),
			'citta'        => $t( 'citta', 100 ),
			'apply_by'     => $t( 'apply_by', 10 ),
			'modalita'     => sanitize_key( $t( 'modalita', 12 ) ),
			'compenso'     => $t( 'compenso', 12 ),
			'valore_merce' => $t( 'valore_merce', 12 ),
			'periodo'      => $t( 'periodo' ),
			'eta_minima'   => (int) $t( 'eta_minima', 3 ),
			'piattaforme'  => array_values( array_map( 'sanitize_key', (array) ( $p['piattaforme'] ?? array() ) ) ),
			'domanda_1'    => $t( 'domanda_1', 300 ),
			'domanda_2'    => $t( 'domanda_2', 300 ),
			'delicato'     => ! empty( $p['delicato'] ),
			'pubblica_sito' => ! empty( $p['pubblica_sito'] ),
		);
		// La spunta c'è solo se l'app la offre: senza, il campo non parte e nell'app vale la regola generale.
		if ( ! empty( $p['ha_mostra_in_app'] ) ) {
			$corpo['mostra_in_app'] = ! empty( $p['mostra_in_app'] );
		}
		$r = itbo_chiama( 'POST', 'offerte/nuova/', $corpo );
		if ( $r['errore'] ) {
			set_transient( 'itbo_bozza_' . get_current_user_id(), $corpo, 600 ); // il modulo torna compilato
			itbo_avviso( $r['errore'], 'error' );
			wp_safe_redirect( add_query_arg( array( 'page' => 'itbo-offerta-nuova' ), admin_url( 'admin.php' ) ) );
			exit;
		}
		$d     = $r['dati'];
		$testo = 'Offerta creata. Link della survey su talent: ' . $d['survey'] . '.';
		if ( 'pubblicata' === $d['sito'] ) {
			$testo .= ' È anche su influencee.it: ' . $d['pagina_sito'] . '.';
		} elseif ( $d['sito'] ) {
			$testo .= ' ' . $d['sito'];
		} else {
			$testo .= ' È riservata: nessuna pagina pubblica.';
		}
		itbo_avviso( $testo . ' Adesso prepara la DEM.', $d['sito'] && 'pubblicata' !== $d['sito'] ? 'warning' : 'success' );
		wp_safe_redirect( add_query_arg( array( 'page' => 'itbo-dem', 'offerta' => rawurlencode( (string) $d['offerta'] ) ), admin_url( 'admin.php' ) ) );
		exit;
	}
);

function itbo_pagina_offerta_nuova() {
	if ( ! current_user_can( ITBO_CAP ) ) {
		wp_die( 'Permesso negato.', 403 );
	}
	echo '<div class="wrap itbo"><h1>Nuova offerta</h1>';
	itbo_avvisi();
	$r = itbo_chiama( 'GET', 'offerte/nuova/' );
	if ( $r['errore'] ) {
		echo '<div class="notice notice-error"><p>' . esc_html( 404 === (int) ( $r['codice'] ?? 0 ) ? 'Nell’app è spento: va acceso lo switch talent.crea_offerte (admin › Waffle › Switches).' : $r['errore'] ) . '</p></div></div>';
		return;
	}
	$b = get_transient( 'itbo_bozza_' . get_current_user_id() );
	delete_transient( 'itbo_bozza_' . get_current_user_id() );
	$b = is_array( $b ) ? $b : array();
	$v = function ( $k, $def = '' ) use ( $b ) {
		return isset( $b[ $k ] ) ? $b[ $k ] : $def;
	};
	echo '<p class="description">Scrivi il brief: l’offerta si apre subito con la sua survey su talent. Poi prepari la DEM ai creator e la mandi tu.</p>';
	echo '<form method="post" action="' . esc_url( admin_url( 'admin-post.php' ) ) . '" class="itbo-nuova">' . wp_nonce_field( 'itbo_offerta_nuova', '_wpnonce', true, false ); // phpcs:ignore WordPress.Security.EscapeOutput
	echo '<input type="hidden" name="action" value="itbo_offerta_nuova"><table class="form-table" role="presentation"><tbody>';
	$riga = function ( $label, $campo, $nota = '' ) {
		echo '<tr><th scope="row">' . esc_html( $label ) . '</th><td>' . $campo . ( $nota ? '<p class="description">' . esc_html( $nota ) . '</p>' : '' ) . '</td></tr>'; // phpcs:ignore WordPress.Security.EscapeOutput
	};
	$riga( 'Titolo *', '<input type="text" name="titolo" class="regular-text" maxlength="200" required value="' . esc_attr( $v( 'titolo' ) ) . '" placeholder="es. Food creator a Bari per una gelateria">' );
	$riga( 'Brief *', '<textarea name="brief" rows="7" class="large-text" required>' . esc_textarea( $v( 'brief' ) ) . '</textarea>', 'Cosa deve fare il creator: contenuti, tono, cosa mostrare. Lo leggono i creator nella survey.' );
	$cat = '<select name="categoria" required><option value="">Scegli…</option>';
	foreach ( (array) ( $r['dati']['categorie'] ?? array() ) as $c ) {
		$cat .= '<option value="' . esc_attr( (string) $c[0] ) . '"' . selected( $v( 'categoria' ), (string) $c[0], false ) . '>' . esc_html( (string) $c[1] ) . '</option>';
	}
	$riga( 'Categoria dei creator *', $cat . '</select>' );
	$riga( 'Città', '<input type="text" name="citta" maxlength="100" value="' . esc_attr( $v( 'citta' ) ) . '" placeholder="vuoto = tutta Italia">' );
	$riga( 'Candidature entro *', '<input type="date" name="apply_by" required value="' . esc_attr( $v( 'apply_by' ) ) . '">' );
	$m    = $v( 'modalita', 'preventivo' );
	$mods = '';
	foreach ( array( 'preventivo' => 'Preventivo del creator', 'fisso' => 'Compenso fisso', 'merce' => 'Cambio merce' ) as $k => $l ) {
		$mods .= '<label style="margin-right:14px"><input type="radio" name="modalita" value="' . esc_attr( $k ) . '"' . checked( $m, $k, false ) . '> ' . esc_html( $l ) . '</label>';
	}
	$riga( 'Come si paga *', $mods . '<p><label>Compenso fisso (€ + IVA) <input type="text" name="compenso" size="8" value="' . esc_attr( $v( 'compenso' ) ) . '"></label> <label>Valore della merce (€) <input type="text" name="valore_merce" size="8" value="' . esc_attr( $v( 'valore_merce' ) ) . '"></label></p>' );
	$riga( 'Quando escono i contenuti', '<input type="text" name="periodo" class="regular-text" maxlength="200" value="' . esc_attr( $v( 'periodo' ) ) . '" placeholder="es. a metà gennaio">' );
	$pl = '';
	foreach ( array( 'instagram' => 'Instagram', 'tiktok' => 'TikTok', 'youtube' => 'YouTube' ) as $k => $l ) {
		$pl .= '<label style="margin-right:14px"><input type="checkbox" name="piattaforme[]" value="' . esc_attr( $k ) . '"' . checked( in_array( $k, (array) $v( 'piattaforme', array( 'instagram' ) ), true ), true, false ) . '> ' . esc_html( $l ) . '</label>';
	}
	$riga( 'Piattaforme', $pl );
	$riga( 'Domande del brand', '<input type="text" name="domanda_1" class="large-text" maxlength="300" value="' . esc_attr( $v( 'domanda_1' ) ) . '" placeholder="facoltativa: es. Come racconteresti il prodotto?"><br><input type="text" name="domanda_2" class="large-text" maxlength="300" value="' . esc_attr( $v( 'domanda_2' ) ) . '" placeholder="facoltativa">', 'Compaiono nella survey come domande obbligatorie.' );
	$riga( 'Cliente', '<input type="text" name="cliente" class="regular-text" maxlength="200" value="' . esc_attr( $v( 'cliente' ) ) . '">', 'Riservato: non lo vedono i creator né i centri media.' );
	$riga( 'Età minima', '<input type="number" name="eta_minima" min="18" max="99" value="' . esc_attr( (string) $v( 'eta_minima', 18 ) ) . '">' );
	$riga( 'Settore delicato', '<label><input type="checkbox" name="delicato" value="1"' . checked( (bool) $v( 'delicato' ), true, false ) . '> Salute, integratori, alcol, finanza: i creator accettano approvazione dei contenuti e #adv</label>' );
	$riga( 'Pubblica anche su influencee.it', '<label><input type="checkbox" name="pubblica_sito" value="1"' . checked( (bool) $v( 'pubblica_sito' ), true, false ) . '> Sì, con la sua pagina su Google (il bottone «Candidati» porta alla survey su talent)</label>', 'Senza spunta l’offerta è riservata: survey su talent e DEM, nessuna pagina pubblica.' );
	if ( ! empty( $r['dati']['mostra_in_app'] ) ) {
		$riga( 'Mostra ai creator nell’app', '<input type="hidden" name="ha_mostra_in_app" value="1"><label><input type="checkbox" name="mostra_in_app" value="1"' . checked( (bool) $v( 'mostra_in_app', true ), true, false ) . '> Sì, la vedono tutti i creator iscritti ad app.influencee.it, in «Offerte di Influencee»</label>', 'Togli la spunta se l’offerta è solo per i creator a cui mandi tu il link o la DEM. Il cliente non si vede in nessun caso.' );
	}
	echo '</tbody></table><p><button class="button button-primary button-hero">Crea l’offerta e prepara la DEM</button></p></form></div>';
}
