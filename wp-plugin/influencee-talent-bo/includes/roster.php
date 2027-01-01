<?php
/**
 * «Aggiungi dal roster» (dalla 1.3, piano 2026-12-02-roster-da-talent dell'app): i creator con un contratto con
 * Influencee si mettono su talent da qui, senza candidatura e senza consenso online. Si cerca il creator
 * nell'archivio dell'app per nome o @; se non c'è, lo si crea dal suo profilo (piattaforma, @, nome, follower).
 * Categoria, contratto e la conferma sono obbligatori: l'app registra il consenso «talent» con il contratto e chi
 * l'ha inserito. Serve lo switch talent.roster_contratto acceso nell'app.
 */

defined( 'ABSPATH' ) || exit;

add_action(
	'admin_menu',
	function () {
		add_submenu_page( 'itbo-candidature', 'Aggiungi dal roster', 'Aggiungi dal roster', ITBO_CAP, 'itbo-roster', 'itbo_pagina_roster' );
	},
	20
);

function itbo_roster_torna( $cerca = '' ) {
	wp_safe_redirect( add_query_arg( array( 'page' => 'itbo-roster', 'cerca' => rawurlencode( $cerca ) ), admin_url( 'admin.php' ) ) );
	exit;
}

add_action(
	'admin_post_itbo_roster',
	function () {
		if ( ! current_user_can( ITBO_CAP ) || ! check_admin_referer( 'itbo_roster' ) ) {
			wp_die( 'Permesso negato.', 403 );
		}
		$p     = wp_unslash( $_POST );
		$campo = function ( $k, $max = 200 ) use ( $p ) {
			return isset( $p[ $k ] ) ? mb_substr( sanitize_text_field( (string) $p[ $k ] ), 0, $max ) : '';
		};
		$corpo = array( 'categoria' => $campo( 'categoria', 20 ), 'citta' => $campo( 'citta', 100 ), 'contratto' => $campo( 'contratto', 120 ), 'confermo' => ! empty( $p['confermo'] ) );
		$cerca = $campo( 'cerca', 80 );
		if ( 'tanti' === $campo( 'azione', 10 ) ) {
			// 1.6: più creator in una volta, una riga per creator: Nome; @profilo; categoria; città; piattaforma
			$fatti = 0;
			$errori = array();
			foreach ( preg_split( '/\r\n|\r|\n/', (string) ( $p['righe'] ?? '' ) ) as $n => $riga ) {
				$x = array_map( 'trim', explode( ';', sanitize_text_field( $riga ) ) );
				if ( count( $x ) < 3 || '' === $x[0] ) {
					continue;
				}
				$r = itbo_chiama( 'POST', 'roster/nuovo/', array( 'categoria' => sanitize_key( $x[2] ), 'citta' => $x[3] ?? '', 'contratto' => $corpo['contratto'], 'confermo' => $corpo['confermo'], 'piattaforma' => sanitize_key( $x[4] ?? 'instagram' ) ? sanitize_key( $x[4] ?? 'instagram' ) : 'instagram', 'handle' => $x[1], 'nome' => $x[0], 'follower' => '' ) );
				if ( $r['errore'] ) {
					$errori[] = $x[0] . ': ' . $r['errore'];
				} else {
					++$fatti;
				}
			}
			itbo_avviso( sprintf( 'Messi su talent: %d.', $fatti ) . ( $errori ? ' Non riusciti: ' . implode( ' · ', $errori ) : ' I numeri si leggono da soli in pochi minuti; entro 15 minuti compaiono nel roster.' ), $errori ? 'warning' : 'success' );
			itbo_roster_torna( $cerca );
		}
		if ( 'nuovo' === $campo( 'azione', 10 ) ) {
			$r = itbo_chiama( 'POST', 'roster/nuovo/', $corpo + array( 'piattaforma' => $campo( 'piattaforma', 12 ), 'handle' => $campo( 'handle', 60 ), 'nome' => $campo( 'nome', 250 ), 'follower' => $campo( 'follower', 20 ) ) );
			itbo_esito( $r, ! empty( $r['dati']['creato'] ) ? 'Creator aggiunto all’archivio e messo su talent: compare nel roster entro 15 minuti.' : 'Era già nell’archivio: messo su talent, compare nel roster entro 15 minuti.' );
		} else {
			$creator = itbo_uuid( $campo( 'creator', 40 ) );
			$r       = $creator ? itbo_chiama( 'POST', 'roster/' . $creator . '/aggiungi/', $corpo ) : array( 'errore' => 'Creator mancante.', 'dati' => array() );
			itbo_esito( $r, 'Messo su talent: compare nel roster entro 15 minuti.' );
		}
		itbo_roster_torna( $cerca );
	}
);

function itbo_roster_campi( $categorie, $nuovo = false ) {
	$h = '';
	if ( ! $categorie && $nuovo ) { // modulo «più creator»: la categoria è nelle righe
		return '<label>Contratto <input type="text" name="contratto" maxlength="120" required placeholder="es. Roster Influencee 2026"></label> <label class="itbo-conferma"><input type="checkbox" name="confermo" value="1" required> Hanno tutti un contratto con noi che ci permette di presentarli ai clienti</label> ';
	}
	$h = '<label>Categoria <select name="categoria" required><option value="">Scegli…</option>';
	foreach ( (array) $categorie as $c ) {
		$h .= '<option value="' . esc_attr( (string) $c[0] ) . '">' . esc_html( (string) $c[1] ) . '</option>';
	}
	$h .= '</select></label> <label>' . ( $nuovo ? 'Città' : 'Città (se manca)' ) . ' <input type="text" name="citta" maxlength="100"></label> ';
	$h .= '<label>Contratto <input type="text" name="contratto" maxlength="120" required placeholder="es. Esclusiva 2026"></label> ';
	$h .= '<label class="itbo-conferma"><input type="checkbox" name="confermo" value="1" required> Ha un contratto con noi che ci permette di presentarlo ai clienti</label> ';
	return $h;
}

function itbo_pagina_roster() {
	if ( ! current_user_can( ITBO_CAP ) ) {
		wp_die( 'Permesso negato.', 403 );
	}
	$cerca = isset( $_GET['cerca'] ) ? sanitize_text_field( wp_unslash( (string) $_GET['cerca'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification
	echo '<div class="wrap itbo"><h1>Aggiungi dal roster</h1>';
	itbo_avvisi();
	echo '<p class="description">Per i creator che hanno un contratto con Influencee: vanno su talent senza candidatura e senza accettare nulla online. Il contratto resta scritto con il consenso, insieme a chi l’ha inserito.</p>';
	$r = itbo_chiama( 'GET', 'roster/cerca/', null, 'application/json', array( 'q' => strlen( $cerca ) >= 2 ? $cerca : '__' ) );
	if ( $r['errore'] ) {
		echo '<div class="notice notice-error"><p>' . esc_html( 404 === (int) ( $r['codice'] ?? 0 ) ? 'Nell’app è spento: va acceso lo switch talent.roster_contratto (admin › Waffle › Switches).' : $r['errore'] ) . '</p></div></div>';
		return;
	}
	$cat = (array) ( $r['dati']['categorie'] ?? array() );
	echo '<form method="get" class="itbo-cerca"><input type="hidden" name="page" value="itbo-roster"><label>Nome o @ del creator <input type="search" name="cerca" value="' . esc_attr( $cerca ) . '" minlength="2"></label> <button class="button">Cerca nell’archivio</button></form>';
	if ( strlen( $cerca ) >= 2 ) {
		$trovati = (array) ( $r['dati']['trovati'] ?? array() );
		if ( ! $trovati ) {
			echo '<p>Nessun creator con questo nome o @ nell’archivio: aggiungilo qui sotto dal suo profilo.</p>';
		}
		echo '<div class="itbo-schede">';
		foreach ( $trovati as $t ) {
			echo '<div class="itbo-scheda"><strong>' . esc_html( (string) $t['nome'] ) . '</strong>' . ( $t['handle'] ? ' <span class="description">@' . esc_html( (string) $t['handle'] ) . '</span>' : '' );
			echo ' <span class="description">· ' . esc_html( null === $t['follower'] ? 'follower non letti' : number_format_i18n( (int) $t['follower'] ) . ' follower' ) . '</span>';
			if ( ! empty( $t['su_talent'] ) ) {
				echo ' <span class="itbo-chip">già su talent</span></div>';
				continue;
			}
			echo '<form method="post" action="' . esc_url( admin_url( 'admin-post.php' ) ) . '" class="itbo-riga">' . wp_nonce_field( 'itbo_roster', '_wpnonce', true, false ); // phpcs:ignore WordPress.Security.EscapeOutput
			echo '<input type="hidden" name="action" value="itbo_roster"><input type="hidden" name="azione" value="aggiungi"><input type="hidden" name="cerca" value="' . esc_attr( $cerca ) . '"><input type="hidden" name="creator" value="' . esc_attr( (string) $t['creator_id'] ) . '">';
			echo itbo_roster_campi( $cat ) . '<button class="button button-primary">Metti su talent</button></form></div>'; // phpcs:ignore WordPress.Security.EscapeOutput
		}
		echo '</div>';
	}
	echo '<h2>Non è nell’archivio? Aggiungilo dal suo profilo</h2>';
	echo '<form method="post" action="' . esc_url( admin_url( 'admin-post.php' ) ) . '" class="itbo-riga">' . wp_nonce_field( 'itbo_roster', '_wpnonce', true, false ); // phpcs:ignore WordPress.Security.EscapeOutput
	echo '<input type="hidden" name="action" value="itbo_roster"><input type="hidden" name="azione" value="nuovo"><input type="hidden" name="cerca" value="' . esc_attr( $cerca ) . '">';
	echo '<label>Piattaforma <select name="piattaforma"><option value="instagram">Instagram</option><option value="tiktok">TikTok</option></select></label> ';
	echo '<label>@ del profilo <input type="text" name="handle" maxlength="60" required></label> <label>Nome <input type="text" name="nome" maxlength="250" required></label> ';
	echo '<label>Follower <input type="text" name="follower" maxlength="20" required placeholder="es. 12,3K"></label> ';
	echo itbo_roster_campi( $cat, true ) . '<button class="button button-primary">Aggiungi e metti su talent</button></form>'; // phpcs:ignore WordPress.Security.EscapeOutput
	echo '<h2>Più creator in una volta</h2><form method="post" action="' . esc_url( admin_url( 'admin-post.php' ) ) . '">' . wp_nonce_field( 'itbo_roster', '_wpnonce', true, false ); // phpcs:ignore WordPress.Security.EscapeOutput
	echo '<input type="hidden" name="action" value="itbo_roster"><input type="hidden" name="azione" value="tanti"><input type="hidden" name="cerca" value="' . esc_attr( $cerca ) . '">';
	echo '<p class="description">Una riga per creator: <code>Nome; @profilo; categoria; città; piattaforma</code>. Categoria con la chiave (food, travel, beauty, fashion, fitness, lifestyle, mom, tech, …); città e piattaforma facoltative (di base Instagram). I follower li legge l’app da sola.</p>';
	echo '<p><textarea name="righe" rows="8" class="large-text code" placeholder="Marco Biagini; @marcobiagini; food; Milano"></textarea></p><p>';
	echo itbo_roster_campi( array(), true ) . '<button class="button button-primary">Metti tutti su talent</button></p></form>'; // phpcs:ignore WordPress.Security.EscapeOutput
	echo '<p class="description">Entro 15 minuti il creator compare nel roster di talent. Media Kit e stella si aggiungono dalle candidature come per gli altri; per toglierlo usa Gestione › Talent nell’app.</p></div>';
}
