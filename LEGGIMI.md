# Plugin di talent.influencee.it

Ramo a sé (`talent-plugin`) del repository del sito: contiene solo i plugin di talent.influencee.it.
Non va unito a `main` né agli altri rami.

## Cosa c'è

| Cartella | Cosa |
| :-- | :-- |
| `wp-plugin/influencee-talent-cm` | Influencee Talent · Centri media (survey, roster, area centri media) |
| `wp-plugin/influencee-talent-bo` | Influencee Talent · Back office (candidature, offerte, media kit) |
| `wp-plugin/influencee-talent-aggiornamenti` | Aggiorna da solo i tre plugin su talent |
| `consegne/` | Gli zip pubblicati e `versioni.json`: talent li legge ogni ora |
| `scripts/pubblica.py` | Rifà zip e `versioni.json` |

## Come esce una versione nuova su talent

1. Modifica il plugin in `wp-plugin/<slug>/` e alza `Version:` (e la costante di versione) nel file principale.
2. Provalo su un WordPress locale.
3. `python3 scripts/pubblica.py <slug>`
4. Commit e push su questo ramo. Entro un'ora talent scarica lo zip, controlla l'impronta, fa una copia della
   versione che c'è, installa e verifica che la home risponda. Se non risponde rimette la versione di prima.

Pubblicare qui è pubblicare in produzione: serve la richiesta di Giorgia.

## Controllare da fuori

`GET https://talent.influencee.it/wp-json/influencee-talent-aggiornamenti/v1/stato` → versioni installate, ultimo
controllo, prossimo controllo, ultime righe del registro. In WordPress: Strumenti › Talent · Aggiornamenti
(c'è anche «Controlla adesso»).

## Da sapere

- Il repository è pubblico: qui non entrano mai chiavi, password o dati. Le chiavi dei plugin stanno in
  `wp-config.php` o nelle impostazioni di talent.
- Tandem Forms non è qui: si aggiorna da Tandem.
- Il sito influencee.it usa lo stesso meccanismo dal ramo `claude/dreamy-mendel-3qxvue`, cartella
  `consegne/plugin-wordpress/`.
