<?php
/**
 * Candidature sul sito: il modulo unico nella pagina dell'offerta, al posto di «Candidati nell'app».
 *
 * Il modulo ha quattro blocchi (analisi del 27/11/2026, survey di Drive messe a confronto):
 * A · chi sei e che numeri hai   B · quanto chiedi (€ IVA esclusa, per contenuto)
 * C · questa campagna            D · consensi separati, con data, ora e versione dell'informativa.
 *
 * Dove finisce:
 * - «inf_creator_sito»: una scheda per creator (privata), riconosciuto da username Instagram o TikTok, email o
 *   telefono. Contiene l'ultima versione di A e B e i consensi. Serve a non creare doppioni e a precompilare il
 *   modulo a chi torna (link via email, mai dati mostrati a chi scrive solo un'email).
 * - «inf_candidatura»: una per creator e offerta (privata, figlia dell'offerta), con la copia di A, B, C e D di
 *   quel momento. Una seconda candidatura alla stessa offerta aggiorna la prima.
 * Quando l'app avrà l'indirizzo per riceverle (impostazione «candidature_app»), qui si aggiunge l'invio; fino ad
 * allora l'archivio è questo, con esportazione CSV per offerta.
 */

defined( 'ABSPATH' ) || exit;

define( 'INFO_CAND', 'inf_candidatura' );
define( 'INFO_PROF', 'inf_creator_sito' );
define( 'INFO_INFORMATIVA', '2026-11d' ); // versione dell'informativa salvata con ogni consenso (2026-11d: talent è un'area riservata, non su Google; torna il consenso facoltativo per le pagine dei creator di influencee.it; 2026-11c: superata; 2026-11b: tolto il consenso «pagine di influencee.it», talent riscritto)

add_action(
	'init',
	function () {
		$base = array(
			'public'          => false,
			'show_ui'         => true,
			'show_in_menu'    => 'edit.php?post_type=' . INFO_CPT,
			'show_in_rest'    => false,
			'rewrite'         => false,
			'query_var'       => false,
			'capability_type' => 'post',
			'capabilities'    => array( 'create_posts' => 'do_not_allow' ),
			'map_meta_cap'    => true,
			'supports'        => array( 'title' ),
		);
		register_post_type( INFO_CAND, $base + array( 'label' => 'Candidature', 'labels' => array( 'name' => 'Candidature', 'singular_name' => 'Candidatura', 'all_items' => 'Candidature', 'search_items' => 'Cerca candidature', 'not_found' => 'Nessuna candidatura' ) ) );
		register_post_type( INFO_PROF, $base + array( 'label' => 'Creator dal sito', 'labels' => array( 'name' => 'Creator dal sito', 'singular_name' => 'Creator', 'all_items' => 'Creator dal sito', 'search_items' => 'Cerca creator', 'not_found' => 'Nessun creator' ) ) );
	}
);

/* ─── Scelte del modulo ─── */

/** Categorie: le stesse delle pagine categoria del sito. */
function info_categorie() {
	return array(
		'food' => 'Food e cucina', 'travel' => 'Viaggi', 'fashion' => 'Moda', 'beauty' => 'Beauty e skincare', 'fitness' => 'Fitness e sport',
		'health' => 'Salute e benessere', 'lifestyle' => 'Lifestyle', 'mom' => 'Famiglia e genitorialità', 'home' => 'Casa e design',
		'pets' => 'Animali', 'tech' => 'Tech e gaming', 'music' => 'Musica', 'photography' => 'Arte e fotografia', 'comedy' => 'Comicità',
		'entrepreneur' => 'Business e finanza', 'book' => 'Libri e cultura',
	);
}
function info_scelte() {
	return array(
		'pubblico_italia'  => array( 'meno50' => 'Meno del 50%', '50-70' => '50–70%', '70-90' => '70–90%', 'oltre90' => 'Oltre il 90%' ),
		'pubblico_eta'     => array( '18-24' => '18–24 anni', '25-34' => '25–34 anni', '35-44' => '35–44 anni', '45+' => '45 anni e oltre' ),
		'pubblico_genere'  => array( 'donne' => 'Più donne', 'uomini' => 'Più uomini', 'equilibrato' => 'Equilibrato' ),
		'cambio_merce'     => array( 'si' => 'Sì', 'affini' => 'Solo con brand affini', 'no' => 'No' ),
		'fatturazione'     => array( 'piva' => 'Partita IVA', 'occasionale' => 'Prestazione occasionale', 'agenzia' => 'Tramite agenzia o management' ),
		'accetta'          => array( 'si' => 'Sì, accetto', 'controproposta' => 'Faccio una controproposta', 'no' => 'No' ),
		'periodo'          => array( 'si' => 'Sì', 'in_parte' => 'In parte', 'no' => 'No' ),
		'si_no'            => array( 'si' => 'Sì', 'no' => 'No' ),
	);
}

/** Modalità dell'offerta per il blocco C: fisso, preventivo o merce. */
function info_modalita( $id ) {
	$kind = (string) info_get( $id, 'kind' );
	if ( 'product_gifting' === $kind ) {
		return 'merce';
	}
	if ( info_get( $id, 'preventivo' ) || ! ( 'paid_fee' === $kind && (float) info_get( $id, 'fee_amount' ) > 0 ) ) {
		return 'preventivo';
	}
	return 'fisso';
}

function info_candidature_aperte( $id ) {
	// 1.10.1: con la survey su talent valgono tutte le offerte aperte, senza la spunta della singola offerta
	$talent = function_exists( 'info_candidature_su_talent' ) && info_candidature_su_talent();
	// 1.12.0: gli annunci dell'app si candidano nell'app, mai dalla survey
	if ( 'app' === (string) info_get( $id, 'fonte' ) && '' !== (string) info_get( $id, 'app_url' ) ) {
		return false;
	}
	return ( $talent || (bool) info_get( $id, 'candidatura_sito' ) ) && ! info_chiusa( $id ) && 'publish' === get_post_status( $id );
}

/* ─── Normalizzazione ─── */

/** Username da handle o link: «@Sara.Prova», «instagram.com/sara.prova/» → «sara.prova». */
function info_username( $v ) {
	$v = trim( strtolower( (string) $v ) );
	if ( preg_match( '#(?:instagram\.com|tiktok\.com|youtube\.com)/(?:@)?([a-z0-9._-]+)#', $v, $m ) ) {
		$v = $m[1];
	}
	$v = ltrim( $v, '@' );
	return preg_match( '/^[a-z0-9._-]{2,40}$/', $v ) ? $v : '';
}
/** Numeri scritti come «12,4k», «12.400», «1,2 mln» → intero. */
function info_numero( $v ) {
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
	if ( $molt > 1 ) {
		$v = str_replace( ',', '.', $v );
	} else {
		$v = str_replace( array( '.', ',' ), array( '', '.' ), $v );
	}
	return is_numeric( $v ) ? (int) round( (float) $v * $molt ) : null;
}
function info_telefono( $v ) {
	$d = preg_replace( '/\D/', '', (string) $v );
	if ( 0 === strpos( $d, '0039' ) ) {
		$d = substr( $d, 4 );
	} elseif ( 0 === strpos( $d, '39' ) && strlen( $d ) >= 11 ) {
		$d = substr( $d, 2 );
	}
	return strlen( $d ) >= 8 ? '+39' . $d : '';
}
function info_eta( $data ) {
	$t = strtotime( (string) $data );
	if ( ! $t ) {
		return null;
	}
	$n = new DateTime( gmdate( 'Y-m-d', $t ) );
	return (int) $n->diff( new DateTime( current_time( 'Y-m-d' ) ) )->y;
}

/* ─── Controllo dei campi ─── */

/** Restituisce array( dati, errori ). $o = offerta. */
function info_valida_candidatura( $in, $o ) {
	$s    = info_scelte();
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
		$n = isset( $in[ $k ] ) ? info_numero( $in[ $k ] ) : null;
		return null === $n ? null : max( 0, min( 1000000, $n ) );
	};
	$canali = array_values( array_intersect( isset( $in['canali'] ) ? (array) $in['canali'] : array(), array( 'instagram', 'tiktok', 'youtube' ) ) );
	$mod    = info_modalita( $o->ID );
	$d      = array(
		// A
		'nome'            => $txt( 'nome', 80 ),
		'cognome'         => $txt( 'cognome', 80 ),
		'nome_arte'       => $txt( 'nome_arte', 80 ),
		'email'           => strtolower( sanitize_email( $txt( 'email', 254 ) ) ),
		'telefono'        => info_telefono( $txt( 'telefono', 30 ) ),
		'citta'           => $txt( 'citta', 80 ),
		'provincia'       => strtoupper( preg_replace( '/[^A-Za-z]/', '', $txt( 'provincia', 2 ) ) ),
		'data_nascita'    => preg_match( '/^\d{4}-\d{2}-\d{2}$/', $txt( 'data_nascita', 10 ) ) ? $txt( 'data_nascita', 10 ) : '',
		'canali'          => $canali,
		'ig'              => info_username( $txt( 'ig', 120 ) ),
		'ig_follower'     => isset( $in['ig_follower'] ) ? info_numero( $in['ig_follower'] ) : null,
		'tt'              => info_username( $txt( 'tt', 120 ) ),
		'tt_follower'     => isset( $in['tt_follower'] ) ? info_numero( $in['tt_follower'] ) : null,
		'yt'              => esc_url_raw( $txt( 'yt', 200 ) ),
		'yt_iscritti'     => isset( $in['yt_iscritti'] ) ? info_numero( $in['yt_iscritti'] ) : null,
		'views_medie'     => isset( $in['views_medie'] ) ? info_numero( $in['views_medie'] ) : null,
		'er'              => isset( $in['er'] ) && '' !== $in['er'] && is_numeric( str_replace( ',', '.', (string) $in['er'] ) ) ? min( 100, max( 0, (float) str_replace( ',', '.', (string) $in['er'] ) ) ) : null,
		'categoria'       => isset( info_categorie()[ $txt( 'categoria', 20 ) ] ) ? $txt( 'categoria', 20 ) : '',
		'categoria2'      => isset( info_categorie()[ $txt( 'categoria2', 20 ) ] ) ? $txt( 'categoria2', 20 ) : '',
		'pubblico_italia' => $sc( 'pubblico_italia', 'pubblico_italia' ),
		'pubblico_eta'    => $sc( 'pubblico_eta', 'pubblico_eta' ),
		'pubblico_genere' => $sc( 'pubblico_genere', 'pubblico_genere' ),
		'contenuti'       => array_slice( array_values( array_filter( array_map( 'esc_url_raw', preg_split( '/\s+/', $area( 'contenuti', 800 ) ) ) ) ), 0, 3 ),
		'insight'         => esc_url_raw( $txt( 'insight', 300 ) ),
		// B
		'prezzo_reel'     => $eur( 'prezzo_reel' ),
		'prezzo_stories'  => $eur( 'prezzo_stories' ),
		'prezzo_post'     => $eur( 'prezzo_post' ),
		'prezzo_ugc'      => $eur( 'prezzo_ugc' ),
		'prezzo_diritti'  => $eur( 'prezzo_diritti' ),
		'cambio_merce'    => $sc( 'cambio_merce', 'cambio_merce' ),
		'fatturazione'    => $sc( 'fatturazione', 'fatturazione' ),
		// C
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
		// D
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
	$minima = max( 18, (int) info_get( $o->ID, 'eta_minima', 18 ) );
	$eta    = info_eta( $d['data_nascita'] );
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
	if ( info_get( $o->ID, 'periodo' ) && '' === $d['periodo_ok'] ) {
		$err['periodo_ok'] = 'Dicci se sei disponibile nel periodo indicato.';
	}
	if ( '' === $d['settore'] ) {
		$err['settore'] = 'Dicci se hai già lavorato con brand di questo settore.';
	}
	if ( '' === $d['esclusive'] ) {
		$err['esclusive'] = 'Dicci se hai esclusive in corso.';
	}
	if ( info_get( $o->ID, 'delicato' ) && ! $d['approvazione'] ) {
		$err['approvazione'] = 'Per questa offerta i contenuti vanno approvati prima della pubblicazione e segnalati con #adv.';
	}
	foreach ( array( 1, 2 ) as $n ) {
		if ( info_get( $o->ID, 'domanda_' . $n ) && '' === $d[ 'risposta_' . $n ] ) {
			$err[ 'risposta_' . $n ] = 'Rispondi alla domanda del brand.';
		}
	}
	if ( ! $d['consenso_privacy'] ) {
		$err['consenso_privacy'] = 'Per candidarti serve il consenso al trattamento dei dati.';
	}
	return array( $d, $err );
}

/* ─── Scheda del creator: niente doppioni ─── */

/** Cerca la scheda: username Instagram, poi TikTok, poi email, poi telefono. Restituisce array( id, dubbio ). */
function info_trova_profilo( $d ) {
	$trovati = array();
	foreach ( array( 'ig' => '_infp_ig', 'tt' => '_infp_tt', 'email' => '_infp_email', 'telefono' => '_infp_tel' ) as $k => $meta ) {
		if ( '' === $d[ $k ] ) {
			continue;
		}
		$ids = get_posts( array( 'post_type' => INFO_PROF, 'post_status' => 'private', 'numberposts' => 2, 'fields' => 'ids', 'meta_key' => $meta, 'meta_value' => $d[ $k ] ) ); // phpcs:ignore WordPress.DB.SlowDBQuery
		foreach ( $ids as $i ) {
			$trovati[ $i ] = true;
		}
	}
	$ids = array_keys( $trovati );
	return array( $ids ? (int) $ids[0] : 0, count( $ids ) > 1 );
}

/** Crea o aggiorna la scheda con A, B e i consensi. */
function info_salva_profilo( $d, $candidatura_id ) {
	list( $id, $dubbio ) = info_trova_profilo( $d );
	$titolo = trim( $d['nome'] . ' ' . $d['cognome'] ) . ( $d['ig'] ? ' (@' . $d['ig'] . ')' : ( $d['tt'] ? ' (@' . $d['tt'] . ' TikTok)' : '' ) );
	if ( ! $id ) {
		$id = wp_insert_post( array( 'post_type' => INFO_PROF, 'post_status' => 'private', 'post_title' => $titolo ) );
	} else {
		wp_update_post( array( 'ID' => $id, 'post_title' => $titolo ) );
	}
	if ( ! $id || is_wp_error( $id ) ) {
		return 0;
	}
	$campi = array_diff_key( $d, array_flip( array( 'modalita', 'accetta', 'controproposta', 'periodo_ok', 'settore', 'settore_quali', 'esclusive', 'esclusive_quali', 'approvazione', 'risposta_1', 'risposta_2' ) ) );
	update_post_meta( $id, '_infp_dati', $campi );
	update_post_meta( $id, '_infp_ig', $d['ig'] );
	update_post_meta( $id, '_infp_tt', $d['tt'] );
	update_post_meta( $id, '_infp_email', $d['email'] );
	update_post_meta( $id, '_infp_tel', $d['telefono'] );
	update_post_meta( $id, '_infp_aggiornato', current_time( 'mysql' ) );
	// consensi: un sì nuovo vale da subito; una casella lasciata vuota non toglie un sì dato prima (resta con la sua
	// data). Per revocare il creator ce lo chiede e lo togliamo a mano: così una ricandidatura non cancella nulla.
	$prima = (array) get_post_meta( $id, '_infp_consensi', true );
	$ora   = info_consensi( $d );
	foreach ( $ora as $k => $c ) {
		if ( ! $c['si'] && ! empty( $prima[ $k ]['si'] ) ) {
			$ora[ $k ] = $prima[ $k ];
		}
	}
	update_post_meta( $id, '_infp_consensi', $ora );
	if ( $dubbio ) {
		update_post_meta( $id, '_infp_dubbio', 'Username, email o telefono coincidono con più schede: controllare a mano.' );
	}
	add_post_meta( $id, '_infp_candidatura', (int) $candidatura_id );
	return (int) $id;
}

function info_consensi( $d ) {
	$quando = current_time( 'mysql' );
	$out    = array();
	foreach ( array( 'privacy', 'ricontatto', 'talent', 'sito', 'newsletter' ) as $k ) {
		$out[ $k ] = array( 'si' => (bool) $d[ 'consenso_' . $k ], 'quando' => $quando, 'informativa' => INFO_INFORMATIVA );
	}
	return $out;
}

/* ─── Ricezione ─── */

add_action(
	'rest_api_init',
	function () {
		register_rest_route( 'influencee-offerte/v1', '/candidatura', array( 'methods' => 'POST', 'permission_callback' => '__return_true', 'callback' => 'info_ricevi_candidatura' ) );
		register_rest_route( 'influencee-offerte/v1', '/ritorno', array( 'methods' => 'POST', 'permission_callback' => '__return_true', 'callback' => 'info_manda_ritorno' ) );
		register_rest_route( 'influencee-offerte/v1', '/profilo', array( 'methods' => 'POST', 'permission_callback' => '__return_true', 'callback' => 'info_leggi_ritorno' ) );
	}
);

function info_limite( $nome, $max ) {
	$ip  = isset( $_SERVER['REMOTE_ADDR'] ) ? (string) $_SERVER['REMOTE_ADDR'] : '';
	$key = 'info_' . $nome . '_' . md5( $ip );
	$n   = (int) get_transient( $key );
	if ( $n >= $max ) {
		return false;
	}
	set_transient( $key, $n + 1, HOUR_IN_SECONDS );
	return true;
}

function info_corpo( WP_REST_Request $req ) {
	$in = $req->get_json_params();
	return is_array( $in ) ? $in : (array) $req->get_body_params();
}

function info_ricevi_candidatura( WP_REST_Request $req ) {
	$in = info_corpo( $req );
	if ( ! empty( $in['website_hp'] ) || ( isset( $in['t0'] ) && time() - (int) $in['t0'] < 20 ) ) {
		return new WP_REST_Response( array( 'ok' => true ), 200 ); // risposta neutra ai robot
	}
	$o = isset( $in['offerta'] ) ? get_post( (int) $in['offerta'] ) : null;
	if ( ! $o || INFO_CPT !== $o->post_type || ! info_candidature_aperte( $o->ID ) ) {
		return new WP_REST_Response( array( 'ok' => false, 'errore' => 'Le candidature per questa offerta sono chiuse.' ), 410 );
	}
	if ( ! info_limite( 'cand', 8 ) ) {
		return new WP_REST_Response( array( 'ok' => false, 'errore' => 'Troppi invii ravvicinati: riprova tra un’ora o scrivici.' ), 429 );
	}
	list( $d, $err ) = info_valida_candidatura( $in, $o );
	if ( $err ) {
		return new WP_REST_Response( array( 'ok' => false, 'campi' => $err, 'errore' => reset( $err ) ), 422 );
	}
	$d['consensi'] = info_consensi( $d );
	$d['offerta']  = $o->ID;
	$d['ricevuta'] = current_time( 'mysql' );

	// una candidatura per creator e offerta: se c'è già, si aggiorna
	list( $pid ) = info_trova_profilo( $d );
	$esist       = $pid ? get_posts( array( 'post_type' => INFO_CAND, 'post_status' => 'private', 'post_parent' => $o->ID, 'numberposts' => 1, 'fields' => 'ids', 'meta_key' => '_infc_profilo', 'meta_value' => $pid ) ) : array(); // phpcs:ignore WordPress.DB.SlowDBQuery
	$titolo      = trim( $d['nome'] . ' ' . $d['cognome'] ) . ' → ' . get_the_title( $o );
	if ( $esist ) {
		$cid = (int) $esist[0];
		wp_update_post( array( 'ID' => $cid, 'post_title' => $titolo ) );
		add_post_meta( $cid, '_infc_storia', array( 'quando' => current_time( 'mysql' ), 'dati' => get_post_meta( $cid, '_infc_dati', true ) ) );
	} else {
		$cid = wp_insert_post( array( 'post_type' => INFO_CAND, 'post_status' => 'private', 'post_parent' => $o->ID, 'post_title' => $titolo ) );
	}
	if ( ! $cid || is_wp_error( $cid ) ) {
		return new WP_REST_Response( array( 'ok' => false, 'errore' => 'Non siamo riusciti a salvare la candidatura: riprova tra poco.' ), 500 );
	}
	update_post_meta( $cid, '_infc_dati', $d );
	update_post_meta( $cid, '_infc_stato', get_post_meta( $cid, '_infc_stato', true ) ? get_post_meta( $cid, '_infc_stato', true ) : 'nuova' );
	$pid = info_salva_profilo( $d, $cid );
	update_post_meta( $cid, '_infc_profilo', $pid );

	$esito = array( 'email' => info_email_conferma( $o, $d, (bool) $esist ) );
	// Dalla 1.5 i creator non si aggiungono più a una lista Brevo: chi chiede le offerte per email sta nell'archivio dell'app.
	update_post_meta( $cid, '_infc_esito', $esito );
	do_action( 'info_candidatura_ricevuta', $cid, $o->ID, $d );
	return new WP_REST_Response( array( 'ok' => true, 'aggiornata' => (bool) $esist ), 200 );
}

/** Email al creator: tono diretto, come le scriviamo a mano. */
function info_email_conferma( $o, $d, $aggiornata ) {
	$titolo = get_the_title( $o );
	$righe  = array(
		'Ciao ' . $d['nome'] . ',',
		$aggiornata ? 'abbiamo aggiornato la tua candidatura per «' . $titolo . '» con i dati nuovi.' : 'grazie, la tua candidatura per «' . $titolo . '» è arrivata.',
		'Adesso guardiamo il tuo profilo insieme alle altre candidature. Se sei tra i creator scelti ti scriviamo noi, anche su WhatsApp se ci hai dato il permesso.',
		'Intanto, se cambia qualcosa nei tuoi numeri o nei tuoi prezzi, puoi ricandidarti dalla stessa pagina: aggiorniamo la scheda senza duplicarla.',
		'A presto,',
		'il team di Influencee',
	);
	$url  = home_url( info_path( $o ) );
	$html = '<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#1d1d1f;max-width:560px">';
	foreach ( array_slice( $righe, 0, 4 ) as $r ) {
		$html .= '<p>' . esc_html( $r ) . '</p>';
	}
	$html .= '<p>' . esc_html( $righe[4] ) . '<br>' . esc_html( $righe[5] ) . '</p><p style="font-size:12px;color:#6b6b6b">L’offerta: <a href="' . esc_url( $url ) . '">' . esc_html( $url ) . '</a><br>Partidea SRL · Influencee</p></div>';
	$testo = implode( "\n\n", $righe ) . "\n\n" . $url;
	if ( function_exists( 'infc_manda_email' ) ) {
		$r = infc_manda_email( $d['email'], trim( $d['nome'] . ' ' . $d['cognome'] ), 'Candidatura ricevuta: ' . $titolo, $html, $testo, 'candidatura-creator' );
		return is_wp_error( $r ) ? 'errore' : (string) $r;
	}
	return wp_mail( $d['email'], 'Candidatura ricevuta: ' . $titolo, $html, array( 'Content-Type: text/html; charset=UTF-8' ) ) ? 'wp_mail' : 'errore';
}

/* ─── Chi torna: link via email che precompila A e B ─── */

function info_token( $pid ) {
	$dati = $pid . '.' . ( time() + DAY_IN_SECONDS );
	return rtrim( strtr( base64_encode( $dati ), '+/', '-_' ), '=' ) . '.' . rtrim( strtr( base64_encode( hash_hmac( 'sha256', $dati, wp_salt( 'auth' ) . '|info-ritorno', true ) ), '+/', '-_' ), '=' ); // phpcs:ignore
}
function info_token_profilo( $t ) {
	$p = explode( '.', (string) $t );
	if ( 2 !== count( $p ) ) {
		return 0;
	}
	$dati = (string) base64_decode( strtr( $p[0], '-_', '+/' ), true ); // phpcs:ignore
	$firma = rtrim( strtr( base64_encode( hash_hmac( 'sha256', $dati, wp_salt( 'auth' ) . '|info-ritorno', true ) ), '+/', '-_' ), '=' ); // phpcs:ignore
	$x    = explode( '.', $dati );
	if ( 2 !== count( $x ) || ! hash_equals( $firma, $p[1] ) || (int) $x[1] < time() ) {
		return 0;
	}
	return INFO_PROF === get_post_type( (int) $x[0] ) ? (int) $x[0] : 0;
}

/** Manda il link solo se l'email è già in archivio; la risposta è sempre la stessa, così non si scopre chi c'è. */
function info_manda_ritorno( WP_REST_Request $req ) {
	$in = info_corpo( $req );
	if ( ! info_limite( 'rit', 5 ) ) {
		return new WP_REST_Response( array( 'ok' => false, 'errore' => 'Troppe richieste: riprova tra un’ora.' ), 429 );
	}
	$email = strtolower( sanitize_email( isset( $in['email'] ) ? (string) $in['email'] : '' ) );
	$o     = isset( $in['offerta'] ) ? get_post( (int) $in['offerta'] ) : null;
	if ( is_email( $email ) && $o && INFO_CPT === $o->post_type ) {
		$ids = get_posts( array( 'post_type' => INFO_PROF, 'post_status' => 'private', 'numberposts' => 1, 'fields' => 'ids', 'meta_key' => '_infp_email', 'meta_value' => $email ) ); // phpcs:ignore WordPress.DB.SlowDBQuery
		if ( $ids ) {
			$link  = add_query_arg( 'ritorno', info_token( $ids[0] ), home_url( info_path( $o ) ) ) . '#candidati';
			$testo = "Ciao,\n\necco il link per candidarti a «" . get_the_title( $o ) . "» con i tuoi dati già compilati. Vale 24 ore.\n\n" . $link . "\n\nSe non l’hai chiesto tu, ignora questa email.\n\nIl team di Influencee";
			$html  = '<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#1d1d1f;max-width:560px"><p>Ciao,</p><p>ecco il link per candidarti a «' . esc_html( get_the_title( $o ) ) . '» con i tuoi dati già compilati. Vale 24 ore.</p><p><a href="' . esc_url( $link ) . '" style="display:inline-block;border-radius:999px;background:#1d1d1f;color:#fff;padding:12px 22px;font-weight:600;text-decoration:none">Apri il modulo compilato</a></p><p>Se non l’hai chiesto tu, ignora questa email.</p><p>Il team di Influencee</p></div>';
			if ( function_exists( 'infc_manda_email' ) ) {
				infc_manda_email( $email, '', 'Il tuo modulo già compilato', $html, $testo, 'candidatura-ritorno' );
			} else {
				wp_mail( $email, 'Il tuo modulo già compilato', $html, array( 'Content-Type: text/html; charset=UTF-8' ) );
			}
		}
	}
	return new WP_REST_Response( array( 'ok' => true, 'messaggio' => 'Se la tua email è nel nostro archivio, ti abbiamo appena scritto con il link.' ), 200 );
}

/**
 * Dal link personale della DEM (?c=…, 1.6): i campi li dà l'app, con la richiesta firmata dal server. L'app non manda
 * mai email, telefono, data di nascita né consensi: il creator li scrive di nuovo.
 */
function info_precompila_dall_app( $c ) {
	$end = function_exists( 'info_copia_endpoint' ) ? info_copia_endpoint() : '';
	if ( ! $end || strlen( info_app_candidature_secret() ) < 32 || '' === $c || strlen( $c ) > 600 ) {
		return null;
	}
	$end    = preg_replace( '#offerte/?$#', 'precompila/', $end );
	$query  = 'c=' . rawurlencode( $c );
	$quando = (string) time();
	$res    = wp_remote_get(
		$end . '?' . $query,
		array(
			'timeout'     => 8,
			'redirection' => 0,
			'headers'     => array( 'X-Influencee-Quando' => $quando, 'X-Influencee-Firma' => hash_hmac( 'sha256', $quando . '.' . $query, info_app_candidature_secret() ) ),
		)
	);
	if ( is_wp_error( $res ) || 200 !== (int) wp_remote_retrieve_response_code( $res ) ) {
		return null;
	}
	$j = json_decode( (string) wp_remote_retrieve_body( $res ), true );
	return is_array( $j ) && isset( $j['campi'] ) && is_array( $j['campi'] ) ? $j['campi'] : null;
}

/** Dati per precompilare: solo con un link valido, e senza i consensi (si danno di nuovo ogni volta). */
function info_leggi_ritorno( WP_REST_Request $req ) {
	$in  = info_corpo( $req );
	if ( ! empty( $in['c'] ) ) {
		if ( ! info_limite( 'pre', 30 ) ) {
			return new WP_REST_Response( array( 'ok' => false, 'errore' => 'Troppe richieste: riprova tra un’ora.' ), 429 );
		}
		$campi = info_precompila_dall_app( sanitize_text_field( (string) $in['c'] ) );
		if ( null === $campi ) {
			return new WP_REST_Response( array( 'ok' => false, 'errore' => 'Il link è scaduto: compila il modulo, ci vuole poco.' ), 403 );
		}
		unset( $campi['email'], $campi['telefono'], $campi['data_nascita'] );
		return new WP_REST_Response( array( 'ok' => true, 'dati' => $campi ), 200 );
	}
	$pid = info_token_profilo( isset( $in['t'] ) ? (string) $in['t'] : '' );
	if ( ! $pid ) {
		return new WP_REST_Response( array( 'ok' => false, 'errore' => 'Il link è scaduto: chiedine uno nuovo.' ), 403 );
	}
	$d = (array) get_post_meta( $pid, '_infp_dati', true );
	foreach ( array_keys( $d ) as $k ) {
		if ( 0 === strpos( $k, 'consenso_' ) || 'consensi' === $k ) {
			unset( $d[ $k ] );
		}
	}
	return new WP_REST_Response( array( 'ok' => true, 'dati' => $d ), 200 );
}

/* ─── Campi dell'offerta per la candidatura (usati dal pannello e da MCP) ─── */

function info_campi_candidatura() {
	return array( 'candidatura_sito', 'preventivo', 'categoria', 'periodo', 'delicato', 'eta_minima', 'domanda_1', 'domanda_2' );
}

/** Salva i campi del riquadro (anche da MCP, senza nonce: lì passa da info_salva_offerta). */
function info_salva_campi_candidatura( $id, $in ) {
	$txt = function ( $k, $n ) use ( $in ) {
		return isset( $in[ $k ] ) ? mb_substr( sanitize_text_field( (string) $in[ $k ] ), 0, $n ) : '';
	};
	$val = array(
		'candidatura_sito' => empty( $in['candidatura_sito'] ) ? '' : '1',
		'preventivo'       => empty( $in['preventivo'] ) ? '' : '1',
		'categoria'        => isset( info_categorie()[ $txt( 'categoria', 20 ) ] ) ? $txt( 'categoria', 20 ) : '',
		'periodo'          => $txt( 'periodo', 60 ),
		'delicato'         => empty( $in['delicato'] ) ? '' : '1',
		'eta_minima'       => isset( $in['eta_minima'] ) && is_numeric( $in['eta_minima'] ) ? (string) max( 18, min( 30, (int) $in['eta_minima'] ) ) : '18',
		'domanda_1'        => $txt( 'domanda_1', 200 ),
		'domanda_2'        => $txt( 'domanda_2', 200 ),
	);
	foreach ( $val as $k => $v ) {
		if ( '' === $v ) {
			delete_post_meta( $id, '_info_' . $k );
		} else {
			update_post_meta( $id, '_info_' . $k, $v );
		}
	}
}

/* ─── Impostazioni del plugin per le candidature ─── */

function info_impostazioni() {
	$s = get_option( 'info_candidature', array() );
	return wp_parse_args( is_array( $s ) ? $s : array(), array( 'brevo_lista_creator' => 0, 'privacy_url' => '/privacy-policy/', 'app_candidature' => '' ) );
}
