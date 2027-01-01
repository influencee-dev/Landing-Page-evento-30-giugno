<?php
/**
 * Plugin Name:       Influencee Talent · Back office
 * Description:       Il back office della sales su talent.influencee.it: candidature delle offerte, scelta, finale, stella, media kit fatto a mano e scheda per influencee.it. Legge e scrive tutto nell'app Influencee: qui non si copia niente.
 * Version:           1.8.0
 * Requires at least: 6.4
 * Requires PHP:      8.0
 * Author:            Partidea SRL
 * Text Domain:       influencee-talent-bo
 *
 * Configurazione in wp-config.php (mai nel database):
 *   define( 'INFLUENCEE_TALENT_BO_KEY', '…' );                                  // = TALENT_BACKOFFICE_KEY dell'app
 *   define( 'INFLUENCEE_TALENT_BO_APP', 'https://app.influencee.it/talent/api/' ); // facoltativo
 */

defined( 'ABSPATH' ) || exit;

define( 'ITBO_VERSION', '1.8.0' );
define( 'ITBO_CAP', 'influencee_back_office' );
define( 'ITBO_URL', plugin_dir_url( __FILE__ ) );

require_once __DIR__ . '/includes/app.php';
require_once __DIR__ . '/includes/ruolo.php';
require_once __DIR__ . '/includes/azioni.php';
require_once __DIR__ . '/includes/pagine.php';
require_once __DIR__ . '/includes/roster.php';
require_once __DIR__ . '/includes/dem.php';
require_once __DIR__ . '/includes/offerta-nuova.php';
require_once __DIR__ . '/includes/richieste.php';

register_activation_hook( __FILE__, 'itbo_attiva' );
register_deactivation_hook( __FILE__, 'itbo_disattiva' );
