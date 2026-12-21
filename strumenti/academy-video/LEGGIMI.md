# Academy creator · video con voce e musica

Crea i 7 video della serie «Academy creator» di Influencee. Ogni video ha:
- le animazioni in stile lavagna con i colori del marchio;
- la voce di ChatGPT (OpenAI, modello `gpt-4o-mini-tts`, voce `coral`);
- i sottotitoli dentro il video, più un file `.srt` per YouTube;
- una musica di sottofondo originale che entra ed esce sfumata e si abbassa quando parla la voce.

Questi strumenti non fanno parte del sito e non entrano in nessuna build.

## Cosa serve

- Una chiave OpenAI, salvata come segreto di rete per `api.openai.com` nelle impostazioni dell'ambiente oppure in `OPENAI_API_KEY`. Non va mai scritta nei file.
- `ffmpeg` e Playwright con Chromium (`require('playwright')`).

## Comando

```bash
cd strumenti/academy-video
python3 crea_video.py 1 2 3 4 5 6 7
```

Il risultato finisce in `out/`: per ogni video ci sono `influencee-academy-videoN.mp4` e il suo `.srt`.

### Opzioni

- `VOCE=shimmer python3 crea_video.py 1` per provare un'altra voce.
- `FAKE=1 python3 crea_video.py 2` fa una prova senza OpenAI: al posto della voce usa un tono.

## Come funziona

1. Ogni frase di `testi.json` diventa un file audio. Prima di mandarla a OpenAI, «Influencee» viene scritto «Influensìi», perché la pronuncia giusta è *influensìi*. Nei sottotitoli resta «Influencee».
2. Dalla durata di ogni frase escono i tempi (`times.json`), e animazioni e sottotitoli si agganciano a quei tempi.
3. `rend.js` crea il video fotogramma per fotogramma con Playwright: `video1/scena.html` per il video 1, `serie/serie.html` per i video 2-7.
4. `audio/mix.sh` unisce voce e musica: la musica entra sfumata in 2,5 secondi, si abbassa sotto la voce ed esce sfumata in 3 secondi.

## Altri file

- `audio/musica.py` rigenera la musica: è sintetizzata da zero, quindi non ha diritti di terzi.
- La versione «gobbo», per registrare con la propria voce, si fa con `PROMPTER=1 PRE=3 VID=2 node rend.js serie/serie.html video gobbo2.mp4`.

La scritta «Voce generata con intelligenza artificiale» resta sempre nel video, perché lo chiede l'AI Act (art. 50).
