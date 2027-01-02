<?php
/**
 * Contatti dei moduli del sito, raccolti anche dal Core come copia di sicurezza.
 * Tandem Forms resta attivo e continua a ricevere i moduli: il Core non lo sostituisce.
 *
 * Ogni <form data-tandem> del sito (preventivo, demo, selezione creator, guide, articoli, offerte di lavoro…)
 * all'invio manda i campi anche a POST /wp-json/influencee/v1/lead (lo fa assets/inft-track.js).
 * Qui il contatto:
 * 1. viene salvato in WordPress, nel menu «Contatti dal sito» (tipo di contenuto privato inft_lead);
 * 2. arriva per email al team (stesso indirizzo dell'avviso del preventivo, impostazioni Influencee),
 *    tranne per il calcolatore del preventivo, che ha già la sua email.
 * Protezioni: campo trappola per i robot, massimo 10 invii all'ora per indirizzo IP, niente doppioni
 * dello stesso modulo con la stessa email entro 10 minuti, campi e lunghezze limitati.
 */

defined( 'ABSPATH' ) || exit;

add_action(
	'init',
	function () {
		register_post_type(
			'inft_lead',
			array(
				'labels'              => array(
					'name'          => 'Contatti dal sito',
					'singular_name' => 'Contatto dal sito',
					'menu_name'     => 'Contatti dal sito',
					'all_items'     => 'Tutti i contatti',
					'edit_item'     => 'Contatto',
					'search_items'  => 'Cerca contatti',
					'not_found'     => 'Nessun contatto',
				),
				'public'              => false,
				'show_ui'             => true,
				'show_in_menu'        => true,
				'menu_position'       => 57,
				'menu_icon'           => 'dashicons-email-alt',
				'supports'            => array( 'title' ),
				'capability_type'     => 'post',
				'capabilities'        => array( 'create_posts' => 'do_not_allow' ),
				'map_meta_cap'        => true,
				'exclude_from_search' => true,
				'show_in_rest'        => false,
			)
		);
	}
);

/** Etichette leggibili dei campi più comuni dei moduli. */
function inft_lead_etichetta( $k ) {
	$e = array(
		'nome'               => 'Nome',
		'cognome'            => 'Cognome',
		'email'              => 'Email',
		'telefono'           => 'Telefono',
		'azienda'            => 'Azienda',
		'tipo_azienda'       => 'Tipo di azienda',
		'citta'              => 'Città',
		'budget'             => 'Budget',
		'risultato_tool'     => 'Richiesta',
		'messaggio'          => 'Messaggio',
		'consenso_marketing' => 'Consenso marketing',
	);
	return isset( $e[ $k ] ) ? $e[ $k ] : ucfirst( str_replace( '_', ' ', $k ) );
}

add_action(
	'rest_api_init',
	function () {
		register_rest_route(
			'influencee/v1',
			'/lead',
			array(
				'methods'             => 'POST',
				'permission_callback' => '__return_true', // modulo pubblico: limiti qui sotto
				'callback'            => 'inft_lead_ricevi',
			)
		);
	}
);

function inft_lead_ricevi( WP_REST_Request $req ) {
	$in = (array) $req->get_json_params();
	$f  = isset( $in['campi'] ) && is_array( $in['campi'] ) ? $in['campi'] : array();

	// campi puliti: al massimo 30, nomi semplici, testo fino a 1.000 caratteri
	$campi = array();
	foreach ( array_slice( $f, 0, 30, true ) as $k => $v ) {
		$k = substr( preg_replace( '/[^a-z0-9_]/', '', strtolower( (string) $k ) ), 0, 40 );
		if ( '' === $k || is_array( $v ) ) {
			continue;
		}
		$v = trim( mb_substr( sanitize_textarea_field( (string) $v ), 0, 1000 ) );
		if ( '' !== $v ) {
			$campi[ $k ] = $v;
		}
	}
	// trappola per i robot: campi nascosti che una persona non compila
	foreach ( array( 'sito_web', 'website', 'url_sito' ) as $trappola ) {
		if ( ! empty( $campi[ $trappola ] ) ) {
			return new WP_REST_Response( array( 'ok' => true ), 200 );
		}
	}
	$email = '';
	foreach ( $campi as $k => $v ) {
		if ( false !== strpos( $k, 'email' ) && is_email( $v ) ) {
			$email = sanitize_email( $v );
			break;
		}
	}
	$tel = '';
	foreach ( $campi as $k => $v ) {
		if ( preg_match( '/tel|phone|cellulare|whatsapp/', $k ) && preg_match( '/\d{6,}/', preg_replace( '/\D/', '', $v ) ) ) {
			$tel = $v;
			break;
		}
	}
	if ( '' === $email && '' === $tel ) {
		return new WP_REST_Response( array( 'ok' => false, 'errore' => 'serve un’email o un telefono' ), 400 );
	}

	$ip  = isset( $_SERVER['REMOTE_ADDR'] ) ? (string) $_SERVER['REMOTE_ADDR'] : '';
	$kip = 'inft_lead_ip_' . md5( $ip );
	$n   = (int) get_transient( $kip );
	if ( $n >= 10 ) {
		return new WP_REST_Response( array( 'ok' => false, 'errore' => 'troppe richieste' ), 429 );
	}
	set_transient( $kip, $n + 1, HOUR_IN_SECONDS );

	$modulo = mb_substr( sanitize_text_field( isset( $in['modulo'] ) ? (string) $in['modulo'] : 'modulo' ), 0, 80 );
	$pagina = mb_substr( sanitize_text_field( isset( $in['pagina'] ) ? (string) $in['pagina'] : '' ), 0, 200 );
	$chi    = $email ? $email : $tel;
	$kdup   = 'inft_lead_dup_' . md5( strtolower( $chi ) . '|' . $modulo );
	if ( get_transient( $kdup ) ) {
		return new WP_REST_Response( array( 'ok' => true, 'doppione' => true ), 200 );
	}
	set_transient( $kdup, 1, 10 * MINUTE_IN_SECONDS );

	$nome = trim( ( isset( $campi['nome'] ) ? $campi['nome'] : '' ) . ' ' . ( isset( $campi['cognome'] ) ? $campi['cognome'] : '' ) );
	$id   = wp_insert_post(
		array(
			'post_type'   => 'inft_lead',
			'post_status' => 'private',
			'post_title'  => ( $nome ? $nome . ' · ' : '' ) . $chi . ' · ' . $modulo,
		),
		true
	);
	if ( ! is_wp_error( $id ) ) {
		update_post_meta( $id, '_inft_lead_campi', $campi );
		update_post_meta( $id, '_inft_lead_email', $email );
		update_post_meta( $id, '_inft_lead_telefono', $tel );
		update_post_meta( $id, '_inft_lead_modulo', $modulo );
		update_post_meta( $id, '_inft_lead_pagina', $pagina );
	}

	// email al team (il calcolatore del preventivo manda già la sua)
	$esito = array( 'salvato' => ! is_wp_error( $id ) );
	$c     = function_exists( 'infc_preventivo_cfg' ) ? infc_preventivo_cfg() : array();
	$team  = isset( $c['preventivo_team'] ) ? sanitize_email( $c['preventivo_team'] ) : '';
	if ( empty( $in['preventivo'] ) && is_email( $team ) && function_exists( 'infc_manda_email' ) ) {
		$righe = array( 'Modulo: ' . $modulo, 'Pagina: ' . home_url( $pagina ) );
		foreach ( $campi as $k => $v ) {
			$righe[] = inft_lead_etichetta( $k ) . ': ' . $v;
		}
		$righe[] = 'Tutti i contatti: ' . admin_url( 'edit.php?post_type=inft_lead' );
		$html    = '<div style="font-family:Arial,sans-serif;font-size:14px;line-height:1.6">' . implode( '<br>', array_map( 'esc_html', $righe ) ) . '</div>';
		$r       = infc_manda_email( $team, 'Team Influencee', 'Nuovo contatto dal sito: ' . ( $nome ? $nome : $chi ) . ' (' . $modulo . ')', $html, implode( "\n", $righe ), 'lead-sito' );
		$esito['team'] = is_wp_error( $r ) ? 'errore' : $r;
	}
	return new WP_REST_Response( array( 'ok' => true ) + $esito, 200 );
}

/* ─── Elenco nel pannello: colonne utili e dettaglio del contatto ─── */
add_filter(
	'manage_inft_lead_posts_columns',
	function () {
		return array(
			'cb'        => '<input type="checkbox" />',
			'title'     => 'Contatto',
			'il_email'  => 'Email',
			'il_tel'    => 'Telefono',
			'il_modulo' => 'Modulo',
			'il_pagina' => 'Pagina',
			'date'      => 'Arrivato',
		);
	}
);
add_action(
	'manage_inft_lead_posts_custom_column',
	function ( $col, $id ) {
		$m = array( 'il_email' => '_inft_lead_email', 'il_tel' => '_inft_lead_telefono', 'il_modulo' => '_inft_lead_modulo', 'il_pagina' => '_inft_lead_pagina' );
		if ( isset( $m[ $col ] ) ) {
			echo esc_html( (string) get_post_meta( $id, $m[ $col ], true ) );
		}
	},
	10,
	2
);
add_action(
	'add_meta_boxes_inft_lead',
	function () {
		add_meta_box(
			'inft_lead_campi',
			'Cosa ha scritto',
			function ( $post ) {
				$campi = (array) get_post_meta( $post->ID, '_inft_lead_campi', true );
				echo '<table class="widefat striped"><tbody>';
				echo '<tr><th style="width:200px">Modulo</th><td>' . esc_html( (string) get_post_meta( $post->ID, '_inft_lead_modulo', true ) ) . '</td></tr>';
				echo '<tr><th>Pagina</th><td>' . esc_html( (string) get_post_meta( $post->ID, '_inft_lead_pagina', true ) ) . '</td></tr>';
				foreach ( $campi as $k => $v ) {
					echo '<tr><th>' . esc_html( inft_lead_etichetta( $k ) ) . '</th><td>' . nl2br( esc_html( $v ) ) . '</td></tr>';
				}
				echo '</tbody></table>';
			},
			'inft_lead',
			'normal',
			'high'
		);
	}
);
