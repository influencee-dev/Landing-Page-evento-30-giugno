# Controllo SEO, GEO e AEO di articoli e pagine categoria (influencee.it)

Articoli del blog e pagine categoria (/food-influencers/, /beauty-influencer/, /tech-influencers/ …) sono le pagine che portano lead: ogni modifica passa da questa lista. Strumento: `python3 seo-baseline/strumenti/controllo-articolo.py https://influencee.it <slug> …` (o `http://localhost:8099` sul WordPress locale).

| Controllo | Regola | Perché conta |
|---|---|---|
| Title | ≤ 60 caratteri, keyword all'inizio, anno se l'intento è «migliori/classifica» | CTR in SERP |
| Description | 140–155 caratteri, risposta + beneficio | CTR, snippet |
| H1 | uno solo, keyword principale, può differire dal title | pertinenza |
| Apertura | risposta diretta 40–70 parole con un dato e la sua data | AI Overviews, ChatGPT, Perplexity citano la prima risposta chiara |
| «In breve» | riquadro 40–70 parole (voce `breve`) | estrazione AEO |
| H2 | metà o più in forma di domanda, come le query reali | People Also Ask, motori AI |
| Lunghezza | 1.800–3.000 parole per guide e classifiche; non allungare senza dati | profondità senza riempitivo |
| Tabelle | almeno una di confronto (nome, numero, fonte, data) | le AI preferiscono dati strutturati |
| Immagini | copertina 1200×630 (og:image e BlogPosting.image), ≥ 1 grafico o screenshot reale ogni ~600 parole, alt descrittivo, niente immagini inventate | Discover, anteprime social, comprensione |
| Dati strutturati | BlogPosting con author Person (url, sameAs), dateModified reale, BreadcrumbList, FAQPage identica alle FAQ visibili | E-E-A-T, rich result |
| Autore | firma con link (giorgiapalazzo.it), ruolo, foto | E-E-A-T |
| Fonti | sezione «Fonti» con link esterni e data di lettura | fiducia, citazioni AI |
| Link interni | 3–8 verso pagine categoria e tool, nessuno in redirect (risposta 200) | passaggio di autorità verso le pagine che portano lead |
| Freschezza | «Aggiornato il», dati con data, nessun anno passato presentato come attuale | query con anno |
| Cannibalizzazione | una sola URL per intento; i doppioni in 301 | consolidare i segnali |
| Pagina categoria | in cima: chi trovi, quanti creator, CTA alla ricerca; poi elenco con dati, FAQ, link agli articoli del cluster | lead |

Le novità di Google, Bing e dei motori AI si annotano ogni giorno in `novita-seo-geo.md` e, se cambiano una regola, si aggiorna questa tabella.
