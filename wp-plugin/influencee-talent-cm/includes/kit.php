<?php
/**
 * Media Kit dei talent di WordPress (dalla 1.6, decisione di Giorgia del 03/12/2026): una pagina standard, uguale per
 * tutti, con lo schema del media kit di app.influencee.it e lo stile di talent. Sezioni, nell'ordine dell'app:
 * testata (foto, nome, dati al, tipo, città, categoria, bio, numeri per piattaforma), numeri in evidenza, contenuti
 * migliori, di cosa parla, chi lo segue, brand, formati di collaborazione, contatto tramite Influencee.
 * Ogni sezione compare solo se ha dati. Mai email o telefoni del talent: si contatta sempre tramite Influencee.
 *
 * I dati stanno nei campi del talent (riquadro «Media Kit» nella modifica del talent, o REST), una riga per voce con
 * le parti separate da «|». Esempi nel riquadro.
 */

defined( 'ABSPATH' ) || exit;

/** I campi del Media Kit: chiave => array( etichetta, aiuto ). */
function itcm_campi_kit() {
	return array(
		'tipo'          => array( 'Tipo', 'Influencer, UGC creator…' ),
		'foto'          => array( 'Foto (indirizzo)', 'Solo se non c’è l’immagine in evidenza.' ),
		'kit_dati_al'   => array( 'Dati al', 'Per esempio 17 novembre 2026.' ),
		'kit_fonte'     => array( 'Fonte dei dati', 'Per esempio Instagram Insights e TikTok Studio.' ),
		'kit_numeri'    => array( 'Numeri per piattaforma', "Una riga per piattaforma: piattaforma | @profilo | numero | etichetta | dettaglio ; dettaglio\nInstagram | @giuly.tastytravels | 30.799 | follower | 93,9% pubblico italiano ; +5.369 follower in 90 giorni" ),
		'kit_evidenza'  => array( 'Numeri in evidenza', "Una riga per numero: valore | spiegazione\n3,5 Mln | visualizzazioni in 90 giorni" ),
		'kit_contenuti' => array( 'Contenuti migliori', "Una riga per contenuto: titolo | numeri | link | immagine\nReel «Sveglia» | 65K like | https://www.instagram.com/reel/… | https://…/ig1.webp" ),
		'kit_temi'      => array( 'Di cosa parla', "Una riga per tema: tema | descrizione\nGameplay | Serie complete al 100%, in video o in live." ),
		'kit_pubblico'  => array( 'Chi lo segue', "Una riga per voce: genere|eta|paese|citta | nome | percentuale, oppure nota | testo\ngenere | Donne | 69,6\neta | 25-34 | 15,6\npaese | Italia | 93,9\nnota | Follower di Instagram, dati al 17 novembre 2026." ),
		'kit_brand'     => array( 'Brand', "Una riga per brand: brand | descrizione\nTemu | Collaborazione continuativa, tre campagne di reel." ),
		'kit_formati'   => array( 'Formati di collaborazione', "Una riga per formato: formato | descrizione\nVideo per Instagram e TikTok | Reel verticali pubblicati sui suoi canali." ),
	);
}

add_action(
	'init',
	function () {
		foreach ( array_merge( array_keys( itcm_campi_kit() ), array( 'kit_token' ) ) as $k ) { // kit_token: il codice del link da girare
			register_post_meta(
				ITCM_TALENT,
				'itcm_' . $k,
				array(
					'type'              => 'string',
					'single'            => true,
					'show_in_rest'      => true,
					'sanitize_callback' => 'sanitize_textarea_field',
					'auth_callback'     => function () {
						return current_user_can( 'edit_posts' );
					},
				)
			);
		}
	},
	11
);

/* Riquadro «Media Kit» nella modifica del talent. */
add_action(
	'add_meta_boxes_' . ITCM_TALENT,
	function () {
		add_meta_box(
			'itcm_kit',
			'Media Kit (pagina standard su talent)',
			function ( $post ) {
				wp_nonce_field( 'itcm_kit', 'itcm_kit_nonce' );
				echo '<p>La foto è l’immagine in evidenza. Ogni sezione compare solo se è compilata. Niente email o telefoni: i centri media contattano sempre Influencee.</p>';
				foreach ( itcm_campi_kit() as $k => $c ) {
					$v     = (string) get_post_meta( $post->ID, 'itcm_' . $k, true );
					$righe = false !== strpos( $c[1], "\n" );
					echo '<p><label for="itcm_' . esc_attr( $k ) . '"><strong>' . esc_html( $c[0] ) . '</strong></label><br>';
					echo $righe ? '<textarea class="widefat" rows="5" id="itcm_' . esc_attr( $k ) . '" name="itcm_kit[' . esc_attr( $k ) . ']">' . esc_textarea( $v ) . '</textarea>'
						: '<input class="widefat" id="itcm_' . esc_attr( $k ) . '" name="itcm_kit[' . esc_attr( $k ) . ']" value="' . esc_attr( $v ) . '">'; // phpcs:ignore WordPress.Security.EscapeOutput
					echo '<span class="description" style="white-space:pre-line">' . esc_html( $c[1] ) . '</span></p>';
				}
			},
			ITCM_TALENT,
			'normal'
		);
	}
);

add_action(
	'save_post_' . ITCM_TALENT,
	function ( $id ) {
		if ( ! isset( $_POST['itcm_kit_nonce'] ) || ! wp_verify_nonce( sanitize_text_field( wp_unslash( $_POST['itcm_kit_nonce'] ) ), 'itcm_kit' ) || ! current_user_can( 'edit_post', $id ) ) {
			return;
		}
		$in = isset( $_POST['itcm_kit'] ) ? (array) wp_unslash( $_POST['itcm_kit'] ) : array(); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput
		foreach ( array_keys( itcm_campi_kit() ) as $k ) {
			if ( isset( $in[ $k ] ) ) {
				update_post_meta( $id, 'itcm_' . $k, sanitize_textarea_field( (string) $in[ $k ] ) );
			}
		}
	}
);

/** Le righe di un campo, ognuna divisa in parti sul «|». */
function itcm_righe( $testo ) {
	$out = array();
	foreach ( preg_split( '/\r\n|\r|\n/', (string) $testo ) as $riga ) {
		$riga = trim( $riga );
		if ( '' !== $riga ) {
			$out[] = array_map( 'trim', explode( '|', $riga ) );
		}
	}
	return $out;
}

/** Percentuale scritta all'italiana («69,6») in numero da 0 a 100. */
function itcm_quota( $s ) {
	return max( 0, min( 100, (float) str_replace( array( '%', ',' ), array( '', '.' ), (string) $s ) ) );
}

function itcm_link_sicuro( $u ) {
	$u = esc_url( (string) $u, array( 'https', 'http' ) );
	return $u;
}

function itcm_barre( $voci ) {
	$h = '<div class="kit-barre">';
	foreach ( $voci as $v ) {
		$q  = itcm_quota( $v[1] ?? '' );
		$h .= '<div class="kit-barra"><span>' . esc_html( (string) $v[0] ) . '</span><span class="kit-fondo"><span style="width:' . esc_attr( (string) $q ) . '%"></span></span><b>' . esc_html( (string) ( $v[1] ?? '' ) ) . '%</b></div>';
	}
	return $h . '</div>';
}

/** La pagina del Media Kit di un talent di WordPress. */
function itcm_pagina_kit( $c, $pubblico = false ) {
	$pid  = (int) $c['post_id'];
	$m    = function ( $k ) use ( $pid ) {
		return (string) get_post_meta( $pid, 'itcm_' . $k, true );
	};
	$id   = (string) $c['id'];
	$nome = (string) $c['nome'];
	$tipo = $m( 'tipo' );
	$al   = $m( 'kit_dati_al' );

	/* testata */
	$chips = '';
	foreach ( array_filter( array( $tipo, (string) ( $c['categoria_testo'] ?? '' ), (string) ( $c['citta'] ?? '' ) ) ) as $t ) {
		$chips .= '<span class="kit-chip">' . esc_html( $t ) . '</span>';
	}
	$contatta = esc_url( home_url( '/kit/' . itcm_kit_token( $pid ) . '/contatta/' ) );
	$h  = '<section class="hero kit-hero"><div class="wrap">' . ( $pubblico ? '<p class="kit-marchio">talent<i>.</i>influencee</p>' : '<a class="back" href="' . esc_url( home_url( '/creator/' . $id . '/' ) ) . '">← Scheda di ' . esc_html( $nome ) . '</a>' );
	$h .= '<div class="kit-testa"><span class="kit-foto" style="background:' . esc_attr( itcm_gradiente( $id ) ) . '">' . itcm_avatar( $c ) . '</span><div class="kit-chi">';
	$h .= '<p class="eyebrow"><i></i>Media Kit' . ( $al ? ' · dati al ' . esc_html( $al ) : '' ) . '</p>';
	$h .= '<h1>' . esc_html( $nome ) . ( ! empty( $c['validato'] ) ? ' <i class="stella" title="Validato dal nostro team">★</i>' : '' ) . '</h1>';
	$h .= $chips ? '<div class="kit-chips">' . $chips . '</div>' : '';
	$h .= ! empty( $c['bio'] ) ? '<p class="lead">' . esc_html( (string) $c['bio'] ) . '</p>' : '';
	$h .= '<div class="hero-acts">' . ( $pubblico ? '<a class="btn acid" href="' . $contatta . '">Lavora con ' . esc_html( $nome ) . '</a>' : '<button type="button" class="btn acid" data-itcm-aggiungi="' . esc_attr( $id ) . '" data-nome="' . esc_attr( $nome ) . '">+ Aggiungi alla selezione</button>' ) . '<button type="button" class="btn line" onclick="window.print()">Scarica in PDF</button></div>';
	$h .= '</div></div>';

	/* numeri per piattaforma: quelli del Media Kit o, se mancano, i follower del roster */
	$numeri = itcm_righe( $m( 'kit_numeri' ) );
	if ( ! $numeri ) {
		foreach ( (array) $c['canali'] as $k ) {
			if ( (int) $k['follower'] > 0 ) {
				$numeri[] = array( ucfirst( (string) $k['piattaforma'] ), '@' . $k['username'], number_format_i18n( (int) $k['follower'] ), 'follower' );
			}
		}
	}
	if ( $numeri ) {
		$h .= '<div class="kit-piatt">';
		foreach ( $numeri as $n ) {
			$h .= '<div class="kit-p"><span class="kit-p-nome">' . esc_html( $n[0] ) . ( ! empty( $n[1] ) ? ' · ' . esc_html( $n[1] ) : '' ) . '</span><b>' . esc_html( $n[2] ?? '' ) . '</b><span>' . esc_html( $n[3] ?? '' ) . '</span>';
			foreach ( array_filter( array_map( 'trim', explode( ';', (string) ( $n[4] ?? '' ) ) ) ) as $d ) {
				$h .= '<small>' . esc_html( $d ) . '</small>';
			}
			$h .= '</div>';
		}
		$h .= '</div>';
	}
	$h .= '</div></section>';

	/* numeri in evidenza */
	$ev = itcm_righe( $m( 'kit_evidenza' ) );
	if ( $ev ) {
		$h .= '<section class="sec"><div class="wrap"><p class="tag">In evidenza</p><div class="facts">';
		foreach ( array_slice( $ev, 0, 4 ) as $e ) {
			$h .= '<div><b>' . esc_html( $e[0] ) . '</b><span>' . esc_html( $e[1] ?? '' ) . '</span></div>';
		}
		$h .= '</div></div></section>';
	}

	/* contenuti migliori */
	$co = itcm_righe( $m( 'kit_contenuti' ) );
	if ( $co ) {
		$h .= '<section class="sec grey"><div class="wrap"><p class="tag">Contenuti</p><h2>I contenuti migliori</h2><div class="kit-cont">';
		foreach ( array_slice( $co, 0, 8 ) as $x ) {
			$link = itcm_link_sicuro( $x[2] ?? '' );
			$img  = itcm_link_sicuro( $x[3] ?? '' );
			$dove = preg_match( '/tiktok/i', $link ) ? 'TikTok' : ( preg_match( '/youtu/i', $link ) ? 'YouTube' : ( preg_match( '/instagram/i', $link ) ? 'Instagram' : 'il profilo' ) );
			$h   .= '<div class="kit-c">' . ( $img ? '<img src="' . $img . '" alt="' . esc_attr( $x[0] ) . '" loading="lazy">' : '<span class="kit-c-vuoto" aria-hidden="true">▶</span>' );
			$h   .= '<div><b>' . esc_html( $x[0] ) . '</b>' . ( ! empty( $x[1] ) ? '<span>' . esc_html( $x[1] ) . '</span>' : '' ) . ( $link ? '<a href="' . $link . '" target="_blank" rel="noopener noreferrer">Apri su ' . esc_html( $dove ) . ' ↗</a>' : '' ) . '</div></div>';
		}
		$h .= '</div></div></section>';
	}

	/* di cosa parla + chi lo segue */
	$temi = itcm_righe( $m( 'kit_temi' ) );
	$pub  = itcm_righe( $m( 'kit_pubblico' ) );
	if ( $temi || $pub ) {
		$h .= '<section class="sec"><div class="wrap kit-due">';
		if ( $temi ) {
			$h .= '<div><p class="tag">Di cosa parla</p><div class="kit-temi">';
			foreach ( $temi as $t ) {
				$h .= '<div><b>' . esc_html( $t[0] ) . '</b>' . ( ! empty( $t[1] ) ? '<span>' . esc_html( $t[1] ) . '</span>' : '' ) . '</div>';
			}
			$h .= '</div></div>';
		}
		if ( $pub ) {
			$gruppi = array( 'genere' => array(), 'eta' => array(), 'paese' => array(), 'citta' => array(), 'nota' => array() );
			foreach ( $pub as $p ) {
				$g = strtolower( str_replace( array( 'à', 'é' ), array( 'a', 'e' ), (string) $p[0] ) );
				if ( isset( $gruppi[ $g ] ) ) {
					$gruppi[ $g ][] = array_slice( $p, 1 );
				}
			}
			$h .= '<div><p class="tag">Chi lo segue</p>';
			foreach ( array( 'genere' => 'Genere', 'eta' => 'Fasce d’età', 'paese' => 'Paesi principali', 'citta' => 'Città principali' ) as $g => $titolo ) {
				$h .= $gruppi[ $g ] ? '<h3 class="kit-h3">' . esc_html( $titolo ) . '</h3>' . itcm_barre( $gruppi[ $g ] ) : '';
			}
			foreach ( $gruppi['nota'] as $n ) {
				$h .= '<p class="note">' . esc_html( $n[0] ?? '' ) . '</p>';
			}
			$h .= '</div>';
		}
		$h .= '</div></section>';
	}

	/* brand */
	$br = itcm_righe( $m( 'kit_brand' ) );
	if ( $br ) {
		$h .= '<section class="sec grey"><div class="wrap"><p class="tag">Brand</p><h2>Ha lavorato con</h2><div class="kit-brand">';
		foreach ( $br as $b ) {
			$h .= '<div><b>' . esc_html( $b[0] ) . '</b>' . ( ! empty( $b[1] ) ? '<span>' . esc_html( $b[1] ) . '</span>' : '' ) . '</div>';
		}
		$h .= '</div></div></section>';
	}

	/* formati */
	$fo = itcm_righe( $m( 'kit_formati' ) );
	if ( $fo ) {
		$h .= '<section class="sec"><div class="wrap"><p class="tag">Collaborazioni</p><h2>Come si può lavorare insieme</h2><div class="steps">';
		foreach ( $fo as $i => $f ) {
			$h .= '<div class="step"><b>' . ( $i + 1 ) . '</b><h3>' . esc_html( $f[0] ) . '</h3>' . ( ! empty( $f[1] ) ? '<p>' . esc_html( $f[1] ) . '</p>' : '' ) . '</div>';
		}
		$h .= '</div></div></section>';
	}

	$fonte = $m( 'kit_fonte' );
	$h    .= $pubblico
		? '<section class="band"><div class="wrap"><h2>Vuoi ' . esc_html( $nome ) . ' nella tua campagna? Scrivici: ti risponde un manager di Influencee.</h2><a class="btn" href="' . $contatta . '">Contatta Influencee</a></div></section>'
		: '<section class="band"><div class="wrap"><h2>Vuoi ' . esc_html( $nome ) . ' nella tua campagna? Aggiungilo alla selezione e mandaci la richiesta: ti risponde un manager di Influencee.</h2><a class="btn" href="' . esc_url( home_url( '/selezione/' ) ) . '">Vai alla selezione</a></div></section>';
	$h    .= '<section class="sec"><div class="wrap"><p class="note">' . esc_html( trim( ( $fonte ? 'Fonte: ' . $fonte . '. ' : '' ) . ( $al ? 'Dati al ' . $al . '. ' : '' ) . 'I contatti passano sempre da Influencee.' ) ) . '</p></div></section>';
	return $h;
}

/** Il guscio della pagina: con la barra di talent per chi è dentro, pulito (senza menu) per il link da girare. */
function itcm_guscio_kit( $c, $pubblico = false, $corpo = null ) {
	nocache_headers();
	header( 'X-Robots-Tag: noindex, nofollow' );
	echo '<!doctype html><html ' . get_language_attributes() . '><head><meta charset="' . esc_attr( get_bloginfo( 'charset' ) ) . '"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex,nofollow"><title>' . esc_html( (string) $c['nome'] ) . ' · Media Kit · Influencee</title>'; // phpcs:ignore WordPress.Security.EscapeOutput
	wp_head();
	echo '</head><body class="itcm-guscio itcm-kit' . ( $pubblico ? ' itcm-kit-pubblico' : '' ) . '">' . ( $pubblico ? '' : itcm_barra() ) . '<main class="itcm">' . ( null === $corpo ? itcm_pagina_kit( $c, $pubblico ) : $corpo ) . '</main><footer class="piede"><div class="wrap">Media Kit realizzato da Influencee · talent.influencee.it · Partidea SRL</div></footer>'; // phpcs:ignore WordPress.Security.EscapeOutput
	wp_footer();
	echo '</body></html>';
}

/*
 * Il Media Kit da girare (dalla 1.6, Giorgia 03/12/2026): ogni talent ha un link pulito, senza menu, che il talent
 * può far girare: talent.influencee.it/kit/<codice>/. Il codice non è l'id del roster, così il link non apre altro.
 * La CTA porta al modulo /kit/<codice>/contatta/: la richiesta arriva al team con il nome del talent e la fonte
 * «Media Kit condiviso», si salva in «Richieste dal roster» e si conta nelle richieste del talent.
 */
function itcm_kit_token( $post_id ) {
	$t = (string) get_post_meta( $post_id, 'itcm_kit_token', true );
	if ( ! preg_match( '/^[a-z0-9]{12}$/', $t ) ) {
		$t = strtolower( wp_generate_password( 12, false, false ) );
		update_post_meta( $post_id, 'itcm_kit_token', $t );
	}
	return $t;
}

function itcm_kit_link( $post_id ) {
	return home_url( '/kit/' . itcm_kit_token( $post_id ) . '/' );
}

add_action(
	'init',
	function () {
		add_rewrite_rule( '^kit/([a-z0-9]{12})/?$', 'index.php?itcm_kit_pub=$matches[1]', 'top' );
		add_rewrite_rule( '^kit/([a-z0-9]{12})/contatta/?$', 'index.php?itcm_kit_pub=$matches[1]&itcm_kit_contatta=1', 'top' );
		if ( get_option( 'itcm_regole_kit' ) !== ITCM_VERSION ) { // le regole nuove valgono subito, anche senza passare dalla bacheca
			flush_rewrite_rules( false );
			update_option( 'itcm_regole_kit', ITCM_VERSION );
		}
	},
	20
);
add_filter(
	'query_vars',
	function ( $v ) {
		$v[] = 'itcm_kit_pub';
		$v[] = 'itcm_kit_contatta';
		return $v;
	}
);

/** Il talent pubblicato con quel codice, nel formato del roster, o null. */
function itcm_talent_da_token( $t ) {
	$p = get_posts( array( 'post_type' => ITCM_TALENT, 'post_status' => 'publish', 'numberposts' => 1, 'meta_key' => 'itcm_kit_token', 'meta_value' => (string) $t ) ); // phpcs:ignore WordPress.DB.SlowDBQuery
	if ( ! $p ) {
		return null;
	}
	return itcm_talent_locale( (string) get_post_meta( $p[0]->ID, 'itcm_uuid', true ) );
}

add_action(
	'template_redirect',
	function () {
		$t = (string) get_query_var( 'itcm_kit_pub' );
		if ( ! $t ) {
			return;
		}
		$c = itcm_talent_da_token( $t );
		if ( ! $c ) {
			status_header( 404 );
			nocache_headers();
			wp_die( 'Questo Media Kit non è più disponibile.', 'Non trovato', array( 'response' => 404 ) );
		}
		if ( get_query_var( 'itcm_kit_contatta' ) ) {
			$msg = '';
			if ( 'POST' === ( $_SERVER['REQUEST_METHOD'] ?? '' ) && isset( $_POST['itcm_kit_contatta'] ) ) {
				$msg = check_admin_referer( 'itcm_kit_contatta_' . $t ) ? itcm_richiesta_da_kit( $c, wp_unslash( $_POST ) ) : 'Riprova.';
			}
			itcm_guscio_kit( $c, true, itcm_modulo_kit( $c, $t, $msg ) );
			exit;
		}
		if ( ! current_user_can( 'edit_posts' ) ) {
			itcm_conta( (int) $c['post_id'], 'kit_visite' );
		}
		itcm_guscio_kit( $c, true );
		exit;
	}
);

function itcm_modulo_kit( $c, $t, $msg ) {
	$nome = esc_html( (string) $c['nome'] );
	$h    = '<section class="hero"><div class="wrap"><a class="back" href="' . esc_url( home_url( '/kit/' . $t . '/' ) ) . '">← Media Kit di ' . $nome . '</a><h1>Lavora con ' . $nome . '</h1><p class="lead">Raccontaci la campagna: ti risponde un manager di Influencee entro 2 giorni lavorativi.</p></div></section>';
	$h   .= '<section class="sec"><div class="wrap">';
	if ( 'ok' === $msg ) {
		return $h . '<p class="itcm-msg" role="status">Grazie: abbiamo ricevuto la richiesta per ' . $nome . '. Ti scriviamo noi.</p></div></section>';
	}
	$u   = wp_get_current_user();
	$val = function ( $k, $d = '' ) {
		return esc_attr( isset( $_POST[ $k ] ) ? sanitize_text_field( wp_unslash( $_POST[ $k ] ) ) : $d ); // phpcs:ignore WordPress.Security.NonceVerification
	};
	$h  .= $msg ? '<p class="itcm-msg" role="status">' . esc_html( $msg ) . '</p>' : '';
	$h  .= '<form method="post" class="itcm-form">' . wp_nonce_field( 'itcm_kit_contatta_' . $t, '_wpnonce', true, false ) . '<input type="hidden" name="itcm_kit_contatta" value="1">';
	$h  .= '<p style="position:absolute;left:-9999px" aria-hidden="true"><label>Sito <input name="sito" tabindex="-1" autocomplete="off"></label></p>';
	$h  .= '<label>Nome <input name="nome" required maxlength="120" autocomplete="name" value="' . $val( 'nome', $u && $u->exists() ? $u->display_name : '' ) . '"></label>';
	$h  .= '<label>Azienda o centro media <input name="azienda" required maxlength="160" autocomplete="organization" value="' . $val( 'azienda' ) . '"></label>';
	$h  .= '<label>Email di lavoro <input type="email" name="email" required maxlength="254" autocomplete="email" value="' . $val( 'email', $u && $u->exists() ? $u->user_email : '' ) . '"></label>';
	$h  .= '<label>Telefono <input type="tel" name="telefono" required maxlength="30" autocomplete="tel" placeholder="+39 333 1234567" value="' . $val( 'telefono', $u && $u->exists() ? (string) get_user_meta( $u->ID, 'itcm_telefono', true ) : '' ) . '"></label>';
	$h  .= '<label>Obiettivo della campagna <input name="obiettivo" required maxlength="300" value="' . $val( 'obiettivo' ) . '"></label>';
	$h  .= '<label>Periodo <input name="periodo" maxlength="300" value="' . $val( 'periodo' ) . '"></label>';
	$h  .= '<label>Budget indicativo <input name="budget" maxlength="300" value="' . $val( 'budget' ) . '"></label>';
	$h  .= '<label>Contenuti che servono, o altro da dirci <input name="contenuti" maxlength="300" value="' . $val( 'contenuti' ) . '"></label>';
	$h  .= '<label class="itcm-check"><input type="checkbox" name="consenso" value="1" required><span>Acconsento all’uso dei miei dati per rispondere a questa richiesta (<a href="https://influencee.it/privacy-policy/" target="_blank" rel="noopener">informativa</a>).</span></label>';
	return $h . '<button type="submit" class="itcm-btn">Manda la richiesta</button></form></div></section>';
}

/** Salva la richiesta arrivata dal Media Kit condiviso: «ok» o il messaggio d'errore. */
function itcm_richiesta_da_kit( $c, $in ) {
	if ( ! empty( $in['sito'] ) ) {
		return 'ok'; // trappola per i robot: niente da salvare
	}
	if ( ! itcm_limite( 'kit', 5 ) ) {
		return 'Troppe richieste: riprova fra un’ora.';
	}
	$email = strtolower( sanitize_email( (string) ( $in['email'] ?? '' ) ) );
	$nome  = sanitize_text_field( (string) ( $in['nome'] ?? '' ) );
	$az    = sanitize_text_field( (string) ( $in['azienda'] ?? '' ) );
	if ( ! is_email( $email ) || ! $nome || ! $az ) {
		return 'Scrivi nome, azienda ed email valida.';
	}
	$tel = itcm_telefono( $in['telefono'] ?? '' );
	if ( '' === $tel ) {
		return 'Scrivi un numero di telefono valido: ci serve per ricontattarti.';
	}
	if ( empty( $in['consenso'] ) ) {
		return 'Per risponderti serve il consenso all’uso dei dati.';
	}
	$brief = array();
	foreach ( array( 'obiettivo', 'periodo', 'budget', 'contenuti' ) as $k ) {
		$brief[ $k ] = sanitize_text_field( (string) ( $in[ $k ] ?? '' ) );
	}
	$talent = html_entity_decode( (string) $c['nome'], ENT_QUOTES, 'UTF-8' );
	$testo  = "Richiesta arrivata dal Media Kit condiviso di {$talent}.\n\nObiettivo: {$brief['obiettivo']}\nPeriodo: {$brief['periodo']}\nBudget: {$brief['budget']}\nContenuti: {$brief['contenuti']}\n\nDa: {$nome} · {$az} <{$email}>\nTelefono: {$tel}";
	$rid    = wp_insert_post( array( 'post_type' => ITCM_RICHIESTA, 'post_status' => 'private', 'post_title' => 'Media Kit condiviso · ' . $az . ' · ' . $talent, 'post_content' => $testo ) );
	if ( ! $rid || is_wp_error( $rid ) ) {
		return 'Non è andata: riprova fra poco.';
	}
	update_post_meta( $rid, '_itcm_brief', $brief );
	update_post_meta( $rid, '_itcm_talent', array( (int) $c['post_id'] ) );
	update_post_meta( $rid, '_itcm_email', $email );
	update_post_meta( $rid, '_itcm_telefono', $tel );
	update_post_meta( $rid, '_itcm_nome', $nome );
	update_post_meta( $rid, '_itcm_azienda', $az );
	update_post_meta( $rid, '_itcm_fonte', 'media_kit_condiviso' );
	update_post_meta( $rid, '_itcm_consenso', ITCM_CONSENSO . ' · ' . current_time( 'mysql' ) );
	itcm_conta( (int) $c['post_id'], 'richieste' );
	itcm_conta( (int) $c['post_id'], 'richieste_kit' );
	$tandem = itcm_richiesta_a_tandem( array( 'rid' => $rid, 'fonte' => 'media_kit_condiviso', 'nome' => $nome, 'azienda' => $az, 'email' => $email, 'telefono' => $tel, 'brief' => $brief, 'talent' => array( $talent ), 'pagina' => itcm_kit_link( (int) $c['post_id'] ) ) );
	wp_mail( itcm_destinatari_richieste(), 'Richiesta dal Media Kit di ' . $talent . ': ' . $az, $testo . "\n\nTandem: {$tandem}\nLa trovi in talent › Talent del roster › Richieste dal roster: " . admin_url( 'post.php?post=' . (int) $rid . '&action=edit' ), array( 'Content-Type: text/plain; charset=UTF-8', 'Reply-To: ' . $email ) );
	return 'ok';
}

/* Il link da girare, nella modifica del talent e nella lista. */
add_action(
	'add_meta_boxes_' . ITCM_TALENT,
	function () {
		add_meta_box(
			'itcm_kit_link',
			'Media Kit da girare',
			function ( $post ) {
				if ( 'publish' !== $post->post_status ) {
					echo '<p>Il link compare quando il talent è pubblicato.</p>';
					return;
				}
				$l = itcm_kit_link( $post->ID );
				echo '<p>Il link pulito, senza menu, da mandare al talent: lo può far girare. Chi è interessato ci scrive dal Media Kit e la richiesta arriva con il suo nome.</p><p><input class="widefat" readonly value="' . esc_attr( $l ) . '" onclick="this.select()"></p><p><a href="' . esc_url( $l ) . '" target="_blank" rel="noopener">Apri il Media Kit</a></p>';
				echo '<p>Visite: <strong>' . (int) get_post_meta( $post->ID, '_itcm_kit_visite', true ) . '</strong> · richieste dal Media Kit: <strong>' . (int) get_post_meta( $post->ID, '_itcm_richieste_kit', true ) . '</strong></p>';
			},
			ITCM_TALENT,
			'side'
		);
	}
);

add_filter(
	'manage_' . ITCM_TALENT . '_posts_columns',
	function ( $col ) {
		$col['itcm_kit'] = 'Media Kit da girare';
		return $col;
	}
);
add_action(
	'manage_' . ITCM_TALENT . '_posts_custom_column',
	function ( $col, $id ) {
		if ( 'itcm_kit' === $col && 'publish' === get_post_status( $id ) ) {
			echo '<a href="' . esc_url( itcm_kit_link( $id ) ) . '" target="_blank" rel="noopener">Apri</a> · ' . (int) get_post_meta( $id, '_itcm_kit_visite', true ) . ' visite · ' . (int) get_post_meta( $id, '_itcm_richieste_kit', true ) . ' richieste';
		}
	},
	10,
	2
);

/* Il codice esiste da subito, anche per i talent creati via REST. */
add_action(
	'save_post_' . ITCM_TALENT,
	function ( $id ) {
		itcm_kit_token( $id );
	},
	20
);
