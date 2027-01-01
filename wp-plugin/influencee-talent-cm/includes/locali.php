<?php
/**
 * Talent del roster salvati in WordPress (dalla 1.4, decisione di Giorgia del 03/12/2026: i talent con contratto si
 * caricano direttamente su talent, senza passare dall'app).
 *
 * «Talent del roster» è un tipo di contenuto (itcm_talent) con nome, categoria, città, profili e follower, link al
 * Media Kit e stella. Il roster mostra insieme questi e quelli che arrivano dall'app. Per questi talent:
 * - il Media Kit è il loro link (solo per i centri media con l'accesso) e ogni apertura si conta;
 * - «Aggiungi alla selezione» si conta (un centro media una volta);
 * - la richiesta resta in WordPress («Richieste dal roster», itcm_richiesta), arriva per email al team e si conta.
 * Le richieste con talent dell'app vanno all'app come prima. Mai email o telefoni dei talent in pagina.
 */

defined( 'ABSPATH' ) || exit;

define( 'ITCM_TALENT', 'itcm_talent' );
define( 'ITCM_RICHIESTA', 'itcm_richiesta' );

function itcm_campi_talent() {
	return array(
		'uuid'        => 'string',
		'categoria'   => 'string',
		'citta'       => 'string',
		'instagram'   => 'string',
		'ig_follower' => 'integer',
		'tiktok'      => 'string',
		'tt_follower' => 'integer',
		'youtube'     => 'string',
		'yt_iscritti' => 'integer',
		'media_kit'   => 'string',
		'validato'    => 'boolean',
	);
}

add_action(
	'init',
	function () {
		register_post_type(
			ITCM_TALENT,
			array(
				'labels'       => array( 'name' => 'Talent del roster', 'singular_name' => 'Talent', 'add_new_item' => 'Aggiungi talent', 'edit_item' => 'Modifica talent' ),
				'public'       => false,
				'show_ui'      => true,
				'show_in_menu' => true,
				'menu_icon'    => 'dashicons-star-filled',
				'show_in_rest' => true,
				'supports'     => array( 'title', 'editor', 'thumbnail', 'custom-fields' ),
			)
		);
		register_post_type(
			ITCM_RICHIESTA,
			array(
				'labels'       => array( 'name' => 'Richieste dal roster', 'singular_name' => 'Richiesta' ),
				'public'       => false,
				'show_ui'      => true,
				'show_in_menu' => 'edit.php?post_type=' . ITCM_TALENT,
				'show_in_rest' => false,
				'supports'     => array( 'title', 'editor' ),
				'capabilities' => array( 'create_posts' => 'do_not_allow' ),
				'map_meta_cap' => true,
			)
		);
		foreach ( itcm_campi_talent() as $k => $tipo ) {
			register_post_meta(
				ITCM_TALENT,
				'itcm_' . $k,
				array(
					'type'          => $tipo,
					'single'        => true,
					'show_in_rest'  => true,
					'auth_callback' => function () {
						return current_user_can( 'edit_posts' );
					},
				)
			);
		}
	}
);

/* Ogni talent ha un id stabile come quelli dell'app (serve alla selezione nel browser). */
add_action(
	'save_post_' . ITCM_TALENT,
	function ( $id ) {
		if ( ! get_post_meta( $id, 'itcm_uuid', true ) ) {
			update_post_meta( $id, 'itcm_uuid', wp_generate_uuid4() );
		}
	}
);

function itcm_categorie_testo() {
	return array(
		'food' => 'Food e cucina', 'travel' => 'Viaggi', 'fashion' => 'Moda', 'beauty' => 'Beauty e skincare', 'fitness' => 'Fitness e sport',
		'health' => 'Salute e benessere', 'lifestyle' => 'Lifestyle', 'mom' => 'Famiglia e genitorialità', 'home' => 'Casa e design',
		'pets' => 'Animali', 'tech' => 'Tech e gaming', 'music' => 'Musica', 'photography' => 'Arte e fotografia', 'comedy' => 'Comicità',
		'entrepreneur' => 'Business e finanza', 'book' => 'Libri e cultura',
	);
}

/** I talent pubblicati in WordPress, nel formato del roster dell'app: array( id => scheda ). */
function itcm_talent_locali() {
	$out = array();
	$cat = itcm_categorie_testo();
	foreach ( get_posts( array( 'post_type' => ITCM_TALENT, 'post_status' => 'publish', 'numberposts' => 300, 'orderby' => 'title', 'order' => 'ASC' ) ) as $p ) {
		$m  = function ( $k ) use ( $p ) {
			return get_post_meta( $p->ID, 'itcm_' . $k, true );
		};
		$id = (string) $m( 'uuid' );
		if ( ! $id ) {
			$id = wp_generate_uuid4();
			update_post_meta( $p->ID, 'itcm_uuid', $id );
		}
		$canali = array();
		foreach ( array( 'instagram' => 'ig_follower', 'tiktok' => 'tt_follower', 'youtube' => 'yt_iscritti' ) as $pl => $fk ) {
			$user = ltrim( trim( (string) $m( $pl ) ), '@' );
			if ( '' !== $user ) {
				$canali[] = array( 'piattaforma' => $pl, 'username' => $user, 'follower' => (int) $m( $fk ), 'livello' => 'observed' );
			}
		}
		$k          = (string) $m( 'categoria' );
		$out[ $id ] = array(
			'id'              => $id,
			'post_id'         => $p->ID,
			'locale'          => true,
			'nome'            => get_the_title( $p ),
			'canali'          => $canali,
			'categoria'       => $k,
			'categoria_testo' => $cat[ $k ] ?? '',
			'citta'           => (string) $m( 'citta' ),
			'validato'        => (bool) $m( 'validato' ),
			'media_kit'       => esc_url_raw( (string) $m( 'media_kit' ) ),
			'foto'            => (string) ( get_the_post_thumbnail_url( $p, 'medium_large' ) ?: esc_url_raw( (string) $m( 'foto' ) ) ),
			'bio'             => wp_strip_all_tags( (string) $p->post_content ),
		);
	}
	return $out;
}

function itcm_talent_locale( $id ) {
	$l = itcm_talent_locali();
	return $l[ (string) $id ] ?? null;
}

/** Conta una volta per centro media (selezioni, Media Kit) o sempre (richieste). */
function itcm_conta( $post_id, $chiave, $lead = '' ) {
	if ( $lead ) {
		$chi = (array) get_post_meta( $post_id, '_itcm_' . $chiave . '_lead', true );
		if ( in_array( $lead, $chi, true ) ) {
			return;
		}
		$chi[] = $lead;
		update_post_meta( $post_id, '_itcm_' . $chiave . '_lead', $chi );
	}
	update_post_meta( $post_id, '_itcm_' . $chiave, (int) get_post_meta( $post_id, '_itcm_' . $chiave, true ) + 1 );
}

/** La richiesta con talent di WordPress: resta qui, si conta, arriva al team per email. Ritorna l'id o 0. */
function itcm_richiesta_locale( $ids, $brief, $utente ) {
	$talent = array();
	foreach ( $ids as $id ) {
		$t = itcm_talent_locale( $id );
		if ( $t ) {
			$talent[] = $t;
		}
	}
	if ( ! $talent ) {
		return 0;
	}
	$chi   = $utente->display_name ? $utente->display_name : $utente->user_email;
	$tel   = (string) get_user_meta( $utente->ID, 'itcm_telefono', true );
	// 1.9.1: nelle mail, in Tandem e in Brevo il nome va in chiaro (D’Ospina, non D&#8217;Ospina)
	$nomi  = array_map( function ( $n ) { return html_entity_decode( (string) $n, ENT_QUOTES, 'UTF-8' ); }, wp_list_pluck( $talent, 'nome' ) );
	$testo = "Obiettivo: {$brief['obiettivo']}\nPeriodo: {$brief['periodo']}\nBudget: {$brief['budget']}\nContenuti: {$brief['contenuti']}\n\nTalent scelti: " . implode( ', ', $nomi ) . "\n\nDa: {$chi} <{$utente->user_email}>\nTelefono: {$tel}";
	$rid   = wp_insert_post( array( 'post_type' => ITCM_RICHIESTA, 'post_status' => 'private', 'post_title' => $chi . ' · ' . implode( ', ', $nomi ), 'post_content' => $testo ) );
	if ( ! $rid || is_wp_error( $rid ) ) {
		return 0;
	}
	update_post_meta( $rid, '_itcm_brief', $brief );
	update_post_meta( $rid, '_itcm_talent', wp_list_pluck( $talent, 'post_id' ) );
	update_post_meta( $rid, '_itcm_email', $utente->user_email );
	update_post_meta( $rid, '_itcm_telefono', $tel );
	update_post_meta( $rid, '_itcm_nome', $chi );
	update_post_meta( $rid, '_itcm_azienda', (string) get_user_meta( $utente->ID, 'itcm_azienda', true ) );
	foreach ( $talent as $t ) {
		itcm_conta( $t['post_id'], 'richieste' );
	}
	$az      = (string) get_user_meta( $utente->ID, 'itcm_azienda', true );
	$tandem  = itcm_richiesta_a_tandem( array( 'rid' => $rid, 'fonte' => 'selezione', 'nome' => $chi, 'azienda' => $az, 'email' => $utente->user_email, 'telefono' => $tel, 'brief' => $brief, 'talent' => $nomi, 'consenso_marketing' => (bool) get_user_meta( $utente->ID, 'itcm_newsletter', true ), 'pagina' => home_url( '/selezione/' ) ) );
	$oggetto = 'Nuova richiesta di selezione da talent: ' . ( $az ? $az : $chi ) . ' · ' . implode( ', ', $nomi );
	wp_mail( itcm_destinatari_richieste(), $oggetto, $testo . ( $az ? "\nAzienda: {$az}" : '' ) . "\n\nTandem: {$tandem}\nLa trovi in talent › Talent del roster › Richieste dal roster: " . admin_url( 'post.php?post=' . (int) $rid . '&action=edit' ), array( 'Content-Type: text/plain; charset=UTF-8', 'Reply-To: ' . $utente->user_email ) );
	return (int) $rid;
}
