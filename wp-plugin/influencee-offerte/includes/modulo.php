<?php
/**
 * Il modulo di candidatura nella pagina dell'offerta (HTML5 con la grafica di Influencee Annunci).
 * Quattro passi: tu e i tuoi numeri · i tuoi prezzi · questa campagna · consensi e invio.
 * Chi si è già candidato chiede un link via email e ritrova i primi due passi compilati.
 */

defined( 'ABSPATH' ) || exit;

function info_opt( $name, $lista, $sel = '', $vuota = 'Scegli…' ) {
	$h = '<select id="info-' . esc_attr( $name ) . '" name="' . esc_attr( $name ) . '"><option value="">' . esc_html( $vuota ) . '</option>';
	foreach ( $lista as $k => $l ) {
		$h .= '<option value="' . esc_attr( $k ) . '"' . selected( $sel, $k, false ) . '>' . esc_html( $l ) . '</option>';
	}
	return $h . '</select>';
}
function info_radio( $name, $lista ) {
	$h = '<div class="infn-choices">';
	foreach ( $lista as $k => $l ) {
		$h .= '<label class="infn-choice"><input type="radio" name="' . esc_attr( $name ) . '" value="' . esc_attr( $k ) . '"><span>' . esc_html( $l ) . '</span></label>';
	}
	return $h . '</div>';
}
function info_f( $id, $label, $input, $hint = '' ) {
	return '<p class="inf-f" data-campo="' . esc_attr( $id ) . '"><label for="info-' . esc_attr( $id ) . '">' . $label . '</label>' . $input . ( $hint ? '<small class="info-hint">' . esc_html( $hint ) . '</small>' : '' ) . '</p>';
}
function info_in( $name, $type = 'text', $attr = '' ) {
	return '<input id="info-' . esc_attr( $name ) . '" name="' . esc_attr( $name ) . '" type="' . esc_attr( $type ) . '" ' . $attr . '>';
}

function info_modulo( $post ) {
	$id   = $post->ID;
	$s    = info_scelte();
	$mod  = info_modalita( $id );
	$fee  = (float) info_get( $id, 'fee_amount' );
	$val  = (float) info_get( $id, 'product_value' );
	$per  = (string) info_get( $id, 'periodo' );
	$cat  = (string) info_get( $id, 'categoria' );
	$priv = esc_url( home_url( info_impostazioni()['privacy_url'] ) );
	$opt  = ' <small>(facoltativo)</small>';
	$eur  = 'inputmode="numeric" placeholder="€"';
	$num  = 'inputmode="numeric"';

	$h  = '<section id="candidati" class="infn-sec info-cand" data-section="candidatura"><div class="inf-wrap info-cand-in">';
	$h .= '<div class="info-cand-intro"><p class="infn-tag">Candidatura</p><h2>Candidati a questa offerta</h2>';
	$h .= '<p>Cinque minuti, quattro passi. I numeri e i prezzi li chiediamo sempre allo stesso modo, così il brand vi confronta alla pari. Non serve iscriversi.</p>';
	$h .= '<form class="info-ritorno" data-ritorno novalidate><label for="info-rit-email">Ti sei già candidato a un’offerta di Influencee?</label><span>Ti mandiamo un link con i tuoi dati già compilati.</span><div class="info-rit-row"><input id="info-rit-email" type="email" autocomplete="email" placeholder="La tua email"><button class="inf-btn inf-btn-line" type="submit" data-track-ignore>Mandami il link</button></div><p class="info-rit-msg" role="status" data-ritorno-msg hidden></p></form></div>';

	$h .= '<form id="lead-form-candidatura" class="inf-form infn-form info-form" data-tandem data-form="candidatura_creator" data-offerta="' . (int) $id . '" data-modalita="' . esc_attr( $mod ) . '" novalidate>';
	$h .= '<ol class="info-steps" aria-label="Passi"><li aria-current="step">Tu e i tuoi numeri</li><li>I tuoi prezzi</li><li>Questa campagna</li><li>Consensi</li></ol>';
	$h .= '<div class="infn-progress" aria-hidden="true"><span style="width:25%"></span></div>';

	// A
	$h .= '<fieldset class="infn-step" data-step="1"><legend><span class="infn-step-n">1 di 4</span> Tu e i tuoi numeri</legend>';
	$h .= '<div class="infn-row">' . info_f( 'nome', 'Nome *', info_in( 'nome', 'text', 'maxlength="80" autocomplete="given-name" required' ) ) . info_f( 'cognome', 'Cognome *', info_in( 'cognome', 'text', 'maxlength="80" autocomplete="family-name" required' ) ) . '</div>';
	$h .= '<div class="infn-row">' . info_f( 'email', 'Email *', info_in( 'email', 'email', 'maxlength="254" autocomplete="email" required' ) ) . info_f( 'telefono', 'Telefono (WhatsApp) *', info_in( 'telefono', 'tel', 'maxlength="30" autocomplete="tel" required' ) ) . '</div>';
	$h .= '<div class="infn-row">' . info_f( 'citta', 'Città in cui vivi *', info_in( 'citta', 'text', 'maxlength="80" autocomplete="address-level2" required' ) ) . info_f( 'provincia', 'Provincia', info_in( 'provincia', 'text', 'maxlength="2" placeholder="MI" autocapitalize="characters"' ) ) . '</div>';
	$h .= '<div class="infn-row">' . info_f( 'data_nascita', 'Data di nascita *', info_in( 'data_nascita', 'date', 'required max="' . esc_attr( gmdate( 'Y-m-d' ) ) . '"' ), 'Non la mostriamo ai brand: serve a verificare la maggiore età.' ) . info_f( 'nome_arte', 'Nome d’arte' . $opt, info_in( 'nome_arte', 'text', 'maxlength="80"' ) ) . '</div>';
	$h .= '<div class="inf-f" data-campo="canali"><span class="inf-f-l">Su quali canali sei attivo? *</span><div class="infn-choices">';
	foreach ( infn_piattaforme() as $k => $l ) {
		$h .= '<label class="infn-choice"><input type="checkbox" name="canali" value="' . esc_attr( $k ) . '"><span>' . esc_html( $l ) . '</span></label>';
	}
	$h .= '</div></div>';
	$h .= '<div class="infn-row" data-canale="instagram" hidden>' . info_f( 'ig', 'Username Instagram *', info_in( 'ig', 'text', 'maxlength="120" placeholder="@nome" autocapitalize="none"' ) ) . info_f( 'ig_follower', 'Follower Instagram *', info_in( 'ig_follower', 'text', $num . ' placeholder="12400"' ), 'Solo il numero, anche «12,4k».' ) . '</div>';
	$h .= '<div class="infn-row" data-canale="tiktok" hidden>' . info_f( 'tt', 'Username TikTok *', info_in( 'tt', 'text', 'maxlength="120" placeholder="@nome" autocapitalize="none"' ) ) . info_f( 'tt_follower', 'Follower TikTok *', info_in( 'tt_follower', 'text', $num ) ) . '</div>';
	$h .= '<div class="infn-row" data-canale="youtube" hidden>' . info_f( 'yt', 'Link del canale YouTube *', info_in( 'yt', 'url', 'maxlength="200" placeholder="https://"' ) ) . info_f( 'yt_iscritti', 'Iscritti *', info_in( 'yt_iscritti', 'text', $num ) ) . '</div>';
	$h .= '<div class="infn-row">' . info_f( 'views_medie', 'Views medie di un reel, ultimi 30 giorni', info_in( 'views_medie', 'text', $num ) ) . info_f( 'er', 'Engagement rate medio (%)' . $opt, info_in( 'er', 'text', 'inputmode="decimal" placeholder="4,5"' ) ) . '</div>';
	$h .= '<div class="infn-row">' . info_f( 'categoria', 'Categoria principale *', info_opt( 'categoria', info_categorie(), $cat ) ) . info_f( 'categoria2', 'Seconda categoria' . $opt, info_opt( 'categoria2', info_categorie(), '', 'Nessuna' ) ) . '</div>';
	$h .= '<div class="info-row3">' . info_f( 'pubblico_italia', 'Pubblico in Italia *', info_opt( 'pubblico_italia', $s['pubblico_italia'] ) ) . info_f( 'pubblico_eta', 'Età prevalente del pubblico *', info_opt( 'pubblico_eta', $s['pubblico_eta'] ) ) . info_f( 'pubblico_genere', 'Genere prevalente *', info_opt( 'pubblico_genere', $s['pubblico_genere'] ) ) . '</div>';
	$h .= info_f( 'contenuti', 'Link ai tuoi 3 contenuti migliori' . $opt, '<textarea id="info-contenuti" name="contenuti" rows="3" maxlength="800" placeholder="Un link per riga"></textarea>' );
	$h .= info_f( 'insight', 'Link agli screenshot degli insight' . $opt, info_in( 'insight', 'url', 'maxlength="300" placeholder="Cartella Drive o Dropbox"' ), 'Aiuta molto il brand a sceglierti.' );
	$h .= '</fieldset>';

	// B
	$h .= '<fieldset class="infn-step" data-step="2" hidden><legend><span class="infn-step-n">2 di 4</span> I tuoi prezzi</legend>';
	$h .= '<p class="inf-hint">In euro, IVA esclusa, per un singolo contenuto. ' . ( 'preventivo' === $mod ? 'Per questa offerta il brand vuole il tuo preventivo: serve almeno il reel o il post.' : 'Questa offerta ha già il suo compenso: i prezzi sono facoltativi e servono per le prossime campagne.' ) . '</p>';
	$h .= '<div class="info-row3">' . info_f( 'prezzo_reel', '1 reel o video TikTok', info_in( 'prezzo_reel', 'text', $eur ) ) . info_f( 'prezzo_stories', '3 stories', info_in( 'prezzo_stories', 'text', $eur ) ) . info_f( 'prezzo_post', 'Post o carosello', info_in( 'prezzo_post', 'text', $eur ) ) . '</div>';
	$h .= '<div class="infn-row">' . info_f( 'prezzo_ugc', 'Video UGC, non pubblicato sul tuo profilo', info_in( 'prezzo_ugc', 'text', $eur ) ) . info_f( 'prezzo_diritti', 'Diritti d’uso per le ads, al mese', info_in( 'prezzo_diritti', 'text', $eur ) ) . '</div>';
	$h .= '<div class="infn-row">' . info_f( 'cambio_merce', 'Accetti collaborazioni in cambio merce?', info_opt( 'cambio_merce', $s['cambio_merce'] ) ) . info_f( 'fatturazione', 'Come fatturi? *', info_opt( 'fatturazione', $s['fatturazione'] ) ) . '</div>';
	$h .= '</fieldset>';

	// C
	$h .= '<fieldset class="infn-step" data-step="3" hidden><legend><span class="infn-step-n">3 di 4</span> Questa campagna</legend>';
	if ( 'fisso' === $mod ) {
		$h .= '<div class="inf-f" data-campo="accetta"><span class="inf-f-l">Il brand offre ' . esc_html( number_format_i18n( $fee ) ) . ' € + IVA per i contenuti richiesti. Accetti? *</span>' . info_radio( 'accetta', $s['accetta'] ) . '</div>';
	} elseif ( 'merce' === $mod ) {
		$h .= '<div class="inf-f" data-campo="accetta"><span class="inf-f-l">In cambio ricevi il prodotto' . ( $val ? ' (valore ' . esc_html( number_format_i18n( $val ) ) . ' €)' : '' ) . '. Accetti? *</span>' . info_radio( 'accetta', $s['accetta'] ) . '</div>';
	}
	if ( 'preventivo' !== $mod ) {
		$h .= '<div data-controproposta hidden>' . info_f( 'controproposta', 'La tua controproposta (€ + IVA) *', info_in( 'controproposta', 'text', $eur ) ) . '</div>';
	}
	if ( $per ) {
		$h .= '<div class="inf-f" data-campo="periodo_ok"><span class="inf-f-l">I contenuti escono ' . esc_html( $per ) . '. Sei disponibile? *</span>' . info_radio( 'periodo_ok', $s['periodo'] ) . '</div>';
	}
	$h .= '<div class="inf-f" data-campo="settore"><span class="inf-f-l">Hai già lavorato con brand di questo settore? *</span>' . info_radio( 'settore', $s['si_no'] ) . '</div>';
	$h .= '<div data-se="settore" hidden>' . info_f( 'settore_quali', 'Con quali?', info_in( 'settore_quali', 'text', 'maxlength="300"' ) ) . '</div>';
	$h .= '<div class="inf-f" data-campo="esclusive"><span class="inf-f-l">Hai esclusive in corso con brand dello stesso settore? *</span>' . info_radio( 'esclusive', $s['si_no'] ) . '</div>';
	$h .= '<div data-se="esclusive" hidden>' . info_f( 'esclusive_quali', 'Con quale brand e fino a quando?', info_in( 'esclusive_quali', 'text', 'maxlength="300"' ) ) . '</div>';
	foreach ( array( 1, 2 ) as $n ) {
		$q = (string) info_get( $id, 'domanda_' . $n );
		if ( $q ) {
			$h .= info_f( 'risposta_' . $n, esc_html( $q ) . ' *', '<textarea id="info-risposta_' . $n . '" name="risposta_' . $n . '" rows="3" maxlength="1500" required></textarea>' );
		}
	}
	if ( info_get( $id, 'delicato' ) ) {
		$h .= '<p data-campo="approvazione"><label class="inf-check"><input type="checkbox" name="approvazione" value="1"> Accetto che i contenuti siano approvati dal brand prima della pubblicazione e li segnalo come pubblicità (#adv). *</label></p>';
	}
	$h .= '</fieldset>';

	// D
	$h .= '<fieldset class="infn-step" data-step="4" hidden><legend><span class="infn-step-n">4 di 4</span> Consensi</legend>';
	$h .= '<p class="inf-hint">Solo il primo è obbligatorio. Gli altri li scegli tu: se li avevi già dati in una candidatura precedente restano validi. Per toglierli basta scriverci.</p>';
	$h .= '<p data-campo="consenso_privacy"><label class="inf-check"><input type="checkbox" name="consenso_privacy" value="1"> Ho letto l’<a href="' . $priv . '" target="_blank" rel="noopener">informativa privacy</a> e acconsento all’uso dei miei dati per valutare questa candidatura. *</label></p>';
	$h .= '<p><label class="inf-check"><input type="checkbox" name="consenso_ricontatto" value="1"> Potete ricontattarmi per altre campagne, anche su WhatsApp.</label></p>';
	$h .= '<p><label class="inf-check"><input type="checkbox" name="consenso_talent" value="1"> Se il team mi sceglie, potete mostrare il mio profilo (nome, foto, username, categoria, città, numeri dei social) e il mio Media Kit su talent.influencee.it, l’area riservata in cui Influencee presenta i suoi talent ad agenzie e centri media.</label></p>';
	$h .= '<p><label class="inf-check"><input type="checkbox" name="consenso_sito" value="1"> Se il team mi sceglie, potete pubblicare la mia scheda (nome, foto, username, categoria, città, numeri dei social) anche nelle pagine dei creator di influencee.it, che si trovano su Google.</label></p>';
	$h .= '<p><label class="inf-check"><input type="checkbox" name="consenso_newsletter" value="1"> Mandatemi per email le nuove offerte di lavoro.</label></p>';
	$h .= '<p class="inf-small">Titolare del trattamento: Partidea SRL (Influencee). Versione dell’informativa: ' . esc_html( INFO_INFORMATIVA ) . '.</p>';
	$h .= '</fieldset>';

	$h .= '<p class="inf-hp" aria-hidden="true"><label>Lascia vuoto<input name="website_hp" tabindex="-1" autocomplete="off"></label></p>';
	$h .= '<input type="hidden" name="t0" value="' . esc_attr( (string) time() ) . '">';
	$h .= '<p class="inf-err" role="alert" data-err hidden></p>';
	$h .= '<div class="infn-nav"><button type="button" class="inf-btn inf-btn-line" data-prev hidden data-track-ignore>Indietro</button><button type="button" class="inf-btn" data-next data-track-ignore>Avanti</button><button type="submit" class="inf-btn inf-btn-acid" data-submit hidden>Invia la candidatura</button></div>';
	$h .= '<div class="infn-done" data-done hidden><p class="infn-done-t">✓ Candidatura inviata</p><p data-done-txt>Ti abbiamo mandato una conferma per email. Se sei tra i creator scelti ti scriviamo noi.</p></div>';
	$h .= '</form></div></section>';
	return $h;
}

/** Dalla 1.10: la survey sta su talent.influencee.it (decisione di Giorgia del 01/12/2026). Il link per un'offerta. */
function info_candidature_su_talent() {
	return (bool) get_option( 'info_candidature_talent', false );
}
function info_link_talent( $post ) {
	$base = defined( 'INFLUENCEE_TALENT_CANDIDATURE' ) ? (string) INFLUENCEE_TALENT_CANDIDATURE : 'https://talent.influencee.it/candidati/';
	return add_query_arg( 'o', info_uuid_di( $post->ID, '_info_uuid' ), $base );
}

/* La pagina dell'offerta usa il modulo al posto di «Candidati nell'app» quando la candidatura sul sito è accesa */
add_filter(
	'info_render_html',
	function ( $h, $post ) {
		if ( ! info_candidature_aperte( $post->ID ) ) {
			return $h;
		}
		$app = esc_url( info_link_app( $post ) );
		if ( info_candidature_su_talent() ) {
			// i pulsanti portano alla survey su talent; nessun modulo in pagina (la pagina resta per Google)
			$tal = esc_url( info_link_talent( $post ) );
			$h   = str_replace( array( 'href="' . $app . '" data-track="begin_job_apply" data-cta="offerta_testata">Candidati nell’app', 'href="' . $app . '" data-track="begin_job_apply" data-cta="offerta_dettagli">Candidati nell’app' ), array( 'href="' . $tal . '" rel="nofollow" data-track="begin_job_apply" data-cta="offerta_testata">Candidati', 'href="' . $tal . '" rel="nofollow" data-track="begin_job_apply" data-cta="offerta_dettagli">Candidati' ), $h );
			$h   = str_replace( '<b>Nell’app trovi il resto</b><span>Brief completo, nome dell’azienda, candidatura e chat con il brand. Per i creator l’iscrizione è gratuita.</span>', '<b>Ti candidi in cinque minuti</b><span>Il modulo è su talent.influencee.it, l’area di Influencee per i creator: niente iscrizione. Se vieni scelto ti scriviamo noi.</span>', $h );
			$h   = str_replace( '🔒 Visibile nell’app', 'Riservata fino alla selezione', $h );
			return str_replace( '<p class="info-brief">' . esc_html( info_brief_breve( $post ) ) . '</p>', '<div class="info-brief">' . wp_kses_post( wpautop( $post->post_content ) ) . '</div>', $h );
		}
		// pulsanti verso l'app → verso il modulo
		$h = str_replace( array( 'href="' . $app . '" data-track="begin_job_apply" data-cta="offerta_testata">Candidati nell’app', 'href="' . $app . '" data-track="begin_job_apply" data-cta="offerta_dettagli">Candidati nell’app' ), array( 'href="#candidati" data-track="begin_job_apply" data-cta="offerta_testata">Candidati', 'href="#candidati" data-track="begin_job_apply" data-cta="offerta_dettagli">Candidati' ), $h );
		$h = str_replace( '<b>Nell’app trovi il resto</b><span>Brief completo, nome dell’azienda, candidatura e chat con il brand. Per i creator l’iscrizione è gratuita.</span>', '<b>Ti candidi da qui</b><span>Il modulo è in fondo alla pagina: cinque minuti, senza iscriverti. Se vieni scelto ti scriviamo noi.</span>', $h );
		$h = str_replace( '🔒 Visibile nell’app', 'Riservata fino alla selezione', $h );
		// brief completo al posto delle prime 45 parole
		$h = str_replace( '<p class="info-brief">' . esc_html( info_brief_breve( $post ) ) . '</p>', '<div class="info-brief">' . wp_kses_post( wpautop( $post->post_content ) ) . '</div>', $h );
		// il modulo prima delle altre offerte
		$pos = strpos( $h, '<section class="infn-sec infn-board" data-section="altre_offerte"' );
		if ( false === $pos ) {
			$pos = strpos( $h, '<section id="avvisi"' );
		}
		return false === $pos ? $h . info_modulo( $post ) : substr( $h, 0, $pos ) . info_modulo( $post ) . substr( $h, $pos );
	},
	10,
	2
);

add_action(
	'inft_enqueue_page',
	function ( $page ) {
		$o = function_exists( 'info_corrente' ) ? info_corrente() : null;
		if ( ! $o || ! info_candidature_aperte( $o->ID ) || info_candidature_su_talent() || empty( $page['slug'] ) || 0 !== strpos( $page['slug'], 'offerta-' ) ) {
			return;
		}
		wp_enqueue_script( 'info-cand', INFO_URL . 'assets/candidatura.js', array( 'inft-track' ), INFO_VERSION, array( 'in_footer' => true, 'strategy' => 'defer' ) );
		wp_add_inline_script(
			'info-cand',
			'window.INFO=' . wp_json_encode(
				array(
					'invio'   => rest_url( 'influencee-offerte/v1/candidatura' ),
					'ritorno' => rest_url( 'influencee-offerte/v1/ritorno' ),
					'profilo' => rest_url( 'influencee-offerte/v1/profilo' ),
				)
			) . ';',
			'before'
		);
	},
	21
);
