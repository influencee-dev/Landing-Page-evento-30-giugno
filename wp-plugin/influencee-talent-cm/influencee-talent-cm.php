<?php
/**
 * Plugin Name:       Influencee Talent · Centri media
 * Description:       La survey di candidatura alle offerte di lavoro e l'area dei centri media su talent.influencee.it: roster, pagina del creator, iscrizione con tre campi, accesso con link via email, selezione, richiesta, documento per il cliente, «Le mie richieste». I dati stanno nell'app Influencee; il sito non va su Google.
 * Version:           1.9.1
 * Requires at least: 6.4
 * Requires PHP:      8.0
 * Author:            Partidea SRL
 * Text Domain:       influencee-talent-cm
 *
 * Configurazione in wp-config.php (mai nel database):
 *   define( 'INFLUENCEE_TALENT_FEED_KEY', '…' );                         // = TALENT_FEED_KEY dell'app
 *   define( 'INFLUENCEE_TALENT_APP', 'https://app.influencee.it/talent/' ); // facoltativo
 * Shortcode per le pagine del tema: [talent_roster] [talent_accesso] [talent_selezione] [talent_mie_richieste]
 * [talent_candidatura] (dalla 1.1: la survey di un'offerta, /candidati/?o=<id>).
 * La pagina di un creator è /creator/<id>/. Dalla 1.0.1 le pagine si creano da sole se mancano. Dalla 1.2 home e
 * pagine del plugin hanno l'aspetto del prototipo «Talent Influencee» (guscio proprio, testata scura): includes/aspetto.php.
 */

defined( 'ABSPATH' ) || exit;

define( 'ITCM_VERSION', '1.9.1' );
define( 'ITCM_URL', plugin_dir_url( __FILE__ ) );
define( 'ITCM_DIR', plugin_dir_path( __FILE__ ) );
define( 'ITCM_CONSENSO', '2026-11' );

require_once ITCM_DIR . 'includes/app.php';
require_once ITCM_DIR . 'includes/locali.php';
require_once ITCM_DIR . 'includes/notifiche.php';
require_once ITCM_DIR . 'includes/posta.php';
require_once ITCM_DIR . 'includes/kit.php';
require_once ITCM_DIR . 'includes/aspetto.php';
require_once ITCM_DIR . 'includes/accesso.php';
require_once ITCM_DIR . 'includes/roster.php';
require_once ITCM_DIR . 'includes/selezione.php';
require_once ITCM_DIR . 'includes/pagine.php';
require_once ITCM_DIR . 'includes/candidature.php';

register_activation_hook(
	__FILE__,
	function () {
		add_role( 'centro_media', 'Centro media', array( 'read' => true ) );
		itcm_regole();
		flush_rewrite_rules();
	}
);
register_deactivation_hook( __FILE__, 'flush_rewrite_rules' );

/* Talent non va su Google (decisione del 29/11/2026). */
add_filter(
	'wp_robots',
	function ( $robots ) {
		$robots['noindex']  = true;
		$robots['nofollow'] = true;
		return $robots;
	}
);
add_action(
	'send_headers',
	function () {
		header( 'X-Robots-Tag: noindex, nofollow', true );
	}
);
/* I centri media non vedono la barra né il pannello di WordPress. */
add_action(
	'after_setup_theme',
	function () {
		if ( current_user_can( 'centro_media' ) && ! current_user_can( 'edit_posts' ) ) {
			show_admin_bar( false );
		}
	}
);
add_action(
	'admin_init',
	function () {
		if ( ! wp_doing_ajax() && current_user_can( 'centro_media' ) && ! current_user_can( 'edit_posts' ) ) {
			wp_safe_redirect( home_url( '/' ) );
			exit;
		}
	}
);
