<?php
/**
 * Profili dei creator iscritti all'app (app.influencee.it) nelle pagine categoria e città.
 *
 * L'app manda, firmato, il profilo di chi ha dato il consenso «Il mio profilo su influencee.it»
 * (piano docs/plans/2026-12-16-profili-sul-sito.md nel repository dell'app):
 *   POST /wp-json/influencee-pagine/v1/profili
 *   intestazioni X-Influencee-Quando (secondi) e X-Influencee-Firma = HMAC-SHA256 di «quando.corpo»
 *   {"azione":"salva","profilo":{…}} → crea o aggiorna il post "creator", pubblicato; risponde {"id": …}
 *   {"azione":"togli","app_id":"…"}   → il post passa in bozza e il suo indirizzo fa 301 alla città
 *
 * Il segreto è lo stesso delle candidature: costante INFLUENCEE_CANDIDATURE_SECRET in wp-config.php
 * o, se manca, il campo «Segreto dell'app» in Impostazioni → Influencee Tools. Mai nel codice.
 * Si salvano solo i campi del consenso: nome, @username e link, città, categoria, fascia di follower
 * (non il numero), foto (scaricata nella libreria media, niente hotlink), bio già pulita dall'app.
 */

defined( 'ABSPATH' ) || exit;

/** Categoria dell'app → termine creator_category del sito (quelli che le pagine categoria leggono, src/influencee/v2/data.ts). */
function infp_app_categorie() {
	return array(
		'animali'           => 'pets',
		'pets-and-animals'  => 'pets',
		'arte'              => 'artist',
		'beauty'            => 'beauty',
		'benessere'         => 'health',
		'health-and-fitness' => 'fitness',
		'casa'              => 'design',
		'cucina'            => 'food',
		'famiglia'          => 'mom',
		'parenting'         => 'mom',
		'fashion'           => 'fashion',
		'moda'              => 'fashion',
		'finanza'           => 'finanza',
		'fitness'           => 'fitness',
		'gaming'            => 'gaming',
		'intrattenimento'   => 'comic',
		'libri'             => 'cultura',
		'lifestyle'         => 'lifestyle',
		'luxury'            => 'luxury',
		'motori'            => 'motori',
		'musica'            => 'music',
		'tecnologia'        => 'tech',
		'travel'            => 'travel',
		'viaggi'            => 'travel',
		'working-online'    => 'entrepreneur',
	);
}

function infp_app_segreto() {
	if ( defined( 'INFLUENCEE_CANDIDATURE_SECRET' ) && strlen( (string) INFLUENCEE_CANDIDATURE_SECRET ) >= 32 ) {
		return (string) INFLUENCEE_CANDIDATURE_SECRET;
	}
	$s = (string) get_option( 'infp_app_segreto', '' );
	return strlen( $s ) >= 32 ? $s : '';
}

/** Firma valida e non più vecchia di 5 minuti. */
function infp_app_firma_ok( WP_REST_Request $req ) {
	$segreto = infp_app_segreto();
	$quando  = (string) $req->get_header( 'x_influencee_quando' );
	$firma   = (string) $req->get_header( 'x_influencee_firma' );
	if ( '' === $segreto || ! ctype_digit( $quando ) || abs( time() - (int) $quando ) > 300 || '' === $firma ) {
		return false;
	}
	return hash_equals( hash_hmac( 'sha256', $quando . '.' . $req->get_body(), $segreto ), $firma );
}

add_action(
	'rest_api_init',
	function () {
		register_rest_route(
			'influencee-pagine/v1',
			'/profili',
			array(
				'methods'             => 'POST',
				'permission_callback' => function ( $req ) {
					return infp_app_firma_ok( $req ) ? true : new WP_Error( 'infp_firma', 'Firma non valida', array( 'status' => 401 ) );
				},
				'callback'            => 'infp_app_ricevi',
			)
		);
	}
);

function infp_app_errore( $testo, $stato = 400 ) {
	return new WP_REST_Response( array( 'errore' => $testo ), $stato );
}

function infp_app_ricevi( WP_REST_Request $req ) {
	$dati = json_decode( $req->get_body(), true );
	if ( ! is_array( $dati ) || empty( $dati['azione'] ) ) {
		return infp_app_errore( 'Corpo non valido' );
	}
	if ( ! post_type_exists( 'creator' ) ) {
		return infp_app_errore( 'Tipo di contenuto creator mancante', 500 );
	}
	if ( 'togli' === $dati['azione'] ) {
		$tolti = infp_app_togli( isset( $dati['app_id'] ) ? (string) $dati['app_id'] : '' );
		return new WP_REST_Response( array( 'tolti' => $tolti ), 200 );
	}
	if ( 'salva' === $dati['azione'] && isset( $dati['profilo'] ) && is_array( $dati['profilo'] ) ) {
		$esito = infp_app_salva( $dati['profilo'] );
		return is_wp_error( $esito ) ? infp_app_errore( $esito->get_error_message() ) : new WP_REST_Response( array( 'id' => $esito ), 200 );
	}
	return infp_app_errore( 'Azione sconosciuta' );
}

function infp_app_valido_id( $id ) {
	return (bool) preg_match( '/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/', $id );
}

/** Post del profilo per app_id, in qualunque stato. */
function infp_app_post( $app_id ) {
	$p = get_posts(
		array(
			'post_type'        => 'creator',
			'post_status'      => array( 'publish', 'draft', 'pending', 'private' ),
			'numberposts'      => 1,
			'meta_key'         => '_inf_app_id',
			'meta_value'       => $app_id,
			'suppress_filters' => true,
		)
	);
	return $p ? $p[0] : null;
}

/** Profilo vecchio dello stesso creator (stesso @username Instagram in un campo del post): si aggiorna, l'indirizzo resta. */
function infp_app_post_vecchio( $username ) {
	if ( ! preg_match( '/^[A-Za-z0-9._]{2,30}$/', $username ) ) {
		return null;
	}
	foreach ( array( $username, '@' . $username ) as $valore ) {
		$p = get_posts(
			array(
				'post_type'        => 'creator',
				'post_status'      => 'publish',
				'numberposts'      => 1,
				'suppress_filters' => true,
				'meta_query'       => array(
					array( 'value' => $valore, 'compare' => '=' ),
					array( 'key' => '_inf_app_id', 'compare' => 'NOT EXISTS' ),
				),
			)
		);
		if ( $p ) {
			return $p[0];
		}
	}
	return null;
}

function infp_app_testo( $p, $campo, $max = 200 ) {
	return isset( $p[ $campo ] ) && is_scalar( $p[ $campo ] ) ? mb_substr( sanitize_text_field( (string) $p[ $campo ] ), 0, $max ) : '';
}

function infp_app_salva( $p ) {
	$app_id = infp_app_testo( $p, 'app_id', 36 );
	$nome   = infp_app_testo( $p, 'nome', 120 );
	if ( ! infp_app_valido_id( $app_id ) || '' === $nome ) {
		return new WP_Error( 'infp_dati', 'app_id o nome mancanti' );
	}
	$canali = array();
	foreach ( isset( $p['canali'] ) && is_array( $p['canali'] ) ? $p['canali'] : array() as $c ) {
		$piattaforma = is_array( $c ) ? infp_app_testo( $c, 'piattaforma', 20 ) : '';
		$username    = is_array( $c ) ? ltrim( infp_app_testo( $c, 'username', 60 ), '@' ) : '';
		$url         = is_array( $c ) && isset( $c['url'] ) ? esc_url_raw( (string) $c['url'], array( 'https' ) ) : '';
		if ( in_array( $piattaforma, array( 'instagram', 'tiktok', 'youtube' ), true ) && preg_match( '/^[A-Za-z0-9._-]{2,60}$/', $username ) && $url ) {
			$canali[] = array( 'piattaforma' => $piattaforma, 'username' => $username, 'url' => $url, 'fascia' => infp_app_testo( $c, 'fascia', 60 ) );
		}
	}
	if ( ! $canali ) {
		return new WP_Error( 'infp_dati', 'Nessun canale valido' );
	}
	$instagram = '';
	foreach ( $canali as $c ) {
		if ( 'instagram' === $c['piattaforma'] ) {
			$instagram = $c['username'];
			break;
		}
	}
	$bio  = isset( $p['bio'] ) && is_string( $p['bio'] ) ? mb_substr( sanitize_textarea_field( $p['bio'] ), 0, 600 ) : '';
	$post = infp_app_post( $app_id );
	if ( ! $post && $instagram ) {
		$post = infp_app_post_vecchio( $instagram );
	}
	$campi = array(
		'post_type'    => 'creator',
		'post_status'  => 'publish',
		'post_title'   => $nome,
		'post_content' => $bio ? wpautop( esc_html( $bio ) ) : '',
		'post_excerpt' => $bio,
	);
	if ( $post ) {
		$campi['ID'] = $post->ID;
		$id          = wp_update_post( wp_slash( $campi ), true );
	} else {
		$campi['post_name'] = sanitize_title( $nome . '-' . ( $instagram ? $instagram : $canali[0]['username'] ) );
		$id                 = wp_insert_post( wp_slash( $campi ), true );
	}
	if ( is_wp_error( $id ) ) {
		return $id;
	}
	$codice = infp_app_testo( $p, 'fascia_codice', 10 );
	update_post_meta( $id, '_inf_app_id', $app_id );
	update_post_meta( $id, '_inf_ordine', isset( $p['ordine'] ) ? max( 0, (int) $p['ordine'] ) : 0 );
	update_post_meta( $id, '_inf_fascia', infp_app_testo( $p, 'fascia', 60 ) );
	update_post_meta( $id, '_inf_fascia_codice', in_array( $codice, array( 'nano', 'micro', 'mid', 'macro', 'mega' ), true ) ? $codice : '' );
	update_post_meta( $id, '_inf_canali', $canali );
	update_post_meta( $id, '_inf_aggiornato', time() );
	delete_post_meta( $id, '_inf_tolto' );
	if ( $instagram ) {
		update_post_meta( $id, 'inf_instagram', $instagram );
	}
	infp_app_termini( $id, $p );
	infp_app_foto( $id, isset( $p['foto'] ) ? (string) $p['foto'] : '', infp_app_testo( $p, 'foto_hash', 64 ), $nome );
	if ( function_exists( 'inft_forget_creators' ) ) {
		inft_forget_creators( $id );
	} else {
		update_option( 'inft_creators_ver', (string) time(), false );
	}
	return $id;
}

/** Città, regione e categoria: i termini che le pagine del sito leggono, creati se mancano. */
function infp_app_termini( $id, $p ) {
	$dati    = function_exists( 'inft_profile_data' ) ? inft_profile_data() : array();
	$citta   = infp_app_testo( $p, 'citta', 80 );
	$regione = trim( explode( '/', infp_app_testo( $p, 'regione', 80 ) )[0] ); // «Valle d'Aosta/Vallée d'Aoste» → «Valle d'Aosta»
	if ( $citta ) {
		$slug = '';
		foreach ( isset( $dati['cities'] ) ? $dati['cities'] : array() as $chiave => $c ) {
			if ( isset( $c['name'] ) && 0 === strcasecmp( remove_accents( $c['name'] ), remove_accents( $citta ) ) ) {
				$slug = $chiave; // la città ha una pagina: stesso slug della pagina
				break;
			}
		}
		$t = $slug ? get_term_by( 'slug', $slug, 'creator_city' ) : get_term_by( 'name', $citta, 'creator_city' );
		if ( ! $t ) {
			$nuovo = wp_insert_term( $citta, 'creator_city', array( 'slug' => $slug ? $slug : sanitize_title( $citta ) ) );
			$t     = is_wp_error( $nuovo ) ? null : get_term( $nuovo['term_id'], 'creator_city' );
		}
		if ( $t ) {
			wp_set_object_terms( $id, array( (int) $t->term_id ), 'creator_city' );
		}
	}
	if ( $regione ) {
		$slug = sanitize_title( $regione );
		$t    = get_term_by( 'slug', $slug, 'creator_region' );
		if ( ! $t ) {
			$nuovo = wp_insert_term( $regione, 'creator_region', array( 'slug' => $slug ) );
			$t     = is_wp_error( $nuovo ) ? null : get_term( $nuovo['term_id'], 'creator_region' );
		}
		if ( $t ) {
			wp_set_object_terms( $id, array( (int) $t->term_id ), 'creator_region' );
		}
	}
	$mappa = infp_app_categorie();
	$cat   = infp_app_testo( $p, 'categoria', 60 );
	if ( $cat ) {
		$slug = isset( $mappa[ $cat ] ) ? $mappa[ $cat ] : sanitize_title( $cat );
		$t    = get_term_by( 'slug', $slug, 'creator_category' );
		if ( ! $t ) {
			$nome  = isset( $dati['cats'][ $slug ]['name'] ) ? $dati['cats'][ $slug ]['name'] : ucfirst( $slug );
			$nuovo = wp_insert_term( $nome, 'creator_category', array( 'slug' => $slug ) );
			$t     = is_wp_error( $nuovo ) ? null : get_term( $nuovo['term_id'], 'creator_category' );
		}
		if ( $t ) {
			wp_set_object_terms( $id, array( (int) $t->term_id ), 'creator_category' );
		}
	}
}

/** Foto scaricata nella libreria media solo se cambiata (hash dell'app); la vecchia si cancella. */
function infp_app_foto( $id, $url, $hash, $nome ) {
	if ( ! $url || ! $hash || get_post_meta( $id, '_inf_foto_hash', true ) === $hash ) {
		return;
	}
	if ( 'https' !== wp_parse_url( $url, PHP_URL_SCHEME ) ) {
		return;
	}
	require_once ABSPATH . 'wp-admin/includes/file.php';
	require_once ABSPATH . 'wp-admin/includes/media.php';
	require_once ABSPATH . 'wp-admin/includes/image.php';
	$tmp = download_url( $url, 20 ); // wp_safe_remote_get: niente indirizzi interni
	if ( is_wp_error( $tmp ) ) {
		return;
	}
	$file = array( 'name' => sanitize_file_name( sanitize_title( $nome ) . '-' . substr( $hash, 0, 8 ) . '.webp' ), 'tmp_name' => $tmp );
	$tipo = wp_check_filetype_and_ext( $tmp, $file['name'] );
	if ( empty( $tipo['type'] ) || 0 !== strpos( $tipo['type'], 'image/' ) ) {
		wp_delete_file( $tmp );
		return;
	}
	$foto = media_handle_sideload( $file, $id, $nome );
	if ( is_wp_error( $foto ) ) {
		wp_delete_file( $tmp );
		return;
	}
	$vecchia = (int) get_post_meta( $id, '_inf_foto_id', true );
	set_post_thumbnail( $id, $foto );
	update_post_meta( $id, '_inf_foto_id', $foto );
	update_post_meta( $id, '_inf_foto_hash', $hash );
	if ( $vecchia && $vecchia !== $foto ) {
		wp_delete_attachment( $vecchia, true );
	}
}

/** Il profilo va in bozza (resta in WordPress, l'app può rimandarlo); l'indirizzo fa 301 alla città. */
function infp_app_togli( $app_id ) {
	if ( ! infp_app_valido_id( $app_id ) ) {
		return 0;
	}
	$post = infp_app_post( $app_id );
	if ( ! $post ) {
		return 0;
	}
	update_post_meta( $post->ID, '_inf_tolto', time() );
	if ( 'publish' === $post->post_status ) {
		wp_update_post( array( 'ID' => $post->ID, 'post_status' => 'draft' ) );
	}
	if ( function_exists( 'inft_forget_creators' ) ) {
		inft_forget_creators( $post->ID );
	} else {
		update_option( 'inft_creators_ver', (string) time(), false );
	}
	do_action( 'litespeed_purge_url', get_permalink( $post ) );
	return 1;
}

/** Dove manda un profilo tolto: pagina della città, se no della regione, se no della categoria, se no l'elenco. */
function infp_app_destinazione( $post ) {
	$dati = function_exists( 'inft_profile_data' ) ? inft_profile_data() : array();
	foreach ( array( array( 'creator_city', 'cities' ), array( 'creator_region', 'regions' ), array( 'creator_category', 'cats' ) ) as $coppia ) {
		$t = get_the_terms( $post->ID, $coppia[0] );
		if ( is_array( $t ) && $t && isset( $dati[ $coppia[1] ][ $t[0]->slug ]['url'] ) ) {
			return home_url( $dati[ $coppia[1] ][ $t[0]->slug ]['url'] );
		}
	}
	return home_url( '/influencer-italiani/' );
}

add_action(
	'template_redirect',
	function () {
		$path = (string) wp_parse_url( isset( $_SERVER['REQUEST_URI'] ) ? wp_unslash( $_SERVER['REQUEST_URI'] ) : '', PHP_URL_PATH );
		if ( ! preg_match( '#^/creator/([^/]+)/?$#', $path, $m ) ) {
			return;
		}
		$p = get_posts(
			array(
				'post_type'        => 'creator',
				'name'             => sanitize_title( $m[1] ),
				'post_status'      => 'draft',
				'numberposts'      => 1,
				'meta_key'         => '_inf_tolto',
				'suppress_filters' => true,
			)
		);
		if ( $p ) {
			wp_safe_redirect( infp_app_destinazione( $p[0] ), 301, 'Influencee Pagine' );
			exit;
		}
	},
	1
);

/** Campo per il segreto, se non è in wp-config.php. */
add_filter(
	'inft_settings_sanitize',
	function ( $out, $in ) {
		if ( isset( $in['app_segreto'] ) && '' !== trim( (string) $in['app_segreto'] ) ) {
			update_option( 'infp_app_segreto', trim( sanitize_text_field( (string) $in['app_segreto'] ) ), false );
		}
		return $out;
	},
	20,
	2
);

add_action(
	'inft_settings_sections',
	function () {
		$da_config = defined( 'INFLUENCEE_CANDIDATURE_SECRET' ) && strlen( (string) INFLUENCEE_CANDIDATURE_SECRET ) >= 32;
		?>
		<h2>Profili dall'app</h2>
		<p class="description">L'app manda i profili dei creator che hanno dato il consenso a comparire su influencee.it. Arrivano pubblicati, prima dei profili vecchi, e tornano in bozza (con 301 alla città) quando il creator revoca il consenso.</p>
		<?php if ( $da_config ) : ?>
			<p>Segreto: preso da <code>INFLUENCEE_CANDIDATURE_SECRET</code> in wp-config.php.</p>
		<?php else : ?>
			<p><label>Segreto dell'app (lo stesso di <code>SITO_CANDIDATURE_SECRET</code>, almeno 32 caratteri)<br>
			<input type="password" name="inft_settings[app_segreto]" value="" autocomplete="new-password" class="regular-text" placeholder="<?php echo infp_app_segreto() ? 'impostato: lascia vuoto per non cambiarlo' : 'non impostato'; ?>"></label></p>
		<?php endif; ?>
		<?php
	}
);
