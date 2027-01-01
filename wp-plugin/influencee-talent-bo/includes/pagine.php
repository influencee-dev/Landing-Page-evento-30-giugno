<?php
/**
 * Pagine del back office nell'amministrazione di WordPress: «Candidature» (le offerte) e, con ?offerta=<id>, le
 * candidature di un'offerta. Niente email né telefoni: per scrivere al creator c'è «Apri nell'app». Dalla 1.2, con
 * ?scheda=<candidatura> la survey completa, e su ogni creator la data dei numeri letti con «Aggiorna i dati».
 */

defined( 'ABSPATH' ) || exit;

add_action(
	'admin_menu',
	function () {
		add_menu_page( 'Candidature', 'Candidature', ITBO_CAP, 'itbo-candidature', 'itbo_pagina', 'dashicons-groups', 3 );
	}
);

add_action(
	'admin_enqueue_scripts',
	function ( $hook ) {
		if ( in_array( $hook, array( 'toplevel_page_itbo-candidature', 'candidature_page_itbo-roster', 'candidature_page_itbo-dem', 'candidature_page_itbo-offerta-nuova', 'candidature_page_itbo-richieste' ), true ) ) {
			wp_enqueue_style( 'itbo', ITBO_URL . 'assets/back-office.css', array(), ITBO_VERSION );
		}
	}
);

function itbo_avvisi() {
	$a = get_transient( 'itbo_avviso_' . get_current_user_id() );
	if ( $a ) {
		delete_transient( 'itbo_avviso_' . get_current_user_id() );
		printf( '<div class="notice notice-%s is-dismissible"><p>%s</p></div>', esc_attr( $a['tipo'] ), esc_html( $a['testo'] ) );
	}
}

function itbo_bottone( $offerta, $azione, $testo, $creator = '', $classe = 'button' ) {
	$h  = '<form method="post" action="' . esc_url( admin_url( 'admin-post.php' ) ) . '" class="itbo-inline">';
	$h .= wp_nonce_field( 'itbo_azione', '_wpnonce', true, false );
	$h .= '<input type="hidden" name="action" value="itbo_azione"><input type="hidden" name="offerta" value="' . esc_attr( $offerta ) . '">';
	$h .= '<input type="hidden" name="azione" value="' . esc_attr( $azione ) . '"><input type="hidden" name="creator" value="' . esc_attr( $creator ) . '">';
	$h .= '<button type="submit" class="' . esc_attr( $classe ) . '">' . esc_html( $testo ) . '</button></form>';
	return $h;
}

function itbo_euro( $v ) {
	return null === $v ? '—' : esc_html( number_format_i18n( (float) $v, 0 ) . ' €' );
}

/** «Dati letti il …» (numeri veri, non dichiarati) e il bottone per rileggerli (dalla 1.2). */
function itbo_letti( $offerta, $creator, $letti ) {
	$quando = $letti ? 'Numeri letti il ' . date_i18n( 'j M Y', strtotime( $letti ) ) : 'Numeri mai letti (solo dichiarati)';
	return '<span class="description">' . esc_html( $quando ) . '</span> ' . itbo_bottone( $offerta, 'aggiorna', 'Aggiorna i dati', $creator, 'button button-small' );
}

/** Le etichette della survey, nell'ordine del modulo. */
function itbo_etichette() {
	return array(
		'nome' => 'Nome', 'nome_arte' => 'Nome d’arte', 'citta' => 'Città', 'canali' => 'Canali', 'ig' => 'Instagram', 'ig_follower' => 'Follower Instagram (dichiarati)',
		'tt' => 'TikTok', 'tt_follower' => 'Follower TikTok (dichiarati)', 'yt' => 'YouTube', 'yt_iscritti' => 'Iscritti YouTube (dichiarati)',
		'views_medie' => 'Views medie di un reel', 'er' => 'Engagement rate (%)', 'categoria' => 'Categoria', 'categoria2' => 'Seconda categoria',
		'pubblico_italia' => 'Pubblico in Italia', 'pubblico_eta' => 'Età del pubblico', 'pubblico_genere' => 'Genere del pubblico',
		'contenuti' => 'Contenuti migliori', 'insight' => 'Screenshot degli insight', 'prezzo_reel' => 'Prezzo reel (€)', 'prezzo_stories' => 'Prezzo 3 stories (€)',
		'prezzo_post' => 'Prezzo post (€)', 'prezzo_ugc' => 'Prezzo UGC (€)', 'prezzo_diritti' => 'Diritti ads al mese (€)', 'cambio_merce' => 'Cambio merce',
		'fatturazione' => 'Fatturazione', 'modalita' => 'Modalità dell’offerta', 'accetta' => 'Accetta le condizioni', 'controproposta' => 'Controproposta (€)',
		'periodo_ok' => 'Disponibile nel periodo', 'settore' => 'Ha lavorato nel settore', 'settore_quali' => 'Con quali brand', 'esclusive' => 'Esclusive in corso',
		'esclusive_quali' => 'Quali esclusive', 'approvazione' => 'Accetta approvazione e #adv', 'risposta_1' => 'Risposta alla domanda 1', 'risposta_2' => 'Risposta alla domanda 2',
	);
}

function itbo_valore( $v ) {
	if ( is_bool( $v ) ) {
		return $v ? 'Sì' : 'No';
	}
	if ( is_array( $v ) ) {
		return implode( ', ', array_map( 'strval', $v ) );
	}
	return (string) $v;
}

/** La survey completa di una candidatura (dalla 1.2): tutto tranne recapiti, data di nascita e consensi. */
function itbo_scheda( $offerta, $candidatura ) {
	$torna = add_query_arg( array( 'page' => 'itbo-candidature', 'offerta' => rawurlencode( $offerta ) ), admin_url( 'admin.php' ) );
	echo '<p><a href="' . esc_url( $torna ) . '">← Le candidature dell’offerta</a></p>';
	$r = itbo_chiama( 'GET', 'candidature/' . $candidatura . '/scheda/' );
	if ( $r['errore'] ) {
		echo '<div class="notice notice-error"><p>' . esc_html( $r['errore'] ) . '</p></div>';
		return;
	}
	$d = $r['dati'];
	$m = (array) $d['modulo'];
	printf( '<h1>%s</h1>', esc_html( trim( (string) ( $m['nome'] ?? '' ) . ( ! empty( $m['nome_arte'] ) ? ' · ' . $m['nome_arte'] : '' ) ) ) );
	echo '<p>' . itbo_letti( $offerta, (string) $d['creator_id'], (string) $d['letti_il'] ) . '</p>'; // phpcs:ignore WordPress.Security.EscapeOutput
	echo '<table class="widefat striped itbo-survey"><tbody>';
	foreach ( itbo_etichette() as $k => $l ) {
		if ( ! isset( $m[ $k ] ) || '' === $m[ $k ] || null === $m[ $k ] || array() === $m[ $k ] ) {
			continue;
		}
		$v = itbo_valore( $m[ $k ] );
		if ( in_array( $k, array( 'insight', 'yt' ), true ) || 'contenuti' === $k ) {
			$link = array_map( 'trim', explode( ',', $v ) );
			$v    = implode( '<br>', array_map( function ( $u ) {
				return '<a href="' . esc_url( $u ) . '" target="_blank" rel="noopener">' . esc_html( $u ) . '</a>';
			}, $link ) );
		} else {
			$v = esc_html( $v );
		}
		printf( '<tr><th scope="row">%s</th><td>%s</td></tr>', esc_html( $l ), $v ); // phpcs:ignore WordPress.Security.EscapeOutput
	}
	echo '</tbody></table>';
	if ( $d['ricevuta_il'] ) {
		echo '<p class="description">Arrivata il ' . esc_html( date_i18n( 'j M Y, H:i', strtotime( (string) $d['ricevuta_il'] ) ) ) . '. Email e telefono non si vedono qui: per scrivere al creator usa l’app.</p>';
	}
}

function itbo_pagina() {
	if ( ! current_user_can( ITBO_CAP ) ) {
		wp_die( 'Permesso negato.', 403 );
	}
	echo '<div class="wrap itbo">';
	itbo_avvisi();
	$offerta = itbo_uuid( isset( $_GET['offerta'] ) ? wp_unslash( $_GET['offerta'] ) : '' ); // phpcs:ignore WordPress.Security.NonceVerification
	$scheda  = itbo_uuid( isset( $_GET['scheda'] ) ? wp_unslash( $_GET['scheda'] ) : '' ); // phpcs:ignore WordPress.Security.NonceVerification
	if ( $offerta && $scheda ) {
		itbo_scheda( $offerta, $scheda );
	} elseif ( $offerta ) {
		itbo_candidature( $offerta );
	} else {
		itbo_offerte();
	}
	echo '</div>';
}

function itbo_offerte() {
	echo '<h1>Candidature</h1><p class="description">Le offerte di influencee.it con le candidature arrivate. I dati stanno nell’app: qui si leggono e si decidono.</p>';
	$r = itbo_chiama( 'GET', 'offerte/' );
	if ( $r['errore'] ) {
		echo '<div class="notice notice-error"><p>' . esc_html( $r['errore'] ) . '</p></div>';
		return;
	}
	$offerte = isset( $r['dati']['offerte'] ) ? (array) $r['dati']['offerte'] : array();
	if ( ! $offerte ) {
		echo '<p>Nessuna offerta.</p>';
		return;
	}
	echo '<table class="widefat striped itbo-tabella"><thead><tr><th>Offerta</th><th>Dove</th><th>Scadenza</th><th class="num">Nuove</th><th class="num">Scelte</th><th class="num">Totali</th></tr></thead><tbody>';
	foreach ( $offerte as $o ) {
		$link = add_query_arg( array( 'page' => 'itbo-candidature', 'offerta' => rawurlencode( (string) $o['id'] ) ), admin_url( 'admin.php' ) );
		printf(
			'<tr><td><a href="%s"><strong>%s</strong></a>%s</td><td>%s</td><td>%s</td><td class="num">%d</td><td class="num">%d</td><td class="num">%d</td></tr>',
			esc_url( $link ),
			esc_html( (string) $o['titolo'] ),
			! empty( $o['chiusa'] ) ? ' <span class="itbo-chip">chiusa</span>' : '',
			esc_html( trim( ( $o['citta'] ? $o['citta'] : 'Tutta Italia' ) . ' · ' . $o['categoria_testo'], ' ·' ) ),
			esc_html( $o['scadenza'] ? date_i18n( 'j M Y', strtotime( $o['scadenza'] ) ) : '—' ),
			(int) $o['nuove'],
			(int) $o['scelte'],
			(int) $o['totali']
		);
	}
	echo '</tbody></table>';
}

function itbo_candidature( $offerta ) {
	$stato  = isset( $_GET['stato'] ) ? sanitize_key( wp_unslash( $_GET['stato'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification
	$ordina = isset( $_GET['ordina'] ) ? sanitize_text_field( wp_unslash( $_GET['ordina'] ) ) : '-punteggio'; // phpcs:ignore WordPress.Security.NonceVerification
	$r      = itbo_chiama( 'GET', 'offerte/' . $offerta . '/candidature/', null, 'application/json', array( 'stato' => $stato, 'ordina' => $ordina ) );
	echo '<p><a href="' . esc_url( admin_url( 'admin.php?page=itbo-candidature' ) ) . '">← Tutte le offerte</a></p>';
	if ( $r['errore'] ) {
		echo '<div class="notice notice-error"><p>' . esc_html( $r['errore'] ) . '</p></div>';
		return;
	}
	$d = $r['dati'];
	printf( '<h1>%s%s</h1>', esc_html( (string) $d['offerta']['titolo'] ), ! empty( $d['offerta']['chiusa'] ) ? ' <span class="itbo-chip">chiusa</span>' : '' );
	$base = add_query_arg( array( 'page' => 'itbo-candidature', 'offerta' => rawurlencode( $offerta ) ), admin_url( 'admin.php' ) );
	echo '<p class="itbo-filtri">';
	foreach ( array( '' => 'Tutte', 'nuova' => 'Nuove', 'scelta' => 'Scelte', 'riserva' => 'Riserva', 'scartata' => 'Scartate' ) as $k => $l ) {
		printf( '<a href="%s" class="%s">%s</a> ', esc_url( add_query_arg( array( 'stato' => $k, 'ordina' => $ordina ), $base ) ), $k === $stato ? 'current' : '', esc_html( $l ) );
	}
	echo ' · Ordina: ';
	foreach ( array( '-punteggio' => 'Punteggio', '-follower' => 'Follower', '-ricevuta' => 'Più recenti' ) as $k => $l ) {
		printf( '<a href="%s" class="%s">%s</a> ', esc_url( add_query_arg( array( 'stato' => $stato, 'ordina' => $k ), $base ) ), $k === $ordina ? 'current' : '', esc_html( $l ) );
	}
	echo '</p><p class="description">Il punteggio ordina soltanto: chi scegliere lo decidi tu. Passa sul numero per vedere il perché.</p>';

	echo '<form method="post" action="' . esc_url( admin_url( 'admin-post.php' ) ) . '">';
	wp_nonce_field( 'itbo_azione' );
	echo '<input type="hidden" name="action" value="itbo_azione"><input type="hidden" name="offerta" value="' . esc_attr( $offerta ) . '">';
	echo '<div class="itbo-azioni"><button name="azione" value="scelta" class="button button-primary">Scelta</button> <button name="azione" value="riserva" class="button">Riserva</button> <button name="azione" value="scartata" class="button">Scartata</button>';
	echo ' <span class="itbo-sep"></span> <button name="azione" value="finale" class="button">Conferma in finale</button> <label><input type="checkbox" name="avvisa" value="1"> avvisa per email («Sei in finale»)</label></div>';
	$doc = isset( $d['documento'] ) ? (array) $d['documento'] : array();
	if ( ! empty( $doc['attivo'] ) ) {
		echo '<details class="itbo-doc"><summary>Documento per il cliente (HTML e PDF) con i creator selezionati</summary><p>';
		echo '<label>Titolo <input type="text" name="titolo" maxlength="160" placeholder="Il cliente o la campagna"></label> ';
		echo '<label>Settore <select name="settore">';
		foreach ( (array) $doc['settori'] as $settore ) {
			printf( '<option value="%1$s"%2$s>%1$s</option>', esc_attr( (string) $settore ), selected( $settore, $doc['settore_proposto'] ?? '', false ) );
		}
		echo '</select></label> <label><input type="checkbox" name="con_stories" value="1" checked> con 3 stories</label> ';
		echo '<button name="azione" value="documento" class="button button-secondary">Crea il documento</button></p>';
		echo '<p class="description">Da 2 a 20 creator. Il cliente vede il totale, mai i prezzi dei singoli creator. Se mancano prezzi o numeri, va approvato nell’app.</p></details>';
	}
	echo '<table class="widefat striped itbo-tabella"><thead><tr><td class="check-column"><span class="screen-reader-text">Seleziona</span></td><th>Creator</th><th>Canali</th><th class="num">Reel</th><th class="num">Stories</th><th>Risposta</th><th>Storico</th><th>Stato</th><th class="num">Punti</th><th>Talent</th></tr></thead><tbody>';
	$righe = isset( $d['righe'] ) ? (array) $d['righe'] : array();
	foreach ( $righe as $c ) {
		$canali = array();
		foreach ( (array) $c['canali'] as $k ) {
			$canali[] = esc_html( strtoupper( substr( (string) $k['piattaforma'], 0, 2 ) ) . ' ' . ( null === $k['follower'] ? '—' : number_format_i18n( (int) $k['follower'] ) ) ) . ( 'declared' === $k['livello'] ? ' <span class="itbo-dich" title="Dichiarati dal creator">dich.</span>' : '' );
		}
		$perche = array();
		foreach ( (array) $c['perche'] as $p ) {
			$perche[] = $p[0] . ': ' . $p[1];
		}
		$t     = (array) $c['talent'];
		$stato_t = ! empty( $t['approvato'] ) ? ( ! empty( $t['validato'] ) ? '★ validato' : 'su talent' ) : ( ! empty( $t['consenso_talent'] ) ? 'si può approvare' : 'senza consenso' );
		printf(
			'<tr><th class="check-column"><input type="checkbox" name="ids[]" value="%s" aria-label="Seleziona %s"></th><td><strong>%s</strong>%s<br><span class="description">%s</span><br><a href="%s">Survey completa</a> · <a href="%s" target="_blank" rel="noopener">Apri nell’app</a></td><td>%s</td><td class="num">%s</td><td class="num">%s</td><td>%s</td><td>%s</td><td>%s%s</td><td class="num"><span title="%s">%d</span></td><td>%s</td></tr>',
			esc_attr( (string) $c['id'] ),
			esc_attr( (string) $c['nome'] ),
			esc_html( (string) $c['nome'] ),
			! empty( $t['validato'] ) ? ' <span class="itbo-stella" title="Validato">★</span>' : '',
			esc_html( trim( $c['categoria_testo'] . ' · ' . $c['citta'], ' ·' ) ),
			esc_url( add_query_arg( array( 'page' => 'itbo-candidature', 'offerta' => rawurlencode( $offerta ), 'scheda' => rawurlencode( (string) $c['id'] ) ), admin_url( 'admin.php' ) ) ),
			esc_url( (string) $c['apri_nell_app'] ),
			implode( '<br>', $canali ),
			itbo_euro( $c['reel'] ),
			itbo_euro( $c['stories'] ),
			esc_html( (string) $c['risposta_testo'] ) . ( null !== $c['controproposta'] ? ' ' . itbo_euro( $c['controproposta'] ) : '' ),
			esc_html( (string) $c['storico_testo'] ),
			esc_html( (string) $c['stato_testo'] ),
			! empty( $c['in_finale'] ) ? ' <span class="itbo-chip">in finale</span>' : '',
			esc_attr( implode( ' · ', $perche ) ),
			(int) $c['punteggio'],
			esc_html( $stato_t ) . '<br><a href="#itbo-' . esc_attr( (string) $c['creator_id'] ) . '">azioni</a>'
		);
	}
	if ( ! $righe ) {
		echo '<tr><td colspan="10">Nessuna candidatura con questo filtro.</td></tr>';
	}
	echo '</tbody></table></form>';
	if ( ! empty( $d['offerta']['chiusa'] ) ) {
		echo '<p>' . itbo_bottone( $offerta, 'avvisa_non_scelti', 'Avvisa chi non è stato scelto' ) . ' <span class="description">Una mail gentile «non selezionato questa volta», una volta sola, a chi non è scelto.</span></p>'; // phpcs:ignore WordPress.Security.EscapeOutput
	}

	echo '<h2>Talent e influencee.it</h2><div class="itbo-schede">';
	foreach ( $righe as $c ) {
		$t  = (array) $c['talent'];
		$id = (string) $c['creator_id'];
		echo '<div class="itbo-scheda" id="itbo-' . esc_attr( $id ) . '"><strong>' . esc_html( (string) $c['nome'] ) . '</strong><div class="itbo-riga">';
		echo itbo_letti( $offerta, $id, (string) ( $c['letti_il'] ?? '' ) ); // phpcs:ignore WordPress.Security.EscapeOutput
		echo '</div><div class="itbo-riga">';
		if ( empty( $t['approvato'] ) ) {
			// dalla 1.2: nel roster solo con i numeri appena letti (l'app rifiuta e spiega se sono vecchi)
			echo ! empty( $t['consenso_talent'] ) ? itbo_bottone( $offerta, 'approva', 'Porta su talent', $id, 'button button-primary' ) : '<span class="description">Non ha dato il consenso per talent.</span>'; // phpcs:ignore
		} else {
			echo itbo_bottone( $offerta, empty( $t['validato'] ) ? 'stella' : 'togli_stella', empty( $t['validato'] ) ? '★ Validato (ci ho parlato)' : 'Togli la stella', $id ); // phpcs:ignore
			echo itbo_bottone( $offerta, 'togli', 'Togli da talent', $id, 'button-link' ); // phpcs:ignore
			echo '<form method="post" enctype="multipart/form-data" action="' . esc_url( admin_url( 'admin-post.php' ) ) . '" class="itbo-inline">' . wp_nonce_field( 'itbo_azione', '_wpnonce', true, false ); // phpcs:ignore
			echo '<input type="hidden" name="action" value="itbo_azione"><input type="hidden" name="offerta" value="' . esc_attr( $offerta ) . '"><input type="hidden" name="azione" value="media_kit"><input type="hidden" name="creator" value="' . esc_attr( $id ) . '">';
			echo '<label>Media kit a mano (PDF): <input type="file" name="pdf" accept="application/pdf"></label> <button class="button">Carica</button>';
			if ( ! empty( $t['media_kit'] ) ) {
				echo ' <button class="button-link" name="togli" value="1">togli</button>';
			}
			echo '</form>';
			if ( ! empty( $t['consenso_sito'] ) ) {
				echo empty( $t['sul_sito'] ) ? itbo_bottone( $offerta, 'porta', 'Porta su influencee.it (in bozza)', $id ) : itbo_bottone( $offerta, 'togli_sito', 'Togli da influencee.it', $id, 'button-link' ); // phpcs:ignore
			} else {
				echo '<span class="description">Niente consenso per influencee.it.</span>';
			}
		}
		echo '</div></div>';
	}
	echo '</div>';
}
