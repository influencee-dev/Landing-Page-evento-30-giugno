# Influencee: consegne alla chat madre (21/12/2026)

Documento di passaggio scritto dalla sessione «Influencee | App | Trading Desk architettura» quando il lavoro
su influencee.it, app.influencee.it e talent.influencee.it è stato riorganizzato in **una chat madre** e
**chat figlie per area**. La madre lo tiene aggiornato.

---

## 1. Mappa

| Sito | Repository | Note |
|---|---|---|
| app.influencee.it | `influencee-dev/appinfluencee` (Django 5.2, Celery, HTMX/Alpine, Tailwind) | Ogni push sul main va in produzione (workflow «Deploy to production», migrazioni con `deploy/migrate.sh`) |
| talent.influencee.it | legge i creator da app (`/talent/creator.json`, chiave Bearer); lavoro anche su `influencee-dev/gestiamo` | `TALENT_SITO_URL` in `influencee/settings/base.py` |
| influencee.it | area di lavoro `influencee-dev/Landing-Page-evento-30-giugno` (+ app) | Come si pubblica il sito va confermato dalla sessione «Sito · template 2027» |
| CRM | `influencee-dev/tandeem` (Tandem) | Usato da «Pulizia pagine e SEO» per i lead |

## 2. Regole fisse (decise dalla titolare, valgono per madre e figlie)

- Si risponde in **italiano**.
- **Mai push sul main** senza un «unisci» esplicito. Ogni push sul main è un deploy in produzione.
- **Solo la madre unisce e fa deploy.** Le figlie lavorano su un branch, aprono la PR e si fermano.
- Mai `manage.py migrate` a mano in produzione: solo il deploy.
- Gli switch (waffle) si accendono solo su richiesta; la titolare li gestisce in Admin › Waffle › Switches.
- Un branch e una PR per fase. Ogni fase parte dal main aggiornato. Prima del codice: piano con screenshot e ok.
- Si pubblica codice solo se tutto funziona («agisci come un tester specializzato in SaaS»): collaudo completo verde
  (`bash scripts/collaudo/collaudo.sh --senza-main`), screenshot prima di unire le modifiche visive, controllo
  da telefono (margini e contenuti a 360/390 px).
- Niente segreti nel repository o in chat. Niente identificativi di modello in commit e PR. Niente metriche inventate.
- Influencee **non rimborsa** le proprie commissioni.
- PR via `gh api` REST (POST pulls con JSON, merge con `PUT pulls/N/merge`).
- Dopo il merge: seguire il deploy (run «Deploy to production» per head_sha, «Applying …» nei log), poi
  `https://app.influencee.it/accounts/login/` deve rispondere 200.
- Postgres locale si ferma spesso: `service postgresql start`.

## 3. Stato al 21/12/2026

**Deploy bloccato.** Dal 18/12 GitHub non avvia nessun job: «recent account payments have failed or your
spending limit needs to be increased». La titolare ha aggiornato la fatturazione il 20/12 ma il blocco resta
(due rilanci falliti). Da ricontrollare: budget Actions dell'organizzazione e del repository, fattura pagata.
Produzione ferma al commit `5b851858` (17/12), funziona.

**Nel main ma non in produzione:**
- PR 274: A3 semplificata (contenuti in un elenco, «Chiedi modifiche» sempre, #adv senza spunta, diritti in una riga).
- PR 275: benchmark, unità dell'engagement (altra sessione).
- PR 276: D2a (Guidami, lista pubblica, legenda da telefono) + correzione CSS dello sfondo `.trend__numero`.
Al primo deploy riuscito vanno in produzione tutte insieme: rilanciare l'ultimo «Deploy to production» del main.

**Roadmap app (collab):** A1, A2a, A2b, B3, B4, B5, C1, A3 fatti. Prossimo: **A4** (cambio merce con spedizione,
revisione extra a pagamento). In coda: il «piano multicanale» (https://claude.ai/artifact/8ggHJpwhCvgKQUFsyZgkgQ).

**Design:** revisione D1 fatta (https://claude.ai/artifact/TqBCLNZ6czifX2AYqXF8Yx): media 7,6/10 su 93 pagine,
6,1 sulle 24 principali. D2a fatta. Prossimo: **D2b** (10 problemi ricorrenti nel design system + controlli a
390 e 768 px nel collaudo), poi D3 (schermate), D4 (prova con utenti).

**Switch spenti in attesa:** `collab.controllo_adv` (prima verificare che il drip legga le didascalie),
`collab.scadenza_diritti`, `talent.cliente_accetta` (serve l'account Influencee in Impostazioni dei gruppi e una
prova Stripe), `collab.contestazioni` e `collab.pagamento_sicuro` (validazione legale + prova Stripe).
Da lanciare sul server: `python manage.py conta_gruppi`.

## 4. Sessioni Influencee esistenti

| Sessione | Repository | Stato al 21/12 | Cosa fare |
|---|---|---|---|
| Influencee · App · Trading Desk architettura (`session_015zn4o5tsvaXr1enFR2wuY1`) | app | Ha scritto questo documento | Archiviare dopo l'avvio della madre |
| Influencee · App · aggiornamenti e API social (`session_01S6gP4poQ4LLtSmyULKedUw`) | app | Ferma sul pagamento GitHub | Doppione: raccogliere cosa resta, poi archiviare |
| Influencee · Trends Tool (`session_015Gz18YJ9RSCkwDtpynBBHh`) | app (branch `claude/allinea-listino`) | Aspetta un'approvazione | Diventa la figlia «Trends» o le consegna |
| Influencee · Sito · template 2027 (`session_01MTL1pDtWmG7ex8uLtJadUj`) | sito + app (branch `claude/dreamy-mendel-3qxvue`) | In corso, aspetta l'ok per una chiave | Diventa la figlia «Sito» |
| Preventivo nelle pagine di influencee.it (`session_013tSnoMTwqRg91Ci9gfbcja`) | sito (branch `claude/beautiful-dirac-5x2k6u`) | Domanda aperta: «Tengo anche la copia dei contatti nel Core con l'email al team, o la tolgo?» | Rispondere, poi consegna alla figlia «Sito» |
| Pulizia pagine e SEO Influencee (`session_013tSnoKtRwc8QaC7RsM9edD`) | app, sito, tandeem | Finita, **lavoro non pubblicato** | Salvare su un branch, poi archiviare |
| Flusso Talent · Candidature (`session_013tSnoPQHsyccB9usbpFVU4`) | gestiamo, app, api (branch `claude/gallant-rubin-rl6722`) | Domanda aperta: «Approvi il pezzo 2 con la parte B, e teniamo o togliamo quelle due spunte?» · **lavoro non pubblicato** | Salvare, rispondere, diventa la figlia «Talent» |
| Rendi stabile il test talent (`session_013tSnoJnzEsC3ZUtZDR43XY`) | app | Finita (PR 246 unita) | Archiviare |
| Landing page Influencee.it (`session_013i7vxaaydnHQmXeZauqP2n`) | — | Ferma da agosto | Archiviare |

## 5. PR aperte su appinfluencee

- **Chiuse il 21/12** perché già interamente nel main (0 commit in più): #40–#61 (Fasi 3.5–4.7, conformità MASTER).
- **Recenti, da portare avanti (figlia «Dati creator e media kit»):** #267 consensi del profilo, #270 PDF media kit
  con Chromium, #271 completezza del kit, #272 follower dichiarati.
- **Vecchie, da decidere con la titolare (tenere o chiudere), 300–600 commit indietro:** #81, #82, #91, #93, #101,
  #109, #119, #121, #123, #124, #125, #130, #132, #133, #135, #138, #139, #151, #156, #157, #162, #171, #173, #174.

## 6. Struttura

**Madre:** mappa, roadmap e priorità, regole, controllo che due figlie non tocchino gli stessi file, unione e
deploy, riepiloghi per la titolare. Non sviluppa funzioni grandi.

**Figlie** (una per area, un repository principale, un branch per fase, si fermano alla PR):
1. App · Collab e campagne (A4 e seguenti)
2. App · Design e UX (D2b, D3, D4)
3. App · Dati creator e media kit (#267, #270–#272, API social)
4. App · Trends (#156, #157, #171, #173, #174)
5. Talent (talent.influencee.it, candidature)
6. Sito influencee.it (template 2027, SEO, preventivo)
