<?php
/** Ruolo «Sales Influencee»: vede solo il back office. Anche gli amministratori hanno il permesso. */

defined( 'ABSPATH' ) || exit;

function itbo_attiva() {
	add_role( 'influencee_sales', 'Sales Influencee', array( 'read' => true, ITBO_CAP => true ) );
	$admin = get_role( 'administrator' );
	if ( $admin ) {
		$admin->add_cap( ITBO_CAP );
	}
}

function itbo_disattiva() {
	$admin = get_role( 'administrator' );
	if ( $admin ) {
		$admin->remove_cap( ITBO_CAP );
	}
	remove_role( 'influencee_sales' );
}
