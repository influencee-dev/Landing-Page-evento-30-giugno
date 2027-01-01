<?php
/**
 * Candidature su talent (1.1, piano 2026-12-01-candidature-su-talent dell'app).
 *
 * La pagina /candidati/?o=<id dell'offerta> mostra l'offerta (letta dall'app) e la survey unica: gli stessi quattro
 * passi e le stesse regole del modulo del plugin Offerte di influencee.it (chi cambia un campo lo cambia in tutti e
 * due). Chi arriva dal link personale della DEM (&c=…) trova i campi che l'app conosce già compilati (mai email,
 * telefono o data di nascita). L'invio passa dal server di WordPress all'app con la chiave del feed: se l'app non
 * risponde la candidatura resta in coda (opzione itcm_cand_coda) e riparte da sola ogni ora, per tre giorni.
 * Niente si salva in WordPress oltre alla coda.
 */

defined( 'ABSPATH' ) || exit;

define( 'ITCM_INFORMATIVA', '2026-11d' ); // la stessa versione dell'informativa del modulo di influencee.it
define( 'ITCM_CAND_TENTATIVI', 72 );

function itcm_cand_categorie() {
	return array(
		'food' => 'Food e cucina', 'travel' => 'Viaggi', 'fashion' => 'Moda', 'beauty' => 'Beauty e skincare', 'fitness' => 'Fitness e sport',
		'health' => 'Salute e benessere', 'lifestyle' => 'Lifestyle', 'mom' => 'Famiglia e genitorialità', 'home' => 'Casa e design',
		'pets' => 'Animali', 'tech' => 'Tech e gaming', 'music' => 'Musica', 'photography' => 'Arte e fotografia', 'comedy' => 'Comicità',
		'entrepreneur' => 'Business e finanza', 'book' => 'Libri e cultura',
	);
}
function itcm_cand_scelte() {
	return array(
		'pubblico_italia' => array( 'meno50' => 'Meno del 50%', '50-70' => '50–70%', '70-90' => '70–90%', 'oltre90' => 'Oltre il 90%' ),
		'pubblico_eta'    => array( '18-24' => '18–24 anni', '25-34' => '25–34 anni', '35-44' => '35–44 anni', '45+' => '45 anni e oltre' ),
		'pubblico_genere' => array( 'donne' => 'Più donne', 'uomini' => 'Più uomini', 'equilibrato' => 'Equilibrato' ),
		'cambio_merce'    => array( 'si' => 'Sì', 'affini' => 'Solo con brand affini', 'no' => 'No' ),
		'fatturazione'    => array( 'piva' => 'Partita IVA', 'occasionale' => 'Prestazione occasionale', 'agenzia' => 'Tramite agenzia o management' ),
		'accetta'         => array( 'si' => 'Sì, accetto', 'controproposta' => 'Faccio una controproposta', 'no' => 'No' ),
		'periodo'         => array( 'si' => 'Sì', 'in_parte' => 'In parte', 'no' => 'No' ),
		'si_no'           => array( 'si' => 'Sì', 'no' => 'No' ),
	);
}
function itcm_cand_piattaforme() {
	return array( 'instagram' => 'Instagram', 'tiktok' => 'TikTok', 'youtube' => 'YouTube' );
}

/** L'offerta dall'app (5 minuti in cache), o null se chiusa o sconosciuta. */
function itcm_cand_offerta( $id ) {
	$id = strtolower( (string) $id );
	if ( ! preg_match( '/^[0-9a-f-]{36}$/', $id ) ) {
		return null;
	}
	$chiave = 'itcm_off_' . md5( $id );
	$c      = get_transient( $chiave );
	if ( is_array( $c ) ) {
		return $c ? $c : null;
	}
	$r = itcm_chiama( 'GET', 'candidature/offerta/' . $id . '/' );
	$GLOBALS['itcm_cand_ultima'] = $r; // per il messaggio agli amministratori (1.1.1)
	if ( 200 !== $r['codice'] || empty( $r['dati']['id'] ) ) {
		if ( 404 === $r['codice'] ) {
			set_transient( $chiave, array(), 5 * MINUTE_IN_SECONDS );
		}
		return null;
	}
	set_transient( $chiave, $r['dati'], 5 * MINUTE_IN_SECONDS );
	return $r['dati'];
}

/* ─── Normalizzazione (come il plugin Offerte) ─── */

function itcm_cand_username( $v ) {
	$v = trim( strtolower( (string) $v ) );
	if ( preg_match( '#(?:instagram\.com|tiktok\.com|youtube\.com)/(?:@)?([a-z0-9._-]+)#', $v, $m ) ) {
		$v = $m[1];
	}
	$v = ltrim( $v, '@' );
	return preg_match( '/^[a-z0-9._-]{2,40}$/', $v ) ? $v : '';
}
function itcm_cand_numero( $v ) {
	$v = strtolower( str_replace( ' ', '', trim( (string) $v ) ) );
	if ( '' === $v ) {
		return null;
	}
	$molt = 1;
	if ( preg_match( '/(k|mila)$/', $v ) ) {
		$molt = 1000;
		$v    = preg_replace( '/(k|mila)$/', '', $v );
	} elseif ( preg_match( '/(m|mln|mio)$/', $v ) ) {
		$molt = 1000000;
		$v    = preg_replace( '/(m|mln|mio)$/', '', $v );
	}
	$v = $molt > 1 ? str_replace( ',', '.', $v ) : str_replace( array( '.', ',' ), array( '', '.' ), $v );
	return is_numeric( $v ) ? (int) round( (float) $v * $molt ) : null;
}
function itcm_cand_telefono( $v ) {
	$d = preg_replace( '/\D/', '', (string) $v );
	if ( 0 === strpos( $d, '0039' ) ) {
		$d = substr( $d, 4 );
	} elseif ( 0 === strpos( $d, '39' ) && strlen( $d ) >= 11 ) {
		$d = substr( $d, 2 );
	}
	return strlen( $d ) >= 8 ? '+39' . $d : '';
}
function itcm_cand_eta( $data ) {
	$t = strtotime( (string) $data );
	if ( ! $t ) {
		return null;
	}
	$n = new DateTime( gmdate( 'Y-m-d', $t ) );
	return (int) $n->diff( new DateTime( current_time( 'Y-m-d' ) ) )->y;
}

/** array( dati, errori ): gli stessi controlli del modulo di influencee.it. $o = offerta dall'app. */
function itcm_cand_valida( $in, $o ) {
	$s    = itcm_cand_scelte();
	$txt  = function ( $k, $max = 200 ) use ( $in ) {
		return isset( $in[ $k ] ) ? mb_substr( sanitize_text_field( (string) $in[ $k ] ), 0, $max ) : '';
	};
	$area = function ( $k, $max = 1500 ) use ( $in ) {
		return isset( $in[ $k ] ) ? mb_substr( sanitize_textarea_field( (string) $in[ $k ] ), 0, $max ) : '';
	};
	$sc   = function ( $k, $lista ) use ( $txt, $s ) {
		$v = $txt( $k, 20 );
		return isset( $s[ $lista ][ $v ] ) ? $v : '';
	};
	$eur  = function ( $k ) use ( $in ) {
		$n = isset( $in[ $k ] ) ? itcm_cand_numero( $in[ $k ] ) : null;
		return null === $n ? null : max( 0, min( 1000000, $n ) );
	};
	$num    = function ( $k ) use ( $in ) {
		return isset( $in[ $k ] ) ? itcm_cand_numero( $in[ $k ] ) : null;
	};
	$canali = array_values( array_intersect( isset( $in['canali'] ) ? (array) $in['canali'] : array(), array_keys( itcm_cand_piattaforme() ) ) );
	$mod    = (string) $o['modalita'];
	$cat    = itcm_cand_categorie();
	$d      = array(
		'nome'            => $txt( 'nome', 80 ),
		'cognome'         => $txt( 'cognome', 80 ),
		'nome_arte'       => $txt( 'nome_arte', 80 ),
		'email'           => strtolower( sanitize_email( $txt( 'email', 254 ) ) ),
		'telefono'        => itcm_cand_telefono( $txt( 'telefono', 30 ) ),
		'citta'           => $txt( 'citta', 80 ),
		'provincia'       => strtoupper( preg_replace( '/[^A-Za-z]/', '', $txt( 'provincia', 2 ) ) ),
		'data_nascita'    => preg_match( '/^\d{4}-\d{2}-\d{2}$/', $txt( 'data_nascita', 10 ) ) ? $txt( 'data_nascita', 10 ) : '',
		'canali'          => $canali,
		'ig'              => itcm_cand_username( $txt( 'ig', 120 ) ),
		'ig_follower'     => $num( 'ig_follower' ),
		'tt'              => itcm_cand_username( $txt( 'tt', 120 ) ),
		'tt_follower'     => $num( 'tt_follower' ),
		'yt'              => esc_url_raw( $txt( 'yt', 200 ) ),
		'yt_iscritti'     => $num( 'yt_iscritti' ),
		'views_medie'     => $num( 'views_medie' ),
		'er'              => isset( $in['er'] ) && '' !== $in['er'] && is_numeric( str_replace( ',', '.', (string) $in['er'] ) ) ? min( 100, max( 0, (float) str_replace( ',', '.', (string) $in['er'] ) ) ) : null,
		'categoria'       => isset( $cat[ $txt( 'categoria', 20 ) ] ) ? $txt( 'categoria', 20 ) : '',
		'categoria2'      => isset( $cat[ $txt( 'categoria2', 20 ) ] ) ? $txt( 'categoria2', 20 ) : '',
		'pubblico_italia' => $sc( 'pubblico_italia', 'pubblico_italia' ),
		'pubblico_eta'    => $sc( 'pubblico_eta', 'pubblico_eta' ),
		'pubblico_genere' => $sc( 'pubblico_genere', 'pubblico_genere' ),
		'contenuti'       => array_slice( array_values( array_filter( array_map( 'esc_url_raw', preg_split( '/\s+/', $area( 'contenuti', 800 ) ) ) ) ), 0, 3 ),
		'insight'         => esc_url_raw( $txt( 'insight', 300 ) ),
		'prezzo_reel'     => $eur( 'prezzo_reel' ),
		'prezzo_stories'  => $eur( 'prezzo_stories' ),
		'prezzo_post'     => $eur( 'prezzo_post' ),
		'prezzo_ugc'      => $eur( 'prezzo_ugc' ),
		'prezzo_diritti'  => $eur( 'prezzo_diritti' ),
		'cambio_merce'    => $sc( 'cambio_merce', 'cambio_merce' ),
		'fatturazione'    => $sc( 'fatturazione', 'fatturazione' ),
		'modalita'        => $mod,
		'accetta'         => $sc( 'accetta', 'accetta' ),
		'controproposta'  => $eur( 'controproposta' ),
		'periodo_ok'      => $sc( 'periodo_ok', 'periodo' ),
		'settore'         => $sc( 'settore', 'si_no' ),
		'settore_quali'   => $txt( 'settore_quali', 300 ),
		'esclusive'       => $sc( 'esclusive', 'si_no' ),
		'esclusive_quali' => $txt( 'esclusive_quali', 300 ),
		'approvazione'    => ! empty( $in['approvazione'] ),
		'risposta_1'      => $area( 'risposta_1' ),
		'risposta_2'      => $area( 'risposta_2' ),
		'consenso_privacy'    => ! empty( $in['consenso_privacy'] ),
		'consenso_ricontatto' => ! empty( $in['consenso_ricontatto'] ),
		'consenso_talent'     => ! empty( $in['consenso_talent'] ),
		'consenso_sito'       => ! empty( $in['consenso_sito'] ),
		'consenso_newsletter' => ! empty( $in['consenso_newsletter'] ),
	);
	$err = array();
	foreach ( array( 'nome' => 'Scrivi il nome.', 'cognome' => 'Scrivi il cognome.', 'citta' => 'Indica la città in cui vivi.' ) as $k => $m ) {
		if ( '' === $d[ $k ] ) {
			$err[ $k ] = $m;
		}
	}
	if ( ! is_email( $d['email'] ) ) {
		$err['email'] = 'Indica un’email valida.';
	}
	if ( '' === $d['telefono'] ) {
		$err['telefono'] = 'Indica un numero di telefono (anche WhatsApp).';
	}
	$minima = max( 18, (int) ( $o['eta_minima'] ?? 18 ) );
	$eta    = itcm_cand_eta( $d['data_nascita'] );
	if ( null === $eta ) {
		$err['data_nascita'] = 'Indica la data di nascita.';
	} elseif ( $eta < $minima ) {
		$err['data_nascita'] = 'Per questa offerta servono almeno ' . $minima . ' anni.';
	}
	if ( ! $canali ) {
		$err['canali'] = 'Scegli almeno un canale.';
	}
	if ( in_array( 'instagram', $canali, true ) && ( '' === $d['ig'] || null === $d['ig_follower'] ) ) {
		$err['ig'] = 'Scrivi username e follower di Instagram (solo il numero).';
	}
	if ( in_array( 'tiktok', $canali, true ) && ( '' === $d['tt'] || null === $d['tt_follower'] ) ) {
		$err['tt'] = 'Scrivi username e follower di TikTok (solo il numero).';
	}
	if ( in_array( 'youtube', $canali, true ) && ( '' === $d['yt'] || null === $d['yt_iscritti'] ) ) {
		$err['yt'] = 'Scrivi link e iscritti del canale YouTube.';
	}
	if ( '' === $d['categoria'] ) {
		$err['categoria'] = 'Scegli la categoria principale.';
	}
	foreach ( array( 'pubblico_italia', 'pubblico_eta', 'pubblico_genere' ) as $k ) {
		if ( '' === $d[ $k ] ) {
			$err[ $k ] = 'Rispondi alle tre domande sul tuo pubblico.';
		}
	}
	if ( 'preventivo' === $mod && null === $d['prezzo_reel'] && null === $d['prezzo_post'] ) {
		$err['prezzo_reel'] = 'Indica almeno il prezzo di un reel o di un post.';
	}
	if ( '' === $d['fatturazione'] ) {
		$err['fatturazione'] = 'Indica come fatturi.';
	}
	if ( 'fisso' === $mod || 'merce' === $mod ) {
		if ( '' === $d['accetta'] ) {
			$err['accetta'] = 'Dicci se accetti le condizioni dell’offerta.';
		} elseif ( 'controproposta' === $d['accetta'] && ! $d['controproposta'] ) {
			$err['controproposta'] = 'Scrivi la tua controproposta in euro.';
		}
	}
	if ( ! empty( $o['periodo'] ) && '' === $d['periodo_ok'] ) {
		$err['periodo_ok'] = 'Dicci se sei disponibile nel periodo indicato.';
	}
	if ( '' === $d['settore'] ) {
		$err['settore'] = 'Dicci se hai già lavorato con brand di questo settore.';
	}
	if ( '' === $d['esclusive'] ) {
		$err['esclusive'] = 'Dicci se hai esclusive in corso.';
	}
	if ( ! empty( $o['delicato'] ) && ! $d['approvazione'] ) {
		$err['approvazione'] = 'Per questa offerta i contenuti vanno approvati prima della pubblicazione e segnalati con #adv.';
	}
	foreach ( array_values( (array) ( $o['domande'] ?? array() ) ) as $i => $q ) {
		if ( $i < 2 && '' === $d[ 'risposta_' . ( $i + 1 ) ] ) {
			$err[ 'risposta_' . ( $i + 1 ) ] = 'Rispondi alla domanda del brand.';
		}
	}
	if ( ! $d['consenso_privacy'] ) {
		$err['consenso_privacy'] = 'Per candidarti serve il consenso al trattamento dei dati.';
	}
	$quando        = current_time( 'mysql' );
	$d['consensi'] = array();
	foreach ( array( 'privacy', 'ricontatto', 'talent', 'sito', 'newsletter' ) as $k ) {
		$d['consensi'][ $k ] = array( 'si' => (bool) $d[ 'consenso_' . $k ], 'quando' => $quando, 'informativa' => ITCM_INFORMATIVA );
	}
	return array( $d, $err );
}

/* ─── Invio all'app, con la coda se non risponde ─── */

/** 'consegnata', 'coda' o il messaggio d'errore dell'app (422: il contenuto non va). */
function itcm_cand_manda( $corpo ) {
	$r = itcm_chiama( 'POST', 'candidature/', $corpo );
	if ( 200 === $r['codice'] ) {
		return 'consegnata';
	}
	if ( in_array( $r['codice'], array( 400, 413, 422 ), true ) ) {
		return $r['errore'] ? $r['errore'] : 'La candidatura non è valida.';
	}
	return 'coda';
}

function itcm_cand_accoda( $corpo ) {
	$coda   = (array) get_option( 'itcm_cand_coda', array() );
	$coda[] = array( 'corpo' => $corpo, 'tentativi' => 0, 'quando' => current_time( 'mysql' ) );
	update_option( 'itcm_cand_coda', $coda, false );
}

function itcm_cand_svuota_coda() {
	$coda   = (array) get_option( 'itcm_cand_coda', array() );
	$resta  = array();
	$esiti  = array( 'consegnate' => 0, 'in_coda' => 0, 'perse' => 0 );
	$fermo  = false;
	foreach ( $coda as $voce ) {
		if ( $fermo ) {
			$resta[] = $voce;
			continue;
		}
		$s = itcm_cand_manda( $voce['corpo'] );
		if ( 'consegnata' === $s ) {
			++$esiti['consegnate'];
		} elseif ( 'coda' === $s ) {
			++$voce['tentativi'];
			if ( $voce['tentativi'] >= ITCM_CAND_TENTATIVI ) {
				++$esiti['perse'];
				update_option( 'itcm_cand_perse', (int) get_option( 'itcm_cand_perse', 0 ) + 1, false );
			} else {
				$resta[] = $voce;
				$fermo   = true; // l'app non risponde: le altre aspettano il prossimo giro
			}
		} else {
			++$esiti['perse'];
			update_option( 'itcm_cand_perse', (int) get_option( 'itcm_cand_perse', 0 ) + 1, false );
		}
	}
	$esiti['in_coda'] = count( $resta );
	update_option( 'itcm_cand_coda', $resta, false );
	return $esiti;
}
add_action( 'itcm_cand_coda', 'itcm_cand_svuota_coda' );
add_action(
	'init',
	function () {
		if ( ! wp_next_scheduled( 'itcm_cand_coda' ) ) {
			wp_schedule_event( time() + 600, 'hourly', 'itcm_cand_coda' );
		}
	}
);

function itcm_cand_limite( $max ) {
	$ip  = isset( $_SERVER['REMOTE_ADDR'] ) ? (string) $_SERVER['REMOTE_ADDR'] : '';
	$key = 'itcm_cand_' . md5( $ip );
	$n   = (int) get_transient( $key );
	if ( $n >= $max ) {
		return false;
	}
	set_transient( $key, $n + 1, HOUR_IN_SECONDS );
	return true;
}

function itcm_cand_ricevi( WP_REST_Request $req ) {
	$in = $req->get_json_params();
	$in = is_array( $in ) ? $in : array();
	if ( ! empty( $in['website_hp'] ) || ( isset( $in['t0'] ) && time() - (int) $in['t0'] < 20 ) ) {
		return new WP_REST_Response( array( 'ok' => true ), 200 ); // risposta neutra ai robot
	}
	$o = itcm_cand_offerta( isset( $in['offerta'] ) ? $in['offerta'] : '' );
	if ( ! $o ) {
		return new WP_REST_Response( array( 'ok' => false, 'errore' => 'Le candidature per questa offerta sono chiuse.' ), 410 );
	}
	if ( ! itcm_cand_limite( 8 ) ) {
		return new WP_REST_Response( array( 'ok' => false, 'errore' => 'Troppi invii ravvicinati: riprova tra un’ora o scrivici.' ), 429 );
	}
	list( $d, $err ) = itcm_cand_valida( $in, $o );
	if ( $err ) {
		return new WP_REST_Response( array( 'ok' => false, 'campi' => $err, 'errore' => reset( $err ) ), 422 );
	}
	$corpo = array( 'candidatura' => array( 'uuid' => wp_generate_uuid4() ), 'offerta' => $o['id'], 'dati' => $d );
	$s     = itcm_cand_manda( $corpo );
	if ( 'coda' === $s ) {
		itcm_cand_accoda( $corpo );
	} elseif ( 'consegnata' !== $s ) {
		return new WP_REST_Response( array( 'ok' => false, 'errore' => $s ), 422 );
	}
	return new WP_REST_Response( array( 'ok' => true ), 200 );
}

add_action(
	'rest_api_init',
	function () {
		register_rest_route( 'influencee-talent/v1', '/candidatura', array( 'methods' => 'POST', 'permission_callback' => '__return_true', 'callback' => 'itcm_cand_ricevi' ) );
	}
);

/* ─── La pagina ─── */

function itcm_cand_opt( $name, $lista, $sel = '', $vuota = 'Scegli…' ) {
	$h = '<select id="itc-' . esc_attr( $name ) . '" name="' . esc_attr( $name ) . '"><option value="">' . esc_html( $vuota ) . '</option>';
	foreach ( $lista as $k => $l ) {
		$h .= '<option value="' . esc_attr( $k ) . '"' . ( (string) $sel === (string) $k ? ' selected' : '' ) . '>' . esc_html( $l ) . '</option>';
	}
	return $h . '</select>';
}
function itcm_cand_radio( $name, $lista ) {
	$h = '<div class="itc-scelte">';
	foreach ( $lista as $k => $l ) {
		$h .= '<label class="itc-scelta"><input type="radio" name="' . esc_attr( $name ) . '" value="' . esc_attr( $k ) . '"><span>' . esc_html( $l ) . '</span></label>';
	}
	return $h . '</div>';
}
function itcm_cand_f( $id, $label, $input, $hint = '' ) {
	return '<p class="itc-f" data-campo="' . esc_attr( $id ) . '"><label for="itc-' . esc_attr( $id ) . '">' . $label . '</label>' . $input . ( $hint ? '<small class="itc-hint">' . esc_html( $hint ) . '</small>' : '' ) . '</p>';
}
function itcm_cand_in( $name, $type = 'text', $attr = '' ) {
	return '<input id="itc-' . esc_attr( $name ) . '" name="' . esc_attr( $name ) . '" type="' . esc_attr( $type ) . '" ' . $attr . '>';
}

function itcm_cand_euro( $n ) {
	return number_format_i18n( (float) $n, floor( (float) $n ) == (float) $n ? 0 : 2 ); // phpcs:ignore Universal.Operators.StrictComparisons
}

/** La testata dell'offerta. */
function itcm_cand_testata( $o ) {
	$cat  = itcm_cand_categorie();
	$dove = $o['citta'] ? $o['citta'] : 'Tutta Italia';
	$cosa = isset( $cat[ $o['categoria'] ] ) ? $cat[ $o['categoria'] ] : '';
	$paga = 'fisso' === $o['modalita'] && $o['compenso'] ? itcm_cand_euro( $o['compenso'] ) . ' € + IVA' : ( 'merce' === $o['modalita'] ? 'Cambio merce' . ( $o['valore_merce'] ? ' (valore ' . itcm_cand_euro( $o['valore_merce'] ) . ' €)' : '' ) : 'Preventivo del creator' );
	$h    = '<section class="hero"><div class="wrap"><p class="eyebrow"><i></i>Offerta di lavoro per creator</p><h1>' . esc_html( $o['titolo'] ) . '</h1><ul class="itc-dati">';
	$h   .= '<li><b>Dove</b> ' . esc_html( $dove ) . '</li>' . ( $cosa ? '<li><b>Categoria</b> ' . esc_html( $cosa ) . '</li>' : '' ) . '<li><b>Compenso</b> ' . esc_html( $paga ) . '</li>';
	if ( $o['apply_by'] ) {
		$h .= '<li><b>Candidature entro</b> ' . esc_html( date_i18n( 'j F Y', strtotime( $o['apply_by'] ) ) ) . '</li>';
	}
	if ( $o['periodo'] ) {
		$h .= '<li><b>Quando</b> ' . esc_html( $o['periodo'] ) . '</li>';
	}
	$h .= '</ul><div class="hero-acts"><a class="btn acid" href="#candidati">Candidati</a></div></div></section>';
	if ( $o['brief'] ) {
		$h .= '<section class="sec"><div class="wrap itc-stretto"><p class="tag">L’offerta</p><h2>Cosa chiede il brand</h2><div class="itc-brief">' . wpautop( esc_html( $o['brief'] ) ) . '</div></div></section>';
	}
	return $h;
}

function itcm_cand_modulo( $o ) {
	$s   = itcm_cand_scelte();
	$mod = (string) $o['modalita'];
	$opt = ' <small>(facoltativo)</small>';
	$eur = 'inputmode="numeric" placeholder="€"';
	$num = 'inputmode="numeric"';
	$h   = '<section id="candidati" class="itc-cand"><h2>Candidati</h2><p class="itc-intro">Cinque minuti, quattro passi. I numeri e i prezzi li chiediamo sempre allo stesso modo, così il brand vi confronta alla pari. Non serve iscriversi.</p>';
	$h  .= '<form id="itc-form" class="itc-form" data-offerta="' . esc_attr( $o['id'] ) . '" data-modalita="' . esc_attr( $mod ) . '" data-eta="' . (int) $o['eta_minima'] . '" novalidate>';
	$h  .= '<ol class="itc-passi" aria-label="Passi"><li aria-current="step">Tu e i tuoi numeri</li><li>I tuoi prezzi</li><li>Questa campagna</li><li>Consensi</li></ol>';
	$h  .= '<div class="itc-barra" aria-hidden="true"><span style="width:25%"></span></div>';

	$h .= '<fieldset data-step="1"><legend><span>1 di 4</span> Tu e i tuoi numeri</legend>';
	$h .= '<div class="itc-riga">' . itcm_cand_f( 'nome', 'Nome *', itcm_cand_in( 'nome', 'text', 'maxlength="80" autocomplete="given-name" required' ) ) . itcm_cand_f( 'cognome', 'Cognome *', itcm_cand_in( 'cognome', 'text', 'maxlength="80" autocomplete="family-name" required' ) ) . '</div>';
	$h .= '<div class="itc-riga">' . itcm_cand_f( 'email', 'Email *', itcm_cand_in( 'email', 'email', 'maxlength="254" autocomplete="email" required' ) ) . itcm_cand_f( 'telefono', 'Telefono (WhatsApp) *', itcm_cand_in( 'telefono', 'tel', 'maxlength="30" autocomplete="tel" required' ) ) . '</div>';
	$h .= '<div class="itc-riga">' . itcm_cand_f( 'citta', 'Città in cui vivi *', itcm_cand_in( 'citta', 'text', 'maxlength="80" autocomplete="address-level2" required' ) ) . itcm_cand_f( 'provincia', 'Provincia', itcm_cand_in( 'provincia', 'text', 'maxlength="2" placeholder="MI" autocapitalize="characters"' ) ) . '</div>';
	$h .= '<div class="itc-riga">' . itcm_cand_f( 'data_nascita', 'Data di nascita *', itcm_cand_in( 'data_nascita', 'date', 'required max="' . esc_attr( gmdate( 'Y-m-d' ) ) . '"' ), 'Non la mostriamo ai brand: serve a verificare la maggiore età.' ) . itcm_cand_f( 'nome_arte', 'Nome d’arte' . $opt, itcm_cand_in( 'nome_arte', 'text', 'maxlength="80"' ) ) . '</div>';
	$h .= '<div class="itc-f" data-campo="canali"><span class="itc-l">Su quali canali sei attivo? *</span><div class="itc-scelte">';
	foreach ( itcm_cand_piattaforme() as $k => $l ) {
		$h .= '<label class="itc-scelta"><input type="checkbox" name="canali" value="' . esc_attr( $k ) . '"><span>' . esc_html( $l ) . '</span></label>';
	}
	$h .= '</div></div>';
	$h .= '<div class="itc-riga" data-canale="instagram" hidden>' . itcm_cand_f( 'ig', 'Username Instagram *', itcm_cand_in( 'ig', 'text', 'maxlength="120" placeholder="@nome" autocapitalize="none"' ) ) . itcm_cand_f( 'ig_follower', 'Follower Instagram *', itcm_cand_in( 'ig_follower', 'text', $num . ' placeholder="12400"' ), 'Solo il numero, anche «12,4k».' ) . '</div>';
	$h .= '<div class="itc-riga" data-canale="tiktok" hidden>' . itcm_cand_f( 'tt', 'Username TikTok *', itcm_cand_in( 'tt', 'text', 'maxlength="120" placeholder="@nome" autocapitalize="none"' ) ) . itcm_cand_f( 'tt_follower', 'Follower TikTok *', itcm_cand_in( 'tt_follower', 'text', $num ) ) . '</div>';
	$h .= '<div class="itc-riga" data-canale="youtube" hidden>' . itcm_cand_f( 'yt', 'Link del canale YouTube *', itcm_cand_in( 'yt', 'url', 'maxlength="200" placeholder="https://"' ) ) . itcm_cand_f( 'yt_iscritti', 'Iscritti *', itcm_cand_in( 'yt_iscritti', 'text', $num ) ) . '</div>';
	$h .= '<div class="itc-riga">' . itcm_cand_f( 'views_medie', 'Views medie di un reel, ultimi 30 giorni', itcm_cand_in( 'views_medie', 'text', $num ) ) . itcm_cand_f( 'er', 'Engagement rate medio (%)' . $opt, itcm_cand_in( 'er', 'text', 'inputmode="decimal" placeholder="4,5"' ) ) . '</div>';
	$h .= '<div class="itc-riga">' . itcm_cand_f( 'categoria', 'Categoria principale *', itcm_cand_opt( 'categoria', itcm_cand_categorie(), $o['categoria'] ) ) . itcm_cand_f( 'categoria2', 'Seconda categoria' . $opt, itcm_cand_opt( 'categoria2', itcm_cand_categorie(), '', 'Nessuna' ) ) . '</div>';
	$h .= '<div class="itc-riga3">' . itcm_cand_f( 'pubblico_italia', 'Pubblico in Italia *', itcm_cand_opt( 'pubblico_italia', $s['pubblico_italia'] ) ) . itcm_cand_f( 'pubblico_eta', 'Età prevalente del pubblico *', itcm_cand_opt( 'pubblico_eta', $s['pubblico_eta'] ) ) . itcm_cand_f( 'pubblico_genere', 'Genere prevalente *', itcm_cand_opt( 'pubblico_genere', $s['pubblico_genere'] ) ) . '</div>';
	$h .= itcm_cand_f( 'contenuti', 'Link ai tuoi 3 contenuti migliori' . $opt, '<textarea id="itc-contenuti" name="contenuti" rows="3" maxlength="800" placeholder="Un link per riga"></textarea>' );
	$h .= itcm_cand_f( 'insight', 'Link agli screenshot degli insight' . $opt, itcm_cand_in( 'insight', 'url', 'maxlength="300" placeholder="Cartella Drive o Dropbox"' ), 'Aiuta molto il brand a sceglierti.' );
	$h .= '</fieldset>';

	$h .= '<fieldset data-step="2" hidden><legend><span>2 di 4</span> I tuoi prezzi</legend>';
	$h .= '<p class="itc-hint">In euro, IVA esclusa, per un singolo contenuto. ' . ( 'preventivo' === $mod ? 'Per questa offerta il brand vuole il tuo preventivo: serve almeno il reel o il post.' : 'Questa offerta ha già il suo compenso: i prezzi sono facoltativi e servono per le prossime campagne.' ) . '</p>';
	$h .= '<div class="itc-riga3">' . itcm_cand_f( 'prezzo_reel', '1 reel o video TikTok', itcm_cand_in( 'prezzo_reel', 'text', $eur ) ) . itcm_cand_f( 'prezzo_stories', '3 stories', itcm_cand_in( 'prezzo_stories', 'text', $eur ) ) . itcm_cand_f( 'prezzo_post', 'Post o carosello', itcm_cand_in( 'prezzo_post', 'text', $eur ) ) . '</div>';
	$h .= '<div class="itc-riga">' . itcm_cand_f( 'prezzo_ugc', 'Video UGC, non pubblicato sul tuo profilo', itcm_cand_in( 'prezzo_ugc', 'text', $eur ) ) . itcm_cand_f( 'prezzo_diritti', 'Diritti d’uso per le ads, al mese', itcm_cand_in( 'prezzo_diritti', 'text', $eur ) ) . '</div>';
	$h .= '<div class="itc-riga">' . itcm_cand_f( 'cambio_merce', 'Accetti collaborazioni in cambio merce?', itcm_cand_opt( 'cambio_merce', $s['cambio_merce'] ) ) . itcm_cand_f( 'fatturazione', 'Come fatturi? *', itcm_cand_opt( 'fatturazione', $s['fatturazione'] ) ) . '</div>';
	$h .= '</fieldset>';

	$h .= '<fieldset data-step="3" hidden><legend><span>3 di 4</span> Questa campagna</legend>';
	if ( 'fisso' === $mod ) {
		$h .= '<div class="itc-f" data-campo="accetta"><span class="itc-l">Il brand offre ' . esc_html( itcm_cand_euro( $o['compenso'] ) ) . ' € + IVA per i contenuti richiesti. Accetti? *</span>' . itcm_cand_radio( 'accetta', $s['accetta'] ) . '</div>';
	} elseif ( 'merce' === $mod ) {
		$h .= '<div class="itc-f" data-campo="accetta"><span class="itc-l">In cambio ricevi il prodotto' . ( $o['valore_merce'] ? ' (valore ' . esc_html( itcm_cand_euro( $o['valore_merce'] ) ) . ' €)' : '' ) . '. Accetti? *</span>' . itcm_cand_radio( 'accetta', $s['accetta'] ) . '</div>';
	}
	if ( 'preventivo' !== $mod ) {
		$h .= '<div data-controproposta hidden>' . itcm_cand_f( 'controproposta', 'La tua controproposta (€ + IVA) *', itcm_cand_in( 'controproposta', 'text', $eur ) ) . '</div>';
	}
	if ( $o['periodo'] ) {
		$h .= '<div class="itc-f" data-campo="periodo_ok"><span class="itc-l">I contenuti escono ' . esc_html( $o['periodo'] ) . '. Sei disponibile? *</span>' . itcm_cand_radio( 'periodo_ok', $s['periodo'] ) . '</div>';
	}
	$h .= '<div class="itc-f" data-campo="settore"><span class="itc-l">Hai già lavorato con brand di questo settore? *</span>' . itcm_cand_radio( 'settore', $s['si_no'] ) . '</div>';
	$h .= '<div data-se="settore" hidden>' . itcm_cand_f( 'settore_quali', 'Con quali?', itcm_cand_in( 'settore_quali', 'text', 'maxlength="300"' ) ) . '</div>';
	$h .= '<div class="itc-f" data-campo="esclusive"><span class="itc-l">Hai esclusive in corso con brand dello stesso settore? *</span>' . itcm_cand_radio( 'esclusive', $s['si_no'] ) . '</div>';
	$h .= '<div data-se="esclusive" hidden>' . itcm_cand_f( 'esclusive_quali', 'Con quale brand e fino a quando?', itcm_cand_in( 'esclusive_quali', 'text', 'maxlength="300"' ) ) . '</div>';
	foreach ( array_values( (array) $o['domande'] ) as $i => $q ) {
		if ( $i < 2 ) {
			$n  = $i + 1;
			$h .= itcm_cand_f( 'risposta_' . $n, esc_html( $q ) . ' *', '<textarea id="itc-risposta_' . $n . '" name="risposta_' . $n . '" rows="3" maxlength="1500" required></textarea>' );
		}
	}
	if ( ! empty( $o['delicato'] ) ) {
		$h .= '<p data-campo="approvazione"><label class="itc-check"><input type="checkbox" name="approvazione" value="1"> <span>Accetto che i contenuti siano approvati dal brand prima della pubblicazione e li segnalo come pubblicità (#adv). *</span></label></p>';
	}
	$h .= '</fieldset>';

	$h .= '<fieldset data-step="4" hidden><legend><span>4 di 4</span> Consensi</legend>';
	$h .= '<p class="itc-hint">Solo il primo è obbligatorio. Gli altri li scegli tu: se li avevi già dati in una candidatura precedente restano validi. Per toglierli basta scriverci.</p>';
	$h .= '<p data-campo="consenso_privacy"><label class="itc-check"><input type="checkbox" name="consenso_privacy" value="1"> <span>Ho letto l’<a href="https://influencee.it/privacy-policy/" target="_blank" rel="noopener">informativa privacy</a> e acconsento all’uso dei miei dati per valutare questa candidatura. *</span></label></p>';
	$h .= '<p><label class="itc-check"><input type="checkbox" name="consenso_ricontatto" value="1"> <span>Potete ricontattarmi per altre campagne, anche su WhatsApp.</span></label></p>';
	$h .= '<p><label class="itc-check"><input type="checkbox" name="consenso_talent" value="1"> <span>Se il team mi sceglie, potete mostrare il mio profilo (nome, foto, username, categoria, città, numeri dei social) e il mio Media Kit su talent.influencee.it, l’area riservata in cui Influencee presenta i suoi talent ad agenzie e centri media.</span></label></p>';
	$h .= '<p><label class="itc-check"><input type="checkbox" name="consenso_sito" value="1"> <span>Se il team mi sceglie, potete pubblicare la mia scheda (nome, foto, username, categoria, città, numeri dei social) anche nelle pagine dei creator di influencee.it, che si trovano su Google.</span></label></p>';
	$h .= '<p><label class="itc-check"><input type="checkbox" name="consenso_newsletter" value="1"> <span>Mandatemi per email le nuove offerte di lavoro.</span></label></p>';
	$h .= '<p class="itc-piccolo">Titolare del trattamento: Partidea SRL (Influencee). Versione dell’informativa: ' . esc_html( ITCM_INFORMATIVA ) . '.</p>';
	$h .= '</fieldset>';

	$h .= '<p class="itc-hp" aria-hidden="true"><label>Lascia vuoto<input name="website_hp" tabindex="-1" autocomplete="off"></label></p>';
	$h .= '<input type="hidden" name="t0" value="' . esc_attr( (string) time() ) . '">';
	$h .= '<p class="itc-err" role="alert" data-err hidden></p>';
	$h .= '<div class="itc-nav"><button type="button" class="itcm-btn itcm-btn--linea" data-prev hidden>Indietro</button><button type="button" class="itcm-btn" data-next>Avanti</button><button type="submit" class="itcm-btn" data-submit hidden>Invia la candidatura</button></div>';
	$h .= '<div class="itc-fatto" data-done hidden><p class="itc-fatto-t">✓ Candidatura inviata</p><p>Ti abbiamo mandato una conferma per email. Se sei tra i creator scelti ti scriviamo noi.</p></div>';
	$h .= '</form></section>';
	return $h;
}

function itcm_shortcode_candidatura() {
	$id = isset( $_GET['o'] ) ? sanitize_text_field( wp_unslash( (string) $_GET['o'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification
	$o  = itcm_cand_offerta( $id );
	if ( ! $o ) {
		$perche = '';
		if ( current_user_can( 'manage_options' ) ) {
			// 1.1.1: solo per chi amministra il sito, il motivo vero (la chiave non si mostra mai)
			$r      = isset( $GLOBALS['itcm_cand_ultima'] ) ? $GLOBALS['itcm_cand_ultima'] : null;
			$motivo = ! $r ? 'risposta presa dalla memoria di 5 minuti: l’app aveva detto che l’offerta non è aperta.' : ( 401 === $r['codice'] ? 'l’app rifiuta la chiave: INFLUENCEE_TALENT_FEED_KEY in wp-config.php non è uguale a TALENT_FEED_KEY dell’app.' : ( 0 === $r['codice'] ? $r['errore'] : ( 404 === $r['codice'] ? 'l’app dice che l’offerta non è aperta: non l’ha ricevuta da influencee.it, oppure è chiusa, scaduta o da approvare (Gestione › Offerte e DEM). Se lo switch talent.candidature è spento, risponde così per tutte.' : 'risposta ' . (int) $r['codice'] . ' dall’app.' ) ) );
			$perche = '<p class="itcm-msg"><strong>Solo per gli amministratori</strong>: ' . esc_html( $motivo ) . '</p>';
		}
		return '<div class="itc">' . itcm_hero( 'Offerte di lavoro per creator', 'Candidature <em>chiuse</em>', 'Questa offerta non accetta più candidature.' ) . '<section class="sec grey"><div class="wrap itc-stretto"><div class="itcm-chiuso"><p><strong>Le candidature per questa offerta sono chiuse.</strong></p><p>Le offerte aperte sono su <a href="https://influencee.it/offerte-lavoro-influencer/">influencee.it</a>.</p>' . $perche . '</div></div></section></div>';
	}
	$pre = array();
	if ( ! empty( $_GET['c'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification
		$r = itcm_chiama( 'GET', 'candidature/precompila/', null, array( 'c' => sanitize_text_field( wp_unslash( (string) $_GET['c'] ) ) ) ); // phpcs:ignore WordPress.Security.NonceVerification
		$pre = 200 === $r['codice'] && isset( $r['dati']['campi'] ) ? (array) $r['dati']['campi'] : array();
	}
	wp_enqueue_style( 'itcm-cand', ITCM_URL . 'assets/candidatura.css', array( 'itcm' ), ITCM_VERSION );
	wp_enqueue_script( 'itcm-cand', ITCM_URL . 'assets/candidatura.js', array(), ITCM_VERSION, array( 'in_footer' => true ) );
	wp_add_inline_script( 'itcm-cand', 'window.ITCM_CAND=' . wp_json_encode( array( 'invio' => rest_url( 'influencee-talent/v1/candidatura' ), 'precompila' => $pre ? $pre : null ) ) . ';', 'before' );
	return '<div class="itc">' . itcm_cand_testata( $o ) . '<section class="sec grey"><div class="wrap itc-stretto">' . itcm_cand_modulo( $o ) . '</div></section></div>';
}
add_shortcode( 'talent_candidatura', 'itcm_shortcode_candidatura' );
