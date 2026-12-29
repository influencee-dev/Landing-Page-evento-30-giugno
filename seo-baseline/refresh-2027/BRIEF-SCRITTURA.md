# Come riscrivere un articolo per il refresh 2027 (dopo l'approvazione dello stile, 28/12/2026)

Modello di stile approvato dall'autrice: wp-plugin/influencee-articoli/riscritti/migliori-app-gestione-follower.html
e la sua voce in wp-plugin/influencee-articoli/riscritti/voci.php ('/migliori-app-gestione-follower/').

## Voce di Giorgia Palazzo (autrice)
- Diretta, asciutta, mai sopra le righe. Spiega «il trucco»: come funziona davvero la cosa.
- Italiano colto ma accessibile: ogni termine tecnico prima nominato, poi tradotto in parole quotidiane.
- Mostra i dati con fonte e data, non chiede fiducia. Niente tono moralizzante, niente «dovreste».
- Niente aneddoti personali («io quando…»), niente emoji, niente guru americani come autorità, niente hook urlati.
- Seconda persona singolare (tu), frasi brevi.

## Regole SEO/GEO
- Apertura: 2-4 frasi che rispondono subito alla domanda principale.
- H2 in forma di domanda dove ha senso, con id in minuscolo con trattini.
- Tabella di confronto, passaggi numerati, elenchi; FAQ in <details><summary>…</summary><p>…</p></details> sotto <h2 id="faq">Domande frequenti</h2>; sezione <h2 id="fonti">Fonti</h2> con link veri (target="_blank" rel="noopener").
- Segnaposti immagine: <!-- IMMAGINE: nome-file.webp | testo alternativo | didascalia --> (usare quelli consigliati nella ricerca).
- Link interni solo a URL esistenti di influencee.it (vedi src/influencee/v2/embed/wp-paths.json); almeno un link a /piattaforma-influencer/ o alla pagina categoria giusta, senza promettere funzioni AI o dati in tempo reale dell'app Influencee.
- Solo creator italiani. Ogni numero (follower, iscritti, prezzi) con fonte e data nel testo o in tabella («dati al 28 dicembre 2026»). Mai numeri inventati: se nella ricerca un dato è «da verificare», non scriverlo (togli il creator o scrivi senza numero).
- Nessun riferimento al 2025/2026 come «anno in corso»; l'anno del titolo è 2027.

## Consegna
1. Sovrascrivi riscritti/<slug>.html (solo HTML del corpo, come il modello: niente <h1>, niente <html>).
2. Scrivi la voce in seo-baseline/refresh-2027/voce-<slug>.php: solo il blocco `'/<slug>/' => array( ... ),` nello stesso formato del modello, con
   'autore' => 'giorgia', 'h1' (con 2027), 'title' (max 60 caratteri, con 2027), 'desc' (130-155 caratteri), 'breve' (40-70 parole, risposta diretta), 'faq' => array(), 'links' (3 link interni esistenti, tieni quelli attuali della voce se validi), e 'figura' solo se già presente nella voce attuale.
3. Non toccare voci.php, stato.json né altri file.
4. Rispondi con: parole del testo, H2, dati marcati da verificare che hai tolto, e ogni dubbio.
