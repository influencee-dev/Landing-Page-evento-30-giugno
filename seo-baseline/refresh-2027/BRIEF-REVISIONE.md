# Revisione «Aranzulla + Neil Patel» degli articoli del refresh 2027

Gli articoli sono già online. Vanno resi **guide pratiche**: chi arriva da Google deve risolvere il suo problema senza tornare indietro. Valgono ancora tutte le regole di `BRIEF-SCRITTURA.md` (voce di Giorgia, niente numeri inventati, solo creator italiani, nessuna funzione AI dell'app Influencee).

## Cosa cambiare

1. **Apertura secca (Neil Patel).** Le prime 2–3 frasi rispondono alla query principale con il dato o la soluzione e la data del dato. Niente premesse («Instagram non ti avvisa…», «Non è una classifica unica…»). Massimo 70 parole prima del primo titolo.
2. **L'intento prima di tutto.** Se il titolo promette «app», «siti», «i 10 più seguiti», quel contenuto arriva subito e completo. Ogni raccomandazione finisce con un consiglio netto («se devi sceglierne uno: …, perché …»), non solo con avvertenze.
3. **Passi concreti (Aranzulla).** Dove il lettore deve fare qualcosa: elenco numerato, un'azione per punto, nomi dei menu tra virgolette basse. Se i percorsi sono diversi per iPhone, Android e computer, dividili; se sono uguali, dillo.
4. **Niente gergo non necessario.** Via sigle, nomi di API, «token», «data scraping» e simili dal testo: se servono, una frase semplice («l'app entra nel tuo account con la tua password»). I nomi tecnici possono restare nelle fonti.
5. **Titoli a domanda.** Almeno metà degli H2, scritti come la gente cerca («Chi è il food influencer più seguito su TikTok?», «Quale sito usare per…?»). Fonti e Domande frequenti restano come sono.
6. **Fuori tema fuori.** Sezioni che parlano a un lettore diverso da chi ha cercato vanno tagliate o ridotte a 2–3 righe. Gli articoli che cercano creator (tech, beauty, food) restano rivolti anche ai brand: lì la parte «come sceglierli e contattarli» è in tema e porta i lead, quindi resta.
7. **Un solo invito all'azione utile**, legato al bisogno del lettore, verso una pagina che esiste in `src/influencee/v2/embed/wp-paths.json` (pagina categoria, `/piattaforma-influencer/`, strumento gratuito in `/social-media-tool/…`).
8. **Date coerenti.** Niente «a fine 2026» nei titoli: «verificati a dicembre 2026» va bene nel testo. Numeri senza anno della fonte: o trovi l'anno, o li togli.
9. **Lunghezza.** Non allungare: togli le ripetizioni. Obiettivo 1.800–2.600 parole (video brevi può arrivare a 2.800).
10. **Immagini.** Tieni i segnaposto `<!-- IMMAGINE: … -->` e i grafici `.svg` esistenti dove hanno senso; puoi spostarli. Non inventarne di nuovi salvo screenshot ovvi da fare (nome file `.webp`, alt, didascalia).

## Cosa consegnare

- Sovrascrivi `wp-plugin/influencee-articoli/riscritti/<slug>.html`.
- Se apertura o FAQ cambiano, scrivi in `seo-baseline/refresh-2027/voce-<slug>.php` la voce aggiornata (stesso formato di prima, stessi `autore`, `h1` e `title` salvo motivo serio; `breve` 40–70 parole coerente con la nuova apertura). Non toccare `voci.php` né `stato.json`.
- Controlli prima di finire: `grep -c '<h2'`, quanti sono domande, parole (`sed 's/<[^>]*>/ /g' file | wc -w`), `php -l` sulla voce, ogni link interno presente in wp-paths.json.
- Rapporto finale breve in italiano: cosa hai cambiato, parole prima/dopo, H2 a domanda prima/dopo, dubbi.
