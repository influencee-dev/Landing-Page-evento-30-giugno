<?php
/**
 * Dalla 1.0.1: le pagine dell'area dei centri media si creano da sole se mancano (una volta per versione),
 * già pubblicate, con lo shortcode dentro. Una pagina che esiste già con lo stesso indirizzo non si tocca.
 */

defined( 'ABSPATH' ) || exit;

function itcm_pagine_previste() {
	return array(
		'accesso'          => array( 'Accesso', '[talent_accesso]' ),
		'creator-roster'   => array( 'Creator', '[talent_roster]' ),
		'selezione'        => array( 'La tua selezione', '[talent_selezione]' ),
		'le-mie-richieste' => array( 'Le mie richieste', '[talent_mie_richieste]' ),
		'candidati'        => array( 'Candidati', '[talent_candidatura]' ),
	);
}

function itcm_crea_pagine() {
	$create = 0;
	foreach ( itcm_pagine_previste() as $slug => $pagina ) {
		if ( get_page_by_path( $slug, OBJECT, 'page' ) ) {
			continue;
		}
		$id = wp_insert_post(
			array(
				'post_type'    => 'page',
				'post_status'  => 'publish',
				'post_name'    => $slug,
				'post_title'   => $pagina[0],
				'post_content' => '<!-- wp:shortcode -->' . $pagina[1] . '<!-- /wp:shortcode -->',
			),
			true
		);
		if ( ! is_wp_error( $id ) ) {
			++$create;
		}
	}
	return $create;
}

add_action(
	'admin_init',
	function () {
		if ( get_option( 'itcm_pagine_create' ) === ITCM_VERSION || ! current_user_can( 'publish_pages' ) ) {
			return;
		}
		itcm_crea_pagine();
		itcm_regole();
		flush_rewrite_rules();
		update_option( 'itcm_pagine_create', ITCM_VERSION, false );
	}
);
