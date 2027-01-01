<?php
/**
 * Selezione, richiesta, documento e «Le mie richieste». La selezione sta nel browser (anche prima di iscriversi); la
 * richiesta e il documento partono dal server verso l'app.
 */

defined( 'ABSPATH' ) || exit;

/* Creator messo in lista da un centro media dentro: un segnale per Fabrizia. */
add_action(
	'wp_ajax_itcm_lista',
	function () {
		check_ajax_referer( 'itcm' );
		$id = isset( $_POST['creator'] ) ? sanitize_text_field( wp_unslash( $_POST['creator'] ) ) : '';
		if ( itcm_utente_lead() && preg_match( '/^[0-9a-f-]{36}$/', $id ) ) {
			$loc = itcm_talent_locale( $id );
			if ( $loc ) {
				itcm_conta( (int) $loc['post_id'], 'selezioni', (string) itcm_lead_id() ); // 1.4: talent di WordPress
			} else {
				itcm_chiama( 'POST', 'segnali/', array( 'lead' => itcm_lead_id(), 'tipo' => 'lista', 'creator' => $id ) );
			}
		}
		wp_send_json( array( 'ok' => true ) );
	}
);

function itcm_ids_dal_modulo() {
	$ids = isset( $_POST['creator'] ) ? (array) wp_unslash( $_POST['creator'] ) : array(); // phpcs:ignore WordPress.Security.NonceVerification
	return array_values( array_unique( array_filter( array_map( 'sanitize_text_field', $ids ), function ( $x ) {
		return (bool) preg_match( '/^[0-9a-f-]{36}$/', $x );
	} ) ) );
}

add_shortcode(
	'talent_selezione',
	function () {
		$msg = '';
		if ( 'POST' === ( $_SERVER['REQUEST_METHOD'] ?? '' ) && isset( $_POST['itcm_azione'] ) && check_admin_referer( 'itcm_selezione' ) && itcm_utente_lead() ) {
			$in = wp_unslash( $_POST );
			if ( 'richiesta' === $in['itcm_azione'] ) {
				$brief = array(
					'obiettivo' => sanitize_text_field( (string) ( $in['obiettivo'] ?? '' ) ),
					'periodo'   => sanitize_text_field( (string) ( $in['periodo'] ?? '' ) ),
					'budget'    => sanitize_text_field( (string) ( $in['budget'] ?? '' ) ),
					'contenuti' => sanitize_text_field( (string) ( $in['contenuti'] ?? '' ) ),
				);
				// 1.4: i talent di WordPress restano qui (richiesta in WordPress + email al team), gli altri vanno all'app
				$tutti  = itcm_ids_dal_modulo();
				// 1.9: il telefono per richiamare. Chi si è iscritto prima lo scrive qui, poi resta salvato.
				$tel = itcm_telefono( $in['telefono'] ?? '' );
				if ( '' === $tel ) {
					return '<div class="itcm itcm-selezione"><p class="itcm-msg" role="status">Scrivi un numero di telefono valido: ci serve per ricontattarti sulla richiesta. <a href="">Torna alla selezione</a>.</p></div>';
				}
				update_user_meta( get_current_user_id(), 'itcm_telefono', $tel );
				$locali = array_values( array_filter( $tutti, 'itcm_talent_locale' ) );
				$app    = array_values( array_diff( $tutti, $locali ) );
				$errore = '';
				if ( $locali && ! itcm_richiesta_locale( $locali, $brief, wp_get_current_user() ) ) {
					$errore = 'Non siamo riusciti a salvare la richiesta: riprova fra poco.';
				}
				if ( $app ) {
					$r      = itcm_chiama( 'POST', 'richieste/', array( 'lead' => itcm_lead_id(), 'creator' => $app, 'brief' => $brief ) );
					$errore = $r['errore'] ? $r['errore'] : $errore;
				}
				if ( ! $tutti ) {
					$errore = 'La selezione è vuota: aggiungi i creator dal roster.';
				}
				$msg = $errore ? $errore : 'Richiesta mandata. Ti rispondiamo entro 48 ore lavorative; lo stato lo trovi in «Le mie richieste».';
			} elseif ( 'documento' === $in['itcm_azione'] ) {
				$r = itcm_chiama( 'POST', 'lead/' . rawurlencode( itcm_lead_id() ) . '/documento/', array( 'creator' => itcm_ids_dal_modulo(), 'settore' => sanitize_text_field( (string) ( $in['settore'] ?? '' ) ), 'titolo' => sanitize_text_field( (string) ( $in['titolo'] ?? '' ) ), 'con_stories' => ! empty( $in['con_stories'] ) ) );
				if ( $r['errore'] ) {
					$msg = $r['errore'];
				} elseif ( ! empty( $r['dati']['link'] ) ) {
					$msg = 'Documento pronto: lo trovi in «Le mie richieste», con il PDF.';
				} else {
					$msg = 'Lo controlliamo e te lo mandiamo entro oggi: lo trovi anche in «Le mie richieste».';
				}
			}
		}
		$stato = itcm_stato_lead();
		$h     = '<div class="itcm itcm-selezione">' . ( $msg ? '<p class="itcm-msg" role="status">' . esc_html( $msg ) . '</p>' : '' );
		$h    .= '<h2>La tua selezione</h2><ul class="itcm-lista" data-itcm-lista><li class="itcm-tenue">Nessun creator: aggiungili dal roster.</li></ul>';
		if ( ! itcm_utente_lead() ) {
			return $h . '<p>Per mandarla serve l’accesso (gratuito): <a href="' . esc_url( home_url( '/accesso/' ) ) . '">entra</a>. La selezione resta qui.</p></div>';
		}
		$h .= '<form method="post" class="itcm-form" data-itcm-modulo>' . wp_nonce_field( 'itcm_selezione', '_wpnonce', true, false ) . '<input type="hidden" name="itcm_azione" value="richiesta">';
		$h .= '<h3>Manda una richiesta</h3><p>Quattro domande, come un preventivo. Fino a 20 creator. Rispondiamo entro 48 ore lavorative.</p>';
		foreach ( array( 'obiettivo' => 'Obiettivo della campagna', 'periodo' => 'Periodo', 'budget' => 'Budget indicativo', 'contenuti' => 'Contenuti che servono' ) as $k => $l ) {
			$h .= '<label>' . esc_html( $l ) . ' <input name="' . esc_attr( $k ) . '" required maxlength="300"></label>';
		}
		$h .= '<label>Telefono per ricontattarti <input type="tel" name="telefono" required maxlength="30" autocomplete="tel" placeholder="+39 333 1234567" value="' . esc_attr( (string) get_user_meta( get_current_user_id(), 'itcm_telefono', true ) ) . '"></label>';
		$h .= '<button type="submit" class="itcm-btn">Manda la richiesta</button></form>';
		if ( 'attivo' === $stato ) {
			$settori = array( 'Fashion & Accessori', 'Beauty & Skincare', 'Food & Beverage', 'Sport & Fitness', 'Health & Wellness', 'Travel & Outdoor', 'Home & Design', 'Family & Parenting', 'Tech & Digital', 'Gaming & Esports', 'Entertainment & Comedy', 'Business & Finance', 'Auto & Motori', 'Pets & Animali', 'Education & Culture', 'Green & Sustainability' );
			$h      .= '<form method="post" class="itcm-form" data-itcm-modulo>' . wp_nonce_field( 'itcm_selezione', '_wpnonce', true, false ) . '<input type="hidden" name="itcm_azione" value="documento">';
			$h      .= '<h3>Oppure scarica la proposta per il tuo cliente</h3><p>Numeri, costo complessivo e tre idee creative, in una pagina e in PDF. Da 2 a 20 creator.</p>';
			$h      .= '<label>Cliente o campagna <input name="titolo" maxlength="160"></label><label>Settore <select name="settore">';
			foreach ( $settori as $s ) {
				$h .= '<option>' . esc_html( $s ) . '</option>';
			}
			$h .= '</select></label><label class="itcm-check"><input type="checkbox" name="con_stories" value="1" checked><span>con 3 stories per creator</span></label><button type="submit" class="itcm-btn itcm-btn--linea">Prepara la proposta</button></form>';
		}
		return $h . '</div>';
	}
);

add_shortcode(
	'talent_mie_richieste',
	function () {
		if ( ! itcm_utente_lead() ) {
			return '<div class="itcm"><p><a href="' . esc_url( home_url( '/accesso/' ) ) . '">Entra</a> per vedere le tue richieste.</p></div>';
		}
		if ( 'POST' === ( $_SERVER['REQUEST_METHOD'] ?? '' ) && isset( $_POST['itcm_cancella'] ) && check_admin_referer( 'itcm_cancella' ) ) {
			$u = itcm_utente_lead();
			$r = itcm_chiama( 'POST', 'lead/' . rawurlencode( itcm_lead_id() ) . '/cancella/', array() );
			if ( ! $r['errore'] ) {
				require_once ABSPATH . 'wp-admin/includes/user.php';
				wp_logout();
				wp_delete_user( $u->ID );
				return '<div class="itcm"><p>Fatto: i tuoi dati sono stati cancellati da talent e dall’archivio di Influencee.</p></div>';
			}
			return '<div class="itcm"><p class="itcm-msg">' . esc_html( $r['errore'] ) . '</p></div>';
		}
		$id = rawurlencode( itcm_lead_id() );
		$r  = itcm_chiama( 'GET', 'lead/' . $id . '/richieste/' );
		$d  = itcm_chiama( 'GET', 'lead/' . $id . '/documenti/' );
		$h  = '<div class="itcm"><h2>Le tue richieste</h2>';
		foreach ( (array) ( $r['dati']['richieste'] ?? array() ) as $q ) {
			$h .= '<div class="itcm-richiesta"><h3>' . esc_html( (string) $q['obiettivo'] ) . ' <span class="itcm-chip">' . esc_html( (string) $q['stato'] ) . '</span></h3><p class="itcm-tenue">' . esc_html( (string) $q['periodo'] ) . '</p><ul>';
			foreach ( (array) $q['creator'] as $x ) {
				$h .= '<li>' . esc_html( (string) $x['nome'] . ' · ' . $x['stato'] ) . '</li>';
			}
			$h .= '</ul></div>';
		}
		if ( empty( $r['dati']['richieste'] ) ) {
			$h .= '<p>Nessuna richiesta, per ora.</p>';
		}
		$h .= '<h2>Le tue proposte</h2>';
		foreach ( (array) ( $d['dati']['documenti'] ?? array() ) as $x ) {
			$h .= '<p>' . esc_html( (string) $x['titolo'] ) . ' · ' . esc_html( (string) $x['stato'] ) . ( $x['link'] ? ' · <a href="' . esc_url( (string) $x['link'] ) . '" target="_blank" rel="noopener" data-itcm-documento>apri</a>' : '' ) . '</p>';
		}
		$h .= '<form method="post" class="itcm-cancella">' . wp_nonce_field( 'itcm_cancella', '_wpnonce', true, false ) . '<input type="hidden" name="itcm_cancella" value="1"><button type="submit" class="itcm-link" onclick="return confirm(\'Cancelliamo account, richieste e proposte. Sei sicuro?\')">Cancella i miei dati</button></form>';
		return $h . '</div>';
	}
);

/* «apri» su una proposta = documento scaricato: un segnale (e una sola email «blocchiamo i creator?»). */
add_action(
	'wp_ajax_itcm_documento',
	function () {
		check_ajax_referer( 'itcm' );
		if ( itcm_utente_lead() ) {
			itcm_chiama( 'POST', 'segnali/', array( 'lead' => itcm_lead_id(), 'tipo' => 'documento' ) );
		}
		wp_send_json( array( 'ok' => true ) );
	}
);
