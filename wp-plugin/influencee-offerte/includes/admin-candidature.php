<?php
/**
 * Pannello delle candidature: riquadro «Candidatura sul sito» nell'offerta, elenco delle candidature per offerta
 * (stato, numeri, prezzi, consensi), esportazione CSV, schede dei creator con i dubbi da controllare.
 */

defined( 'ABSPATH' ) || exit;

add_action(
	'add_meta_boxes',
	function () {
		add_meta_box( 'info_cand', 'Candidatura sul sito (modulo unico)', 'info_box_candidatura', INFO_CPT, 'normal', 'high' );
	},
	20
);

function info_box_candidatura( $post ) {
	$id = $post->ID;
	wp_nonce_field( 'info_cand_salva', 'info_cand_nonce' );
	$nuova = 'auto-draft' === $post->post_status;
	$on    = $nuova ? true : (bool) info_get( $id, 'candidatura_sito' );
	echo '<p><label><input type="checkbox" name="infoc[candidatura_sito]" value="1"' . checked( $on, true, false ) . '> <b>I creator si candidano dalla pagina dell’offerta</b></label><br><span class="description">Spento: il pulsante porta all’iscrizione nell’app, come prima.</span></p>';
	echo '<p><label><input type="checkbox" name="infoc[preventivo]" value="1"' . checked( (bool) info_get( $id, 'preventivo' ), true, false ) . '> Il compenso lo propone il creator (preventivo)</label><br><span class="description">Acceso: sul sito compare «Proponi il tuo prezzo» al posto dell’importo.</span></p>';
	echo '<div class="info-g">';
	echo info_campo( 'Categoria cercata', '<select name="infoc[categoria]" class="widefat"><option value="">Qualsiasi</option>' . implode( '', array_map( function ( $k, $l ) use ( $id ) {
		return '<option value="' . esc_attr( $k ) . '"' . selected( (string) info_get( $id, 'categoria' ), $k, false ) . '>' . esc_html( $l ) . '</option>';
	}, array_keys( info_categorie() ), info_categorie() ) ) . '</select>', 'Nel modulo è già scelta come categoria principale.' ); // phpcs:ignore WordPress.Security.EscapeOutput
	echo info_campo( 'Periodo di pubblicazione', '<input name="infoc[periodo]" class="widefat" maxlength="60" placeholder="a gennaio 2027" value="' . esc_attr( (string) info_get( $id, 'periodo' ) ) . '">', 'Si legge «I contenuti escono …». Vuoto: la domanda non c’è.' ); // phpcs:ignore WordPress.Security.EscapeOutput
	echo info_campo( 'Età minima', '<input type="number" name="infoc[eta_minima]" min="18" max="30" class="small-text" value="' . esc_attr( (string) info_get( $id, 'eta_minima', 18 ) ) . '">', 'Mai sotto i 18. Per gli alcolici conviene 25.' ); // phpcs:ignore WordPress.Security.EscapeOutput
	echo '</div>';
	echo '<p><label><input type="checkbox" name="infoc[delicato]" value="1"' . checked( (bool) info_get( $id, 'delicato' ), true, false ) . '> Settore delicato (salute, integratori, alcol, finanza, istituzioni)</label><br><span class="description">Il creator deve accettare l’approvazione dei contenuti e il #adv.</span></p>';
	foreach ( array( 1, 2 ) as $n ) {
		echo info_campo( 'Domanda del brand ' . $n . ' (facoltativa)', '<input name="infoc[domanda_' . $n . ']" class="widefat" maxlength="200" value="' . esc_attr( (string) info_get( $id, 'domanda_' . $n ) ) . '">', 1 === $n ? 'Es. «Come racconteresti questo prodotto ai tuoi follower?»' : '' ); // phpcs:ignore WordPress.Security.EscapeOutput
	}
	$n = info_conta_candidature( $id );
	if ( $n ) {
		echo '<p><a class="button" href="' . esc_url( admin_url( 'edit.php?post_type=' . INFO_CAND . '&info_offerta=' . $id ) ) . '">Vedi le ' . (int) $n . ' candidature</a> <a class="button" href="' . esc_url( wp_nonce_url( admin_url( 'admin-post.php?action=info_csv&offerta=' . $id ), 'info_csv' ) ) . '">Scarica CSV</a></p>';
	}
}

function info_conta_candidature( $id ) {
	return count( get_posts( array( 'post_type' => INFO_CAND, 'post_status' => 'private', 'post_parent' => (int) $id, 'numberposts' => -1, 'fields' => 'ids' ) ) );
}

add_action(
	'save_post_' . INFO_CPT,
	function ( $post_id ) {
		if ( ! isset( $_POST['info_cand_nonce'] ) || ! wp_verify_nonce( sanitize_text_field( wp_unslash( $_POST['info_cand_nonce'] ) ), 'info_cand_salva' ) || ! current_user_can( 'edit_post', $post_id ) || wp_is_post_revision( $post_id ) || ( defined( 'DOING_AUTOSAVE' ) && DOING_AUTOSAVE ) ) {
			return;
		}
		info_salva_campi_candidatura( $post_id, isset( $_POST['infoc'] ) && is_array( $_POST['infoc'] ) ? wp_unslash( $_POST['infoc'] ) : array() ); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput
	},
	20
);

/* ─── Elenco delle candidature ─── */

function info_stati_candidatura() {
	return array( 'nuova' => 'Nuova', 'scelta' => 'Scelta', 'riserva' => 'Riserva', 'scartata' => 'Scartata' );
}

add_filter(
	'manage_' . INFO_CAND . '_posts_columns',
	function () {
		return array( 'cb' => '<input type="checkbox">', 'title' => 'Creator → offerta', 'infc_stato' => 'Stato', 'infc_canali' => 'Canali', 'infc_cat' => 'Categoria · città', 'infc_prezzi' => 'Prezzi (€ + IVA)', 'infc_risposta' => 'Risposta', 'infc_consensi' => 'Consensi', 'date' => 'Ricevuta' );
	}
);

add_action(
	'manage_' . INFO_CAND . '_posts_custom_column',
	function ( $col, $id ) {
		$d = (array) get_post_meta( $id, '_infc_dati', true );
		$g = function ( $k ) use ( $d ) {
			return isset( $d[ $k ] ) ? $d[ $k ] : '';
		};
		$eur = function ( $v ) {
			return null === $v || '' === $v ? '—' : number_format_i18n( (float) $v );
		};
		if ( 'infc_stato' === $col ) {
			$st = (string) get_post_meta( $id, '_infc_stato', true );
			echo '<select class="infc-stato" data-id="' . (int) $id . '" data-nonce="' . esc_attr( wp_create_nonce( 'infc_stato_' . $id ) ) . '">';
			foreach ( info_stati_candidatura() as $k => $l ) {
				echo '<option value="' . esc_attr( $k ) . '"' . selected( $st ? $st : 'nuova', $k, false ) . '>' . esc_html( $l ) . '</option>';
			}
			echo '</select>';
			$pid = (int) get_post_meta( $id, '_infc_profilo', true );
			if ( $pid && get_post_meta( $pid, '_infp_dubbio', true ) ) {
				echo '<br><span style="color:#b32d2e">possibile doppione</span>';
			}
			$app = (string) get_post_meta( $id, '_infc_app', true );
			if ( $app ) {
				$et = array( 'coda' => 'app: in coda', 'consegnata' => 'app: consegnata', 'rifiutata' => 'app: rifiutata', 'errore' => 'app: non consegnata' );
				echo '<br><small style="color:' . ( in_array( $app, array( 'rifiutata', 'errore' ), true ) ? '#b32d2e' : '#646970' ) . '" title="' . esc_attr( (string) get_post_meta( $id, '_infc_app_nota', true ) ) . '">' . esc_html( isset( $et[ $app ] ) ? $et[ $app ] : $app ) . '</small>';
			}
		} elseif ( 'infc_canali' === $col ) {
			$r = array();
			if ( $g( 'ig' ) ) {
				$r[] = 'IG <a href="https://www.instagram.com/' . esc_attr( $g( 'ig' ) ) . '/" target="_blank" rel="noopener">@' . esc_html( $g( 'ig' ) ) . '</a> · ' . esc_html( number_format_i18n( (int) $g( 'ig_follower' ) ) );
			}
			if ( $g( 'tt' ) ) {
				$r[] = 'TT <a href="https://www.tiktok.com/@' . esc_attr( $g( 'tt' ) ) . '" target="_blank" rel="noopener">@' . esc_html( $g( 'tt' ) ) . '</a> · ' . esc_html( number_format_i18n( (int) $g( 'tt_follower' ) ) );
			}
			if ( $g( 'yt' ) ) {
				$r[] = 'YT · ' . esc_html( number_format_i18n( (int) $g( 'yt_iscritti' ) ) );
			}
			echo implode( '<br>', $r ) . ( $g( 'views_medie' ) ? '<br><small>views medie ' . esc_html( number_format_i18n( (int) $g( 'views_medie' ) ) ) . '</small>' : '' ); // phpcs:ignore WordPress.Security.EscapeOutput
		} elseif ( 'infc_cat' === $col ) {
			$c = info_categorie();
			echo esc_html( ( isset( $c[ $g( 'categoria' ) ] ) ? $c[ $g( 'categoria' ) ] : '' ) . ' · ' . $g( 'citta' ) . ( $g( 'provincia' ) ? ' (' . $g( 'provincia' ) . ')' : '' ) );
		} elseif ( 'infc_prezzi' === $col ) {
			echo 'Reel ' . esc_html( $eur( $g( 'prezzo_reel' ) ) ) . ' · Stories ' . esc_html( $eur( $g( 'prezzo_stories' ) ) ) . '<br><small>Post ' . esc_html( $eur( $g( 'prezzo_post' ) ) ) . ' · UGC ' . esc_html( $eur( $g( 'prezzo_ugc' ) ) ) . '</small>';
		} elseif ( 'infc_risposta' === $col ) {
			$s = info_scelte();
			$a = $g( 'accetta' );
			echo esc_html( $a ? $s['accetta'][ $a ] . ( 'controproposta' === $a ? ': ' . $eur( $g( 'controproposta' ) ) . ' €' : '' ) : 'Preventivo' );
			if ( 'si' === $g( 'esclusive' ) ) {
				echo '<br><span style="color:#b32d2e">esclusiva: ' . esc_html( $g( 'esclusive_quali' ) ) . '</span>';
			}
		} elseif ( 'infc_consensi' === $col ) {
			$etich = array( 'ricontatto' => 'Ricontatto', 'talent' => 'Talent', 'sito' => 'influencee.it', 'newsletter' => 'Email' );
			$on    = array();
			foreach ( $etich as $k => $l ) {
				if ( ! empty( $d[ 'consenso_' . $k ] ) ) {
					$on[] = $l;
				}
			}
			echo esc_html( $on ? implode( ', ', $on ) : 'Solo la candidatura' );
		}
	},
	10,
	2
);

/* filtro per offerta: ?info_offerta=ID, con un menu sopra l'elenco */
add_action(
	'pre_get_posts',
	function ( $q ) {
		if ( is_admin() && $q->is_main_query() && INFO_CAND === $q->get( 'post_type' ) && ! empty( $_GET['info_offerta'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification
			$q->set( 'post_parent', (int) $_GET['info_offerta'] ); // phpcs:ignore WordPress.Security.NonceVerification
		}
	}
);
add_action(
	'restrict_manage_posts',
	function ( $type ) {
		if ( INFO_CAND !== $type ) {
			return;
		}
		$cur = isset( $_GET['info_offerta'] ) ? (int) $_GET['info_offerta'] : 0; // phpcs:ignore WordPress.Security.NonceVerification
		echo '<select name="info_offerta"><option value="">Tutte le offerte</option>';
		foreach ( get_posts( array( 'post_type' => INFO_CPT, 'post_status' => array( 'publish', 'draft', 'pending' ), 'numberposts' => 100 ) ) as $o ) {
			echo '<option value="' . (int) $o->ID . '"' . selected( $cur, $o->ID, false ) . '>' . esc_html( get_the_title( $o ) ) . '</option>';
		}
		echo '</select>';
		if ( $cur ) {
			echo ' <a class="button" href="' . esc_url( wp_nonce_url( admin_url( 'admin-post.php?action=info_csv&offerta=' . $cur ), 'info_csv' ) ) . '">Scarica CSV</a>';
		}
	}
);

/* stato della candidatura cambiato dall'elenco */
add_action(
	'wp_ajax_info_stato',
	function () {
		$id = isset( $_POST['id'] ) ? (int) $_POST['id'] : 0;
		$st = isset( $_POST['stato'] ) ? sanitize_key( wp_unslash( $_POST['stato'] ) ) : '';
		if ( ! $id || ! check_ajax_referer( 'infc_stato_' . $id, 'nonce', false ) || ! current_user_can( 'edit_post', $id ) || ! isset( info_stati_candidatura()[ $st ] ) ) {
			wp_send_json_error( null, 403 );
		}
		update_post_meta( $id, '_infc_stato', $st );
		wp_send_json_success();
	}
);
add_action(
	'admin_footer-edit.php',
	function () {
		if ( INFO_CAND !== get_current_screen()->post_type ) {
			return;
		}
		echo "<script>document.addEventListener('change',function(e){var s=e.target;if(!s.classList.contains('infc-stato'))return;var f=new FormData();f.append('action','info_stato');f.append('id',s.dataset.id);f.append('stato',s.value);f.append('nonce',s.dataset.nonce);s.disabled=true;fetch(ajaxurl,{method:'POST',body:f,credentials:'same-origin'}).then(function(r){s.disabled=false;s.style.outline=r.ok?'2px solid #00a32a':'2px solid #b32d2e';});});</script>";
	}
);

/* ─── Esportazione CSV per offerta ─── */

add_action(
	'admin_post_info_csv',
	function () {
		$id = isset( $_GET['offerta'] ) ? (int) $_GET['offerta'] : 0;
		if ( ! $id || ! check_admin_referer( 'info_csv' ) || ! current_user_can( 'edit_post', $id ) ) {
			wp_die( 'Non autorizzato.' );
		}
		$col = array( 'stato', 'nome', 'cognome', 'nome_arte', 'email', 'telefono', 'citta', 'provincia', 'ig', 'ig_follower', 'tt', 'tt_follower', 'yt', 'yt_iscritti', 'views_medie', 'er', 'categoria', 'categoria2', 'pubblico_italia', 'pubblico_eta', 'pubblico_genere', 'prezzo_reel', 'prezzo_stories', 'prezzo_post', 'prezzo_ugc', 'prezzo_diritti', 'cambio_merce', 'fatturazione', 'accetta', 'controproposta', 'periodo_ok', 'settore', 'settore_quali', 'esclusive', 'esclusive_quali', 'risposta_1', 'risposta_2', 'consenso_ricontatto', 'consenso_talent', 'consenso_sito', 'consenso_newsletter', 'contenuti', 'insight', 'ricevuta' );
		nocache_headers();
		header( 'Content-Type: text/csv; charset=utf-8' );
		header( 'Content-Disposition: attachment; filename="candidature-' . sanitize_title( get_the_title( $id ) ) . '.csv"' );
		$out = fopen( 'php://output', 'w' );
		fwrite( $out, "\xEF\xBB\xBF" ); // phpcs:ignore -- Excel legge gli accenti
		fputcsv( $out, $col, ';' );
		foreach ( get_posts( array( 'post_type' => INFO_CAND, 'post_status' => 'private', 'post_parent' => $id, 'numberposts' => -1 ) ) as $p ) {
			$d          = (array) get_post_meta( $p->ID, '_infc_dati', true );
			$d['stato'] = get_post_meta( $p->ID, '_infc_stato', true );
			// consensi validi oggi (scheda del creator), non solo quelli spuntati in questa candidatura
			$cons = (array) get_post_meta( (int) get_post_meta( $p->ID, '_infc_profilo', true ), '_infp_consensi', true );
			foreach ( array( 'ricontatto', 'talent', 'sito', 'newsletter' ) as $k ) {
				if ( isset( $cons[ $k ]['si'] ) ) {
					$d[ 'consenso_' . $k ] = (bool) $cons[ $k ]['si'];
				}
			}
			if ( ! empty( $d['telefono'] ) ) {
				$d['telefono'] = preg_replace( '/^\+39/', '+39 ', (string) $d['telefono'] ); // con lo spazio Excel lo tiene come testo
			}
			$riga       = array();
			foreach ( $col as $k ) {
				$v = isset( $d[ $k ] ) ? $d[ $k ] : '';
				$v = is_array( $v ) ? implode( ' ', $v ) : ( is_bool( $v ) ? ( $v ? 'sì' : 'no' ) : (string) $v );
				$riga[] = preg_match( '/^(?:[=@\t\r]|[+\-](?![\d ]))/', $v ) ? "'" . $v : $v; // niente formule nel foglio
			}
			fputcsv( $out, $riga, ';' );
		}
		fclose( $out ); // phpcs:ignore
		exit;
	}
);

/* ─── Schede dei creator ─── */

add_filter(
	'manage_' . INFO_PROF . '_posts_columns',
	function () {
		return array( 'cb' => '<input type="checkbox">', 'title' => 'Creator', 'infp_cand' => 'Candidature', 'infp_cons' => 'Consensi', 'infp_agg' => 'Aggiornata' );
	}
);
add_action(
	'manage_' . INFO_PROF . '_posts_custom_column',
	function ( $col, $id ) {
		if ( 'infp_cand' === $col ) {
			$ids = array_unique( array_map( 'intval', (array) get_post_meta( $id, '_infp_candidatura' ) ) );
			$t   = array();
			foreach ( $ids as $c ) {
				$o = wp_get_post_parent_id( $c );
				if ( $o ) {
					$t[] = esc_html( get_the_title( $o ) ) . ' <small>(' . esc_html( info_stati_candidatura()[ get_post_meta( $c, '_infc_stato', true ) ? get_post_meta( $c, '_infc_stato', true ) : 'nuova' ] ) . ')</small>';
				}
			}
			echo implode( '<br>', $t ); // phpcs:ignore WordPress.Security.EscapeOutput
			$dub = get_post_meta( $id, '_infp_dubbio', true );
			if ( $dub ) {
				echo '<br><span style="color:#b32d2e">' . esc_html( $dub ) . '</span>';
			}
		} elseif ( 'infp_cons' === $col ) {
			$c  = (array) get_post_meta( $id, '_infp_consensi', true );
			$on = array();
			foreach ( array( 'ricontatto' => 'Ricontatto', 'talent' => 'Talent', 'sito' => 'influencee.it', 'newsletter' => 'Email' ) as $k => $l ) {
				if ( ! empty( $c[ $k ]['si'] ) ) {
					$on[] = $l;
				}
			}
			echo esc_html( $on ? implode( ', ', $on ) : '—' );
			if ( ! empty( $c['privacy']['quando'] ) ) {
				echo '<br><small>' . esc_html( $c['privacy']['quando'] . ' · informativa ' . $c['privacy']['informativa'] ) . '</small>';
			}
		} elseif ( 'infp_agg' === $col ) {
			echo esc_html( (string) get_post_meta( $id, '_infp_aggiornato', true ) );
		}
	},
	10,
	2
);

/* nell'elenco delle offerte: quante candidature */
add_filter(
	'manage_' . INFO_CPT . '_posts_columns',
	function ( $c ) {
		$c['info_cand'] = 'Candidature';
		return $c;
	},
	20
);
add_action(
	'manage_' . INFO_CPT . '_posts_custom_column',
	function ( $col, $id ) {
		if ( 'info_cand' !== $col ) {
			return;
		}
		$n = info_conta_candidature( $id );
		echo $n ? '<a href="' . esc_url( admin_url( 'edit.php?post_type=' . INFO_CAND . '&info_offerta=' . $id ) ) . '">' . (int) $n . '</a>' : ( info_get( $id, 'candidatura_sito' ) ? '0' : '<small>nell’app</small>' ); // phpcs:ignore WordPress.Security.EscapeOutput
	},
	20,
	2
);
