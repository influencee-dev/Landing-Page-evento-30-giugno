<?php
/**
 * Guscio delle pagine di talent (dalla 1.2): testata e piede del prototipo, contenuto degli shortcode del plugin.
 */

defined( 'ABSPATH' ) || exit;

$itcm_quale = itcm_pagina_del_guscio();
$itcm_conf  = itcm_pagine_guscio();
?><!doctype html>
<html <?php language_attributes(); ?>>
<head>
<meta charset="<?php bloginfo( 'charset' ); ?>">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<?php wp_head(); ?>
</head>
<body <?php body_class( 'itcm-guscio' ); ?>>
<?php
wp_body_open();
echo itcm_barra(); // phpcs:ignore WordPress.Security.EscapeOutput
echo '<main id="itcm-main" class="itcm">';
if ( 'home' === $itcm_quale ) {
	echo do_shortcode( '[talent_roster]' ); // phpcs:ignore WordPress.Security.EscapeOutput
} else {
	$itcm_testa = $itcm_conf[ $itcm_quale ] ?? null;
	if ( $itcm_testa ) {
		echo itcm_hero( $itcm_testa[0], $itcm_testa[1], $itcm_testa[2] ); // phpcs:ignore WordPress.Security.EscapeOutput
		echo '<section class="sec grey"><div class="wrap">';
	}
	while ( have_posts() ) {
		the_post();
		echo do_shortcode( (string) get_post_field( 'post_content', get_the_ID() ) ); // phpcs:ignore WordPress.Security.EscapeOutput
	}
	if ( $itcm_testa ) {
		echo '</div></section>';
	}
}
echo '</main>';
?>
<footer class="piede"><div class="wrap">talent.influencee.it · il roster premium di Influencee · Partidea SRL · <a href="https://influencee.it/privacy-policy/">Privacy</a></div></footer>
<?php wp_footer(); ?>
</body>
</html>
