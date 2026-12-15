<?php
/**
 * Tipo di contenuto "creator" e tassonomie città, regione e categoria.
 *
 * Fino a novembre 2026 li registrava il plugin Custom Post Type UI. Tolto quel plugin, i profili sono rimasti
 * nel database ma WordPress non li riconosceva più: liste vuote («Nuovi profili in arrivo»), /creator/<slug>/
 * finito su pagine di immagini o 404, /wp-json/wp/v2/creator sparito (dicembre 2026).
 * Da qui li registra il plugin Pagine, con gli stessi nomi e indirizzi di prima. Se Custom Post Type UI torna
 * attivo, comanda lui (si registra prima) e questo file non fa niente.
 */

defined( 'ABSPATH' ) || exit;

/** Basi degli indirizzi: le stesse di prima (/creator/<slug>/, /creator-city/<c>/, /creator-region/<r>/, /creator-cat/<c>/). */
function infp_creator_tassonomie() {
	return array(
		'creator_city'     => array( 'creator-city', 'Città', 'Città' ),
		'creator_region'   => array( 'creator-region', 'Regioni', 'Regione' ),
		'creator_category' => array( 'creator-cat', 'Categorie creator', 'Categoria creator' ),
	);
}

add_action(
	'init',
	function () {
		if ( ! post_type_exists( 'creator' ) ) {
			register_post_type(
				'creator',
				array(
					'labels'              => array(
						'name'          => 'Creator',
						'singular_name' => 'Creator',
						'add_new_item'  => 'Aggiungi creator',
						'edit_item'     => 'Modifica creator',
						'all_items'     => 'Tutti i creator',
						'search_items'  => 'Cerca creator',
					),
					'public'              => true,
					'publicly_queryable'  => true,
					'show_ui'             => true,
					'show_in_menu'        => true,
					'show_in_rest'        => false, // l'API pubblica mostrerebbe le bio intere, con i contatti
					'has_archive'         => false, // /creator/ fa 301 all'elenco /influencer-italiani/ (Core, seo-fix)
					'hierarchical'        => false,
					'exclude_from_search' => false,
					'menu_icon'           => 'dashicons-groups',
					'menu_position'       => 21,
					'rewrite'             => array( 'slug' => 'creator', 'with_front' => false ),
					'supports'            => array( 'title', 'editor', 'thumbnail', 'excerpt', 'custom-fields', 'revisions' ),
					'taxonomies'          => array_keys( infp_creator_tassonomie() ),
				)
			);
		}
		foreach ( infp_creator_tassonomie() as $tax => $t ) {
			if ( taxonomy_exists( $tax ) ) {
				register_taxonomy_for_object_type( $tax, 'creator' );
				continue;
			}
			register_taxonomy(
				$tax,
				array( 'creator' ),
				array(
					'labels'            => array( 'name' => $t[1], 'singular_name' => $t[2] ),
					'public'            => true,
					'hierarchical'      => false,
					'show_ui'           => true,
					'show_admin_column' => true,
					'show_in_rest'      => true,
					'rewrite'           => array( 'slug' => $t[0], 'with_front' => false ),
				)
			);
		}
	},
	20 // dopo Custom Post Type UI (priorità 10): se c'è, vale la sua registrazione
);

/**
 * Una volta per versione: indirizzi /creator/… ricostruiti e liste dei creator ricalcolate
 * (le liste vuote erano salvate per un giorno).
 */
add_action(
	'init',
	function () {
		if ( get_option( 'infp_creator_tipo_ver' ) === INFP_VERSION ) {
			return;
		}
		update_option( 'infp_creator_tipo_ver', INFP_VERSION, false );
		update_option( 'inft_creators_ver', (string) time(), false );
		delete_transient( 'inft_igm_creators' );
		flush_rewrite_rules( false );
		do_action( 'litespeed_purge_all' );
	},
	99
);
