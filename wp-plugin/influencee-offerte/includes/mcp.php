<?php
/**
 * Strumenti MCP (server di Influencee Core, prefisso influencee/):
 * - influencee/offerta-salva        crea un'offerta in bozza dal brief del cliente, o la modifica; pubblicare
 *                                   richiede conferma e pubblica;
 * - influencee/offerte-candidature  per ogni offerta: candidature per stato, accetta/controproposta, consensi,
 *                                   mediane di follower e prezzi. Nessun dato personale: per quelli c'è il CSV.
 * Solo amministratori (inft_mcp_can); le scritture finiscono nel registro MCP di Core.
 */

defined( 'ABSPATH' ) || exit;

function info_mcp_salva( $in ) {
	if ( empty( $in['conferma'] ) ) {
		return new WP_Error( 'info_conferma', 'Serve conferma: true.' );
	}
	$id   = isset( $in['id'] ) ? (int) $in['id'] : 0;
	$post = $id ? get_post( $id ) : null;
	if ( $id && ( ! $post || INFO_CPT !== $post->post_type ) ) {
		return new WP_Error( 'info_offerta', 'Offerta non trovata: ' . $id );
	}
	$stato_ora = $post ? $post->post_status : 'draft';
	$pubblica  = isset( $in['stato'] ) && 'publish' === $in['stato'];
	if ( ( $pubblica || 'publish' === $stato_ora ) && empty( $in['pubblica'] ) ) {
		return new WP_Error( 'info_pubblica', 'Pubblicare un’offerta, o cambiarne una già pubblica, richiede anche pubblica: true.' );
	}
	if ( ! $post && empty( $in['titolo'] ) ) {
		return new WP_Error( 'info_titolo', 'Per un’offerta nuova serve il titolo.' );
	}
	$dati = array( 'post_type' => INFO_CPT, 'post_status' => $post ? $stato_ora : 'draft' );
	if ( $post ) {
		$dati['ID'] = $id;
	}
	if ( isset( $in['titolo'] ) ) {
		$dati['post_title'] = sanitize_text_field( $in['titolo'] );
	}
	if ( isset( $in['slug'] ) ) {
		$dati['post_name'] = sanitize_title( $in['slug'] );
	} elseif ( ! $post ) {
		$dati['post_name'] = sanitize_title( $in['titolo'] ); // le bozze hanno subito il loro indirizzo di anteprima
	}
	if ( isset( $in['brief'] ) ) {
		$dati['post_content'] = wp_kses_post( $in['brief'] );
	}
	$id = $post ? wp_update_post( wp_slash( $dati ), true ) : wp_insert_post( wp_slash( $dati ), true );
	if ( is_wp_error( $id ) ) {
		return $id;
	}
	// campi dell'offerta (gli stessi del riquadro «Dettagli»)
	$num = function ( $k, $max ) use ( $in ) {
		return isset( $in[ $k ] ) && is_numeric( $in[ $k ] ) ? (string) min( $max, max( 0, (float) $in[ $k ] ) ) : null;
	};
	$campi = array(
		'azienda'          => isset( $in['azienda'] ) ? sanitize_text_field( $in['azienda'] ) : null,
		'mostra_azienda'   => isset( $in['mostra_azienda'] ) ? ( $in['mostra_azienda'] ? '1' : '' ) : null,
		'kind'             => isset( $in['kind'] ) && isset( infn_tipi_offerta()[ $in['kind'] ] ) ? $in['kind'] : null,
		'fee_amount'       => $num( 'fee_amount', 1000000 ),
		'product_desc'     => isset( $in['product_desc'] ) ? sanitize_text_field( $in['product_desc'] ) : null,
		'product_value'    => $num( 'product_value', 1000000 ),
		'platforms'        => isset( $in['platforms'] ) ? array_values( array_intersect( (array) $in['platforms'], array_keys( infn_piattaforme() ) ) ) : null,
		'contenuto_qty'    => $num( 'contenuto_qty', 100 ),
		'contenuto_tipo'   => isset( $in['contenuto_tipo'] ) && isset( infn_tipi_contenuto()[ $in['contenuto_tipo'] ] ) ? $in['contenuto_tipo'] : null,
		'contenuto_giorni' => $num( 'contenuto_giorni', 365 ),
		'citta'            => isset( $in['citta'] ) ? sanitize_text_field( $in['citta'] ) : null,
		'apply_by'         => isset( $in['apply_by'] ) && preg_match( '/^\d{4}-\d{2}-\d{2}$/', $in['apply_by'] ) ? $in['apply_by'] : null,
		'max_creators'     => $num( 'max_creators', 500 ),
		'contatto_nome'    => isset( $in['contatto_nome'] ) ? sanitize_text_field( $in['contatto_nome'] ) : null,
		'contatto_email'   => isset( $in['contatto_email'] ) ? sanitize_email( $in['contatto_email'] ) : null,
		'note'             => isset( $in['note'] ) ? sanitize_textarea_field( $in['note'] ) : null,
	);
	foreach ( $campi as $k => $v ) {
		if ( null !== $v ) {
			update_post_meta( $id, '_info_' . $k, $v );
		}
	}
	if ( ! get_post_meta( $id, '_info_fonte', true ) ) {
		update_post_meta( $id, '_info_fonte', 'team' );
	}
	// riquadro «Candidatura sul sito»: acceso di default per le offerte nate da qui
	$cand = array();
	foreach ( info_campi_candidatura() as $k ) {
		$cand[ $k ] = array_key_exists( $k, $in ) ? $in[ $k ] : info_get( $id, $k, 'candidatura_sito' === $k && ! $post ? '1' : '' );
	}
	info_salva_campi_candidatura( $id, $cand );
	if ( $pubblica ) {
		$manca = array();
		foreach ( array( 'kind' => 'compenso', 'apply_by' => 'scadenza', 'platforms' => 'piattaforme' ) as $k => $l ) {
			if ( ! info_get( $id, $k ) ) {
				$manca[] = $l;
			}
		}
		if ( $manca ) {
			return new WP_Error( 'info_incompleta', 'Salvata in bozza (id ' . $id . ') ma non pubblicata: manca ' . implode( ', ', $manca ) . '.' );
		}
		wp_update_post( array( 'ID' => $id, 'post_status' => 'publish' ) );
	}
	if ( function_exists( 'inft_purge_cache' ) ) {
		inft_purge_cache();
	}
	$p = get_post( $id );
	return array(
		'id'                => $id,
		'stato'             => $p->post_status,
		'indirizzo'         => home_url( info_path( $p ) ),
		'modalita'          => info_modalita( $id ),
		'candidatura_sito'  => (bool) info_get( $id, 'candidatura_sito' ),
		'nota'              => 'publish' === $p->post_status ? 'Pubblicata.' : 'Bozza: la pagina la vede solo chi è entrato in WordPress, dallo stesso indirizzo.',
	);
}

/** Riepilogo senza dati personali. */
function info_mcp_riepilogo( $in ) {
	$q = array( 'post_type' => INFO_CPT, 'post_status' => array( 'publish', 'draft', 'pending' ), 'numberposts' => 50 );
	if ( ! empty( $in['id'] ) ) {
		$q['include'] = array( (int) $in['id'] );
	}
	$mediana = function ( $a ) {
		$a = array_values( array_filter( $a, 'is_numeric' ) );
		if ( ! $a ) {
			return null;
		}
		sort( $a );
		$n = count( $a );
		return $n % 2 ? $a[ ( $n - 1 ) / 2 ] : ( $a[ $n / 2 - 1 ] + $a[ $n / 2 ] ) / 2;
	};
	$out = array();
	foreach ( get_posts( $q ) as $o ) {
		$righe = get_posts( array( 'post_type' => INFO_CAND, 'post_status' => 'private', 'post_parent' => $o->ID, 'numberposts' => -1 ) );
		$st    = array();
		$acc   = array();
		$cons  = array( 'ricontatto' => 0, 'talent' => 0, 'sito' => 0, 'newsletter' => 0 );
		$num   = array( 'ig_follower' => array(), 'tt_follower' => array(), 'prezzo_reel' => array(), 'prezzo_stories' => array() );
		foreach ( $righe as $r ) {
			$d = (array) get_post_meta( $r->ID, '_infc_dati', true );
			$s = (string) get_post_meta( $r->ID, '_infc_stato', true );
			$st[ $s ? $s : 'nuova' ] = ( isset( $st[ $s ? $s : 'nuova' ] ) ? $st[ $s ? $s : 'nuova' ] : 0 ) + 1;
			if ( ! empty( $d['accetta'] ) ) {
				$acc[ $d['accetta'] ] = ( isset( $acc[ $d['accetta'] ] ) ? $acc[ $d['accetta'] ] : 0 ) + 1;
			}
			foreach ( $cons as $k => $v ) {
				$cons[ $k ] += empty( $d[ 'consenso_' . $k ] ) ? 0 : 1;
			}
			foreach ( $num as $k => $v ) {
				$num[ $k ][] = isset( $d[ $k ] ) ? $d[ $k ] : null;
			}
		}
		$out[] = array(
			'id'           => $o->ID,
			'titolo'       => get_the_title( $o ),
			'stato'        => $o->post_status,
			'chiusa'       => info_chiusa( $o->ID ),
			'candidature'  => count( $righe ),
			'per_stato'    => $st,
			'risposta'     => $acc,
			'consensi'     => $cons,
			'mediane'      => array_map( $mediana, $num ),
			'csv'          => 'Pannello › Offerte lavoro › Candidature › filtro per offerta › Scarica CSV',
		);
	}
	return array( 'offerte' => $out );
}

add_action(
	'wp_abilities_api_init',
	function () {
		if ( ! function_exists( 'wp_register_ability' ) || ! function_exists( 'inft_mcp_can' ) ) {
			return;
		}
		wp_register_ability(
			'influencee/offerta-salva',
			array(
				'label'               => 'Crea o modifica un’offerta di lavoro',
				'description'         => 'Senza id crea un’offerta in bozza con la candidatura sul sito accesa (modulo unico); con id la modifica (solo i campi indicati). «brief» è il testo dell’offerta in HTML, senza il nome del cliente se mostra_azienda è falso. kind: paid_fee (compenso in denaro), product_gifting (cambio merce), affiliate_commission. preventivo: true se il prezzo lo propone il creator. delicato: true per salute, integratori, alcol, finanza, istituzioni. periodo: es. «a gennaio 2027». domanda_1/2: fino a due domande del brand. Richiede conferma: true; pubblicare (stato: publish) o toccare un’offerta pubblica richiede anche pubblica: true.',
				'category'            => 'influencee',
				'input_schema'        => array(
					'type'                 => 'object',
					'properties'           => array(
						'id'               => array( 'type' => 'integer' ),
						'titolo'           => array( 'type' => 'string', 'maxLength' => 160 ),
						'slug'             => array( 'type' => 'string', 'pattern' => '^[a-z0-9-]+$' ),
						'brief'            => array( 'type' => 'string' ),
						'azienda'          => array( 'type' => 'string' ),
						'mostra_azienda'   => array( 'type' => 'boolean' ),
						'kind'             => array( 'type' => 'string', 'enum' => array( 'paid_fee', 'product_gifting', 'affiliate_commission' ) ),
						'fee_amount'       => array( 'type' => 'number' ),
						'product_desc'     => array( 'type' => 'string' ),
						'product_value'    => array( 'type' => 'number' ),
						'platforms'        => array( 'type' => 'array', 'items' => array( 'type' => 'string', 'enum' => array( 'instagram', 'tiktok', 'youtube' ) ) ),
						'contenuto_qty'    => array( 'type' => 'integer' ),
						'contenuto_tipo'   => array( 'type' => 'string', 'enum' => array( 'reel', 'post', 'story', 'video', 'short', 'live' ) ),
						'contenuto_giorni' => array( 'type' => 'integer' ),
						'citta'            => array( 'type' => 'string' ),
						'apply_by'         => array( 'type' => 'string', 'description' => 'AAAA-MM-GG' ),
						'max_creators'     => array( 'type' => 'integer' ),
						'contatto_nome'    => array( 'type' => 'string' ),
						'contatto_email'   => array( 'type' => 'string' ),
						'note'             => array( 'type' => 'string' ),
						'candidatura_sito' => array( 'type' => 'boolean' ),
						'preventivo'       => array( 'type' => 'boolean' ),
						'categoria'        => array( 'type' => 'string', 'enum' => array_keys( info_categorie() ) ),
						'periodo'          => array( 'type' => 'string', 'maxLength' => 60 ),
						'delicato'         => array( 'type' => 'boolean' ),
						'eta_minima'       => array( 'type' => 'integer', 'minimum' => 18, 'maximum' => 30 ),
						'domanda_1'        => array( 'type' => 'string', 'maxLength' => 200 ),
						'domanda_2'        => array( 'type' => 'string', 'maxLength' => 200 ),
						'stato'            => array( 'type' => 'string', 'enum' => array( 'draft', 'publish' ) ),
						'conferma'         => array( 'type' => 'boolean' ),
						'pubblica'         => array( 'type' => 'boolean' ),
					),
					'required'             => array( 'conferma' ),
					'additionalProperties' => false,
				),
				'execute_callback'    => function ( $in ) {
					$out = info_mcp_salva( (array) $in );
					if ( function_exists( 'inft_mcp_log' ) ) {
						$breve = (array) $in;
						if ( isset( $breve['brief'] ) ) {
							$breve['brief'] = '[' . strlen( (string) $breve['brief'] ) . ' caratteri]';
						}
						inft_mcp_log( 'influencee/offerta-salva', $breve, $out );
					}
					return $out;
				},
				'permission_callback' => 'inft_mcp_can',
				'meta'                => array( 'annotations' => array( 'readonly' => false, 'destructive' => false, 'idempotent' => false ), 'mcp' => array( 'public' => true ) ),
			)
		);
		wp_register_ability(
			'influencee/offerte-candidature',
			array(
				'label'               => 'Candidature alle offerte (riepilogo)',
				'description'         => 'Per ogni offerta: numero di candidature, per stato (nuova, scelta, riserva, scartata), chi accetta o fa una controproposta, consensi dati, mediane di follower e prezzi. Nessun dato personale: l’elenco completo si scarica in CSV dal pannello. Filtro facoltativo: id dell’offerta.',
				'category'            => 'influencee',
				'input_schema'        => array( 'type' => 'object', 'properties' => array( 'id' => array( 'type' => 'integer' ) ), 'additionalProperties' => false ),
				'execute_callback'    => function ( $in = array() ) {
					return info_mcp_riepilogo( (array) $in );
				},
				'permission_callback' => 'inft_mcp_can',
				'meta'                => array( 'annotations' => array( 'readonly' => true, 'destructive' => false, 'idempotent' => true ), 'mcp' => array( 'public' => true ) ),
			)
		);
	}
);
