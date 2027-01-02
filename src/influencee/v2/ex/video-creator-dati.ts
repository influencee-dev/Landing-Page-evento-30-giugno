/* Dati dei 7 video «Academy creator» (pagina /academy-influencer-marketing/video-creator/).
   Trascrizioni = strumenti/academy-video/testi.json (le parole dette nei video); riassunti e titoli YouTube =
   strumenti/academy-video/YOUTUBE.md. Per pubblicare la pagina: incollare in `youtube` l'ID del video (la parte dopo
   «v=» o dopo «youtu.be/») e in `caricato` la data di caricamento su YouTube (AAAA-MM-GG). Finché un video non ha
   ID e data la pagina resta fuori dal plugin (ready: false). */
export interface VideoAcademy {
  n: number;
  titolo: string;
  titoloYoutube: string;
  durata: string;
  durataIso: string;
  riassunto: string;
  trascrizione: string;
  youtube: string;
  caricato: string;
}

export const VIDEO_ACADEMY: VideoAcademy[] = [
  {
    n: 1,
    titolo: "Cos'è Influencee",
    titoloYoutube: "Cos'è Influencee: il posto dove creator e aziende italiane lavorano insieme | Academy 1/7",
    durata: '1:15',
    durataIso: 'PT1M15S',
    riassunto: "Giorgia Palazzo, tra i fondatori di Influencee, ti spiega in un minuto cosa puoi fare: profilo che i brand trovano, media kit con i numeri aggiornati, offerte della tua categoria e della tua città, collaborazioni dalla proposta al pagamento. Iscriversi è gratis. E ti dice anche cosa non è.",
    trascrizione: "Ciao, sono Giorgia. Influencee l'ho fondata io, quindi te lo spiego senza giri di parole: è il posto dove aziende italiane e creator italiani si trovano e lavorano insieme. Per te che crei contenuti iscriversi è gratis. Non per un mese: sempre. Cosa ci fai? Ti costruisci un profilo che i brand riescono a trovare. Hai un media kit con i tuoi numeri e la data sopra. Vedi le offerte di lavoro della tua categoria e della tua città. E gestisci le collaborazioni in un posto solo: proposta, contratto, consegne e pagamento. Ti dico anche cosa non è. Non è una scorciatoia per diventare famosi e non ti promettiamo collaborazioni. Ti diamo gli strumenti per lavorare in modo serio e farti trovare da chi cerca proprio uno come te. Nei prossimi video te li faccio vedere uno alla volta.",
    youtube: '',
    caricato: '',
  },
  {
    n: 2,
    titolo: "Il tuo profilo in tre passi",
    titoloYoutube: "Come creare il profilo creator su Influencee in tre passi | Academy 2/7",
    durata: '1:10',
    durataIso: 'PT1M10S',
    riassunto: "Email, link, dentro: niente password. Colleghi Instagram, TikTok e YouTube e numeri, foto e bio arrivano da soli, con la spunta rosa accanto al nome. Scegli se sei UGC, influencer o blogger, poi città e categorie: è così che i brand ti trovano.",
    trascrizione: "Iscriversi ci mette pochi minuti, e non ti chiediamo neanche una password. Scrivi la tua email, ti arriva un link, lo apri e sei dentro. L'unica condizione è avere almeno diciotto anni. Poi colleghi i tuoi account: Instagram, TikTok, YouTube. Numeri, foto e bio arrivano da soli, e accanto al tuo nome compare la spunta rosa. Scegli che tipo di creator sei: UGC, influencer o blogger. Anche più di uno. Alla fine scegli città e categorie: te ne proponiamo alcune, tu tieni quelle giuste. Perché vale la pena farlo bene? Perché i brand cercano per categoria, città e numero di follower. Se manca la città, per chi cerca creator a Bari tu non esisti. Due minuti in più adesso valgono più di cento messaggi dopo.",
    youtube: '',
    caricato: '',
  },
  {
    n: 3,
    titolo: "Il media kit con la data sopra",
    titoloYoutube: "Media kit per creator: come farlo con i numeri aggiornati | Academy 3/7",
    durata: '1:05',
    durataIso: 'PT1M5S',
    riassunto: "Il primo documento che un brand ti chiede. Su Influencee lo generi dal menu con i numeri di adesso e la data in copertina, i tuoi video migliori e le collaborazioni segnalate come pubblicità. Lo scarichi in PDF o lo condividi con un link.",
    trascrizione: "La prima cosa che un brand ti chiede è il media kit. E spesso è un PDF fatto anni fa, con numeri che non sono più veri. Su Influencee lo generi dal menu con i numeri di adesso, e in copertina c'è scritto «Dati al» con la data. Dentro ci sono i numeri dei tuoi account, i tuoi video migliori in vetrina, scelti tra quelli dell'ultimo anno con più interazioni rispetto alle visualizzazioni, e le collaborazioni che hai fatto davvero, quelle segnalate come pubblicità. Lo scarichi in PDF oppure lo pubblichi con un link, se vuoi, e puoi ritirarlo quando vuoi. Quando i numeri cambiano ne generi una versione nuova: quelle che hai già mandato restano come erano. Sembra un dettaglio, ma è quello che ti fa sembrare professionale.",
    youtube: '',
    caricato: '',
  },
  {
    n: 4,
    titolo: "Trovare lavoro: le offerte",
    titoloYoutube: "Offerte di lavoro per creator e richieste UGC: come candidarti | Academy 4/7",
    durata: '1:07',
    durataIso: 'PT1M7S',
    riassunto: "Compenso, cambio merce o percentuale sulle vendite, e anche richieste di video UGC che il brand usa sui suoi canali. Come filtrare le offerte giuste e scrivere una candidatura che il brand legge davvero.",
    trascrizione: "Sulla bacheca di Influencee le aziende pubblicano offerte di collaborazione: con un compenso, in cambio di prodotti o con una percentuale sulle vendite. Ci sono anche le richieste di video UGC: li giri tu, il brand li usa sui suoi canali e tu non devi pubblicarli sul tuo profilo. Ogni offerta dice cosa chiede, per quale categoria e in quale città. Tu filtri quelle adatte a te e ti candidi dalla pagina dell'offerta. Un consiglio: scrivi due righe vere su perché quell'offerta fa per te. «Ciao, sono interessata» non basta, e lo sai anche tu. E prima di candidarti guarda il tuo profilo, perché il brand guarderà quello. Se lasci la tua email nella pagina della tua città, ti avvisiamo quando esce un'offerta nuova. Il link è qui sotto.",
    youtube: '',
    caricato: '',
  },
  {
    n: 5,
    titolo: "Una collaborazione senza sorprese",
    titoloYoutube: "Collaborazioni con i brand: termini, contratto e pagamento sicuro | Academy 5/7",
    durata: '1:25',
    durataIso: 'PT1M25S',
    riassunto: "Termini scritti e numerati, controproposte, le due spunte sulla stessa versione. Il brand paga prima che tu cominci, i soldi restano bloccati su Influencee e ti arrivano quando il contenuto è approvato, meno la percentuale di Influencee scritta nei termini. Il contratto si genera da solo.",
    trascrizione: "Una collaborazione va storta quasi sempre per lo stesso motivo: non era chiaro cosa si era deciso. Per questo su Influencee i termini sono scritti: compenso, contenuti, scadenze, diritti d'uso. E ogni versione ha un numero. Se qualcosa non ti torna, fai una controproposta. Quando qualcuno cambia i termini, le accettazioni si azzerano per tutti e due, così nessuno accetta una cosa che non ha letto. La collaborazione parte solo quando avete detto sì alla stessa versione: lo vedi dalle due spunte. Da lì ogni contenuto ha la sua scadenza. Consegni la bozza con un link, il brand approva o chiede una modifica, poi pubblichi e incolli il link del post. Quando c'è un compenso, il brand paga prima che tu cominci, e i soldi restano bloccati su Influencee. Ti arrivano quando il contenuto è approvato, meno la percentuale di Influencee, che vedi scritta nei termini prima di accettare. Il contratto si genera dai termini che avete accettato e lo scarichi dalla pagina della collaborazione.",
    youtube: '',
    caricato: '',
  },
  {
    n: 6,
    titolo: "Dimostrare quanto vali",
    titoloYoutube: "Link tracciati e codici sconto: dimostra ai brand quanto vali | Academy 6/7",
    durata: '0:57',
    durataIso: 'PT0M57S',
    riassunto: "Ogni contenuto può avere il suo link tracciato: click e persone uniche, senza IP e senza bot. Con i codici sconto gli ordini vengono attribuiti alla tua collaborazione. E due strumenti gratuiti per sapere quanto chiedere: calcolo dell'engagement e costo di un post.",
    trascrizione: "Prima o poi un brand ti chiederà: «Ma quante persone mi hai portato?» Su Influencee ogni contenuto può avere il suo link tracciato: lo copi con un clic e lo metti nel post o nelle storie. Contiamo i click e le persone uniche, senza salvare gli indirizzi IP, e i bot non contano. Se il brand usa un codice sconto, gli ordini fatti con quel codice vengono attribuiti alla tua collaborazione con certezza. Alla fine hai numeri veri da mostrare al brand successivo. E se oggi non sai quanto chiedere, sul sito ci sono due strumenti gratuiti: il calcolo dell'engagement e il costo di un post. Usali prima di rispondere a una proposta.",
    youtube: '',
    caricato: '',
  },
  {
    n: 7,
    titolo: "Cosa facciamo noi per te",
    titoloYoutube: "Academy gratuita, programma Ambassador e consulenza per creator | Academy 7/7",
    durata: '1:03',
    durataIso: 'PT1M3S',
    riassunto: "Oltre allo strumento ci sono le persone: corsi gratuiti su Instagram, TikTok e LinkedIn, il programma Ambassador (cinque creator al mese, anche con pochi follower) e la consulenza individuale su profilo, contenuti, prezzi e contratti.",
    trascrizione: "Fin qui ti ho mostrato lo strumento. Adesso ti dico cosa facciamo noi, le persone. C'è un'Academy gratuita, con corsi pratici su Instagram, TikTok, LinkedIn e su come cominciare. Non ti chiediamo niente in cambio. Poi c'è il programma Ambassador. Scegliamo cinque creator al mese, anche con pochi follower, purché i contenuti siano fatti bene. Noi ti facciamo il media kit professionale, un'ora di consulenza con me e ti diamo l'elenco di cento agenzie. Tu in cambio giri cinque video su Influencee. Se invece vuoi andare più veloce, c'è la consulenza individuale: profilo, contenuti, prezzi e contratti. E se hai una domanda, scrivici: nel team c'è una persona che segue solo i creator. Trovi tutto nei link qui sotto.",
    youtube: '',
    caricato: '',
  },
];

export const VIDEO_PRONTI = VIDEO_ACADEMY.every((v) => /^[\w-]{11}$/.test(v.youtube) && /^\d{4}-\d{2}-\d{2}$/.test(v.caricato));
