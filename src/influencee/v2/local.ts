/* Testi locali delle pagine città e regione (dicembre 2026): ogni pagina dice per quali attività e settori
   funzionano gli influencer in quella zona, con fatti noti del territorio (niente numeri sui creator).
   `s`: pagine categoria collegate (slug), nell'ordine in cui compaiono.
   Volumi di ricerca (Semrush IT, 16/12/2026) per scegliere il title: il nome della città batte quasi sempre
   l'aggettivo (influencer milano 140 / milanesi 20, torino 170 / torinesi 30, bergamo 140, bologna 140), tranne
   Napoli (napoletani 390, napoletane 90, tiktoker napoletani 170), Roma (romani 110 / roma 90), Genova
   (genovesi 40 / genova 30), Veneto (veneti 170 / veneto 70), Sicilia (siciliani 50 / sicilia 20),
   Puglia (pugliesi 30 / puglia 20). */

export interface Local {
  t: string;
  s: string[];
}

/** come si chiamano i settori nelle frasi */
export const SECTOR: Record<string, string> = {
  'food-influencers': 'ristorazione',
  'travel-influencers': 'turismo',
  'fashion-influencers': 'moda',
  'lifestyle-influencers': 'negozi',
  'fitness-influencers': 'sport',
  'music-influencers': 'musica ed eventi',
  'home-influencers': 'arredamento',
  'motori-influencers': 'motori',
  'book-influencers': 'cultura',
  'mom-influencers': 'famiglie',
  'comic-influencers': 'intrattenimento',
  'gaming-influencers': 'gaming e fumetto',
  'health-influencers': 'benessere',
  'photography-influencers': 'arte e fotografia',
  'wedding-influencers': 'matrimoni',
};

/** città e regioni in cui l'aggettivo ha più ricerche del nome (title con l'aggettivo davanti) */
export const DEMONYM_FIRST = new Set(['napoli', 'roma', 'genova', 'veneto', 'sicilia', 'puglia']);

export const CITY_LOCAL: Record<string, Local> = {
  // Lombardia
  milano: { t: 'Milano è la capitale italiana di moda e design, con fashion week, Salone del Mobile, showroom e agenzie: qui si lanciano collezioni e prodotti, e i creator milanesi raccontano aperture, locali ed eventi a un pubblico che segue le tendenze.', s: ['fashion-influencers', 'lifestyle-influencers', 'food-influencers'] },
  monza: { t: 'Monza e la Brianza uniscono l’autodromo del Gran Premio, il parco della Villa Reale e un distretto storico del mobile: campagne su motori, arredamento e attività locali trovano creator vicini al loro pubblico.', s: ['motori-influencers', 'home-influencers', 'lifestyle-influencers'] },
  varese: { t: 'Varese, la città giardino tra laghi e Prealpi, vicina a Milano e alla Svizzera, ha un pubblico che ama outdoor, sport e weekend nel verde: adatta a turismo di prossimità, palestre e attività locali.', s: ['fitness-influencers', 'travel-influencers', 'food-influencers'] },
  como: { t: 'Como e il suo lago sono una meta del turismo internazionale e del lusso, con ville, hotel e la tradizione della seta: funzionano campagne di hospitality, matrimoni, moda e ristorazione raccontate da creator che vivono il lago tutto l’anno.', s: ['travel-influencers', 'wedding-influencers', 'fashion-influencers'] },
  bergamo: { t: 'Bergamo, con Città Alta, l’aeroporto di Orio al Serio e una forte cultura gastronomica, è un buon mercato per ristoranti, turismo e commercio; molti creator bergamaschi raccontano anche le valli e lo sport in montagna.', s: ['food-influencers', 'travel-influencers', 'fitness-influencers'] },
  brescia: { t: 'Brescia ha un tessuto di imprese e commercio molto forte e sta tra il Lago di Garda e la Franciacorta, terra di bollicine: ideale per campagne su food e vino, turismo sul lago e negozi della città.', s: ['food-influencers', 'travel-influencers', 'lifestyle-influencers'] },
  pavia: { t: 'Pavia è una città universitaria con collegi storici e un pubblico giovane; tra Oltrepò e campagna lombarda funziona per locali, servizi per studenti, food e prodotti del territorio.', s: ['food-influencers', 'lifestyle-influencers', 'book-influencers'] },
  lecco: { t: 'Lecco, sul ramo del Lago di Como tra le montagne, ha un pubblico appassionato di outdoor, arrampicata ed escursioni: adatta a campagne di sport, turismo e attrezzatura per la montagna.', s: ['fitness-influencers', 'travel-influencers', 'lifestyle-influencers'] },
  lodi: { t: 'Lodi e il suo territorio agricolo, a due passi da Milano, offrono un pubblico attento ai prodotti locali, alle famiglie e al commercio di vicinato: campagne per negozi, ristoranti e servizi della zona.', s: ['food-influencers', 'mom-influencers', 'lifestyle-influencers'] },
  cremona: { t: 'Cremona è famosa nel mondo per la liuteria e i violini, e per il torrone: un contesto unico per campagne di musica, cultura e prodotti alimentari tipici.', s: ['music-influencers', 'food-influencers', 'book-influencers'] },
  mantova: { t: 'Mantova, città d’arte patrimonio UNESCO circondata dai laghi e sede del Festivaletteratura, si presta a campagne di turismo culturale, editoria ed enogastronomia.', s: ['travel-influencers', 'book-influencers', 'food-influencers'] },
  // Emilia-Romagna
  bologna: { t: 'Bologna, città universitaria e capitale della cucina emiliana, ha un pubblico giovane e attento al cibo; con fiere ed eventi tutto l’anno è adatta a campagne food, locali, musica e servizi per studenti.', s: ['food-influencers', 'lifestyle-influencers', 'music-influencers'] },
  reggioemilia: { t: 'Reggio Emilia, tra Parmigiano Reggiano, imprese manifatturiere e un’attenzione speciale all’infanzia e alla scuola, si presta a campagne per famiglie, food e attività locali.', s: ['food-influencers', 'mom-influencers', 'lifestyle-influencers'] },
  parma: { t: 'Parma è il cuore della Food Valley italiana, con prosciutto, Parmigiano e grandi aziende alimentari: il contesto ideale per food influencer, ristorazione e turismo enogastronomico.', s: ['food-influencers', 'travel-influencers', 'lifestyle-influencers'] },
  piacenza: { t: 'Piacenza, al confine tra Emilia e Lombardia, ha una forte tradizione di salumi e vini dei Colli Piacentini e un pubblico legato al territorio: campagne di food, vino e attività locali.', s: ['food-influencers', 'travel-influencers', 'lifestyle-influencers'] },
  modena: { t: 'Modena unisce motori e cucina: è la terra di Ferrari e Maserati e dell’aceto balsamico tradizionale. Funziona per campagne automotive, food e turismo enogastronomico.', s: ['motori-influencers', 'food-influencers', 'travel-influencers'] },
  ferrara: { t: 'Ferrara, città rinascimentale da girare in bicicletta, con il Delta del Po a poca distanza, è adatta a campagne di turismo lento, cultura, eventi e ristorazione.', s: ['travel-influencers', 'food-influencers', 'book-influencers'] },
  'forli-cesena': { t: 'La provincia di Forlì-Cesena va dalla riviera di Cesenatico all’Appennino, con terme e cucina romagnola: un pubblico ideale per turismo, benessere e ristorazione.', s: ['travel-influencers', 'food-influencers', 'health-influencers'] },
  rimini: { t: 'Rimini è la capitale della riviera romagnola, tra spiagge, vita notturna, fiere e congressi: perfetta per campagne di hospitality, eventi, locali e turismo estivo.', s: ['travel-influencers', 'lifestyle-influencers', 'food-influencers'] },
  'infleuncer-ravenna': { t: 'Ravenna, città dei mosaici bizantini patrimonio UNESCO, con i lidi della costa e il porto, si presta a campagne di turismo culturale, mare ed eventi.', s: ['travel-influencers', 'food-influencers', 'photography-influencers'] },
  // Veneto
  venezia: { t: 'Venezia è una delle mete più fotografate al mondo, con Biennale, Mostra del Cinema e Carnevale: hospitality, artigianato, moda ed eventi trovano qui creator con un pubblico anche internazionale.', s: ['travel-influencers', 'photography-influencers', 'fashion-influencers'] },
  padova: { t: 'Padova ha una delle università più antiche d’Europa e un pubblico giovane; con un tessuto di imprese forte e Venezia a mezz’ora, funziona per locali, servizi, food e moda.', s: ['lifestyle-influencers', 'food-influencers', 'fashion-influencers'] },
  vicenza: { t: 'Vicenza, la città del Palladio, è un centro dell’oreficeria e della moda, con una fiera dedicata al gioiello: adatta a campagne di gioielli, abbigliamento e attività locali.', s: ['fashion-influencers', 'lifestyle-influencers', 'food-influencers'] },
  verona: { t: 'Verona, con l’Arena e la stagione lirica, il Lago di Garda vicino e Vinitaly, è perfetta per campagne su vino, turismo, eventi e musica.', s: ['travel-influencers', 'food-influencers', 'music-influencers'] },
  treviso: { t: 'Treviso e la sua provincia sono terra di Prosecco, tiramisù e grandi marchi dell’abbigliamento e dello sport: campagne di food, moda e sportswear trovano qui un pubblico attento.', s: ['food-influencers', 'fashion-influencers', 'fitness-influencers'] },
  belluno: { t: 'Belluno e le Dolomiti, con Cortina e le piste da sci, hanno un pubblico di montagna e outdoor; la provincia è anche la patria dell’occhialeria: campagne di turismo, sport invernali e ottica.', s: ['travel-influencers', 'fitness-influencers', 'fashion-influencers'] },
  rovigo: { t: 'Rovigo e il Polesine, tra il Po e il suo Delta, offrono un turismo lento fatto di natura, birdwatching e cucina di fiume: adatti a campagne di territorio, food e attività locali.', s: ['travel-influencers', 'food-influencers', 'lifestyle-influencers'] },
  // Campania
  napoli: { t: 'Napoli ha una delle community social più vivaci d’Italia: pizza, cucina, comicità e musica nascono qui e girano in tutto il Paese. Funziona per campagne food, ristorazione, moda e intrattenimento, con creator napoletani molto seguiti anche su TikTok.', s: ['food-influencers', 'comic-influencers', 'music-influencers'] },
  salerno: { t: 'Salerno è la porta della Costiera Amalfitana e del Cilento, con le Luci d’Artista d’inverno: adatta a campagne di turismo, ristorazione e prodotti tipici come mozzarella di bufala e limoni.', s: ['travel-influencers', 'food-influencers', 'lifestyle-influencers'] },
  benevento: { t: 'Benevento e il Sannio sono terra di vino, torrone e borghi: un pubblico legato al territorio, adatto a campagne di food, vino e turismo nelle aree interne.', s: ['food-influencers', 'travel-influencers', 'lifestyle-influencers'] },
  caserta: { t: 'Caserta, con la Reggia e la mozzarella di bufala, unisce turismo e food: ristorazione, prodotti tipici, matrimoni ed eventi trovano qui creator della zona.', s: ['food-influencers', 'travel-influencers', 'wedding-influencers'] },
  avellino: { t: 'Avellino e l’Irpinia sono terra di grandi vini come Taurasi e Fiano di Avellino e di prodotti di montagna: adatte a campagne di vino, food e turismo nelle aree interne.', s: ['food-influencers', 'travel-influencers', 'lifestyle-influencers'] },
  // Toscana
  firenze: { t: 'Firenze è la culla del Rinascimento e una capitale della moda, con Pitti Uomo, l’artigianato della pelle e milioni di visitatori: perfetta per campagne di moda, turismo, food e arte.', s: ['fashion-influencers', 'travel-influencers', 'photography-influencers'] },
  pisa: { t: 'Pisa, con la Torre e un’università molto frequentata, ha un pubblico giovane e turistico, con il mare a pochi chilometri: campagne per locali, turismo e servizi per studenti.', s: ['travel-influencers', 'lifestyle-influencers', 'food-influencers'] },
  livorno: { t: 'Livorno, città di mare e di porto, con il cacciucco e un pubblico ironico e affezionato alla sua città: adatta a campagne di food, mare e attività locali.', s: ['food-influencers', 'travel-influencers', 'comic-influencers'] },
  lucca: { t: 'Lucca, con le mura, il Lucca Comics & Games e il Summer Festival, è un riferimento per fumetto, gaming e musica: campagne di intrattenimento, eventi e turismo.', s: ['gaming-influencers', 'music-influencers', 'travel-influencers'] },
  pistoia: { t: 'Pistoia è nota per i vivai e il verde, oltre che per un centro storico vivace e il Pistoia Blues: adatta a campagne su casa e giardino, musica e attività locali.', s: ['home-influencers', 'music-influencers', 'lifestyle-influencers'] },
  prato: { t: 'Prato è uno dei principali distretti tessili d’Europa, con una lunga tradizione nel riciclo dei tessuti: campagne di moda, abbigliamento e sostenibilità.', s: ['fashion-influencers', 'lifestyle-influencers', 'food-influencers'] },
  arezzo: { t: 'Arezzo, città dell’oreficeria e della Fiera Antiquaria, con la Giostra del Saracino e la Valdichiana, è adatta a campagne di gioielli, antiquariato e turismo.', s: ['fashion-influencers', 'travel-influencers', 'home-influencers'] },
  siena: { t: 'Siena, con il Palio, il Chianti e la Val d’Orcia, è una meta del turismo enogastronomico e culturale: campagne di vino, hospitality e prodotti tipici.', s: ['travel-influencers', 'food-influencers', 'photography-influencers'] },
  // Puglia
  bari: { t: 'Bari è il centro della Puglia, con il porto, Bari Vecchia e un cibo di strada famoso: adatta a campagne di food, turismo e commercio, con creator baresi molto legati alla città.', s: ['food-influencers', 'travel-influencers', 'lifestyle-influencers'] },
  lecce: { t: 'Lecce, capitale del barocco e del Salento, attira turismo estivo, matrimoni e grandi eventi: perfetta per campagne di hospitality, wedding, food e mare.', s: ['travel-influencers', 'wedding-influencers', 'food-influencers'] },
  foggia: { t: 'Foggia e la Capitanata, con il Gargano e una grande produzione agricola, si prestano a campagne di prodotti agroalimentari, turismo sul mare e attività locali.', s: ['food-influencers', 'travel-influencers', 'lifestyle-influencers'] },
  taranto: { t: 'Taranto, la città dei due mari, con il museo archeologico MArTA e una lunga tradizione di pesca e mitilicoltura, ha un pubblico legato al mare: campagne di turismo, food ed eventi.', s: ['travel-influencers', 'food-influencers', 'lifestyle-influencers'] },
  brindisi: { t: 'Brindisi, porto verso la Grecia, con la Valle d’Itria e le masserie a poca distanza, è adatta a campagne di turismo, matrimoni in masseria e prodotti del territorio.', s: ['travel-influencers', 'wedding-influencers', 'food-influencers'] },
  // Sicilia
  catania: { t: 'Catania, tra l’Etna e il mare, ha un cibo di strada amatissimo e una vita notturna vivace: adatta a campagne food, turismo ed eventi, con creator catanesi molto attivi.', s: ['food-influencers', 'travel-influencers', 'lifestyle-influencers'] },
  palermo: { t: 'Palermo ha uno dei cibi di strada più famosi d’Europa e un percorso arabo-normanno patrimonio UNESCO: perfetta per campagne di food, turismo e cultura.', s: ['food-influencers', 'travel-influencers', 'photography-influencers'] },
  siracusa: { t: 'Siracusa e Ortigia, con il teatro greco, il barocco della Val di Noto e il mare, sono mete di turismo culturale e di matrimoni: campagne di hospitality e food.', s: ['travel-influencers', 'wedding-influencers', 'food-influencers'] },
  messina: { t: 'Messina, sullo Stretto, a poca distanza da Taormina e dalle Eolie, si presta a campagne di turismo, mare e prodotti tipici siciliani.', s: ['travel-influencers', 'food-influencers', 'lifestyle-influencers'] },
  trapani: { t: 'Trapani, con le saline, le Egadi, San Vito Lo Capo e il Cous Cous Fest, è adatta a campagne di turismo estivo, food ed eventi.', s: ['travel-influencers', 'food-influencers', 'photography-influencers'] },
  ragusa: { t: 'Ragusa e il barocco della Val di Noto, con Modica e il suo cioccolato, attirano turismo culturale e gastronomico: campagne per hospitality e prodotti tipici.', s: ['travel-influencers', 'food-influencers', 'photography-influencers'] },
  agrigento: { t: 'Agrigento, con la Valle dei Templi e la Scala dei Turchi, è una meta di turismo culturale e balneare: campagne di hospitality, food e territorio.', s: ['travel-influencers', 'food-influencers', 'photography-influencers'] },
  // Lazio
  roma: { t: 'Roma unisce turismo, ristorazione, moda, cinema ed eventi in una città che vive di quartieri: funziona per campagne nazionali e locali, con creator romani che raccontano locali, mostre e vita di tutti i giorni.', s: ['food-influencers', 'travel-influencers', 'lifestyle-influencers'] },
  latina: { t: 'Latina e l’Agro Pontino, con il litorale di Sabaudia e il Circeo, uniscono mare, agricoltura e sport all’aperto: campagne di turismo, food e outdoor.', s: ['travel-influencers', 'food-influencers', 'fitness-influencers'] },
  frosinone: { t: 'Frosinone e la Ciociaria, tra abbazie, terme di Fiuggi e cucina tradizionale, sono adatte a campagne di turismo, benessere e prodotti tipici.', s: ['travel-influencers', 'food-influencers', 'health-influencers'] },
  viterbo: { t: 'Viterbo e la Tuscia, con le terme, il lago di Bolsena e borghi come Civita di Bagnoregio, si prestano a campagne di turismo lento, benessere e food.', s: ['travel-influencers', 'health-influencers', 'food-influencers'] },
  rieti: { t: 'Rieti, al centro d’Italia, con il Terminillo e i cammini della Valle Santa, ha un pubblico legato a montagna e cucina tradizionale: campagne di outdoor, turismo e food.', s: ['travel-influencers', 'fitness-influencers', 'food-influencers'] },
  // Abruzzo
  pescara: { t: 'Pescara è la città della movida e del mare in Abruzzo, con gli arrosticini e una lunga costa: adatta a campagne di locali, food, turismo estivo e moda.', s: ['food-influencers', 'travel-influencers', 'lifestyle-influencers'] },
  teramo: { t: 'Teramo, tra il Gran Sasso e la costa dei borghi marinari, unisce montagna e mare: campagne di turismo, sport all’aperto e prodotti tipici.', s: ['travel-influencers', 'fitness-influencers', 'food-influencers'] },
  laquila: { t: 'L’Aquila, con il Gran Sasso, Campo Imperatore e i borghi della montagna abruzzese, si presta a campagne di turismo, sport invernali e cultura.', s: ['travel-influencers', 'fitness-influencers', 'food-influencers'] },
  chieti: { t: 'Chieti e la sua provincia, dalla Costa dei Trabocchi alla Majella, offrono mare, montagna e vino: adatte a campagne di turismo, food e outdoor.', s: ['travel-influencers', 'food-influencers', 'fitness-influencers'] },
  // Marche
  ancona: { t: 'Ancona e la Riviera del Conero, con le sue spiagge e il porto, sono adatte a campagne di turismo, mare e cucina di pesce.', s: ['travel-influencers', 'food-influencers', 'lifestyle-influencers'] },
  pesaro: { t: 'Pesaro, città di Rossini e della bicicletta, con un distretto del mobile importante, si presta a campagne di musica, arredamento, sport e turismo balneare.', s: ['music-influencers', 'home-influencers', 'travel-influencers'] },
  'ascoli-piceno': { t: 'Ascoli Piceno, con la Quintana, le olive all’ascolana e un centro storico in travertino, è adatta a campagne di food, turismo e tradizioni.', s: ['food-influencers', 'travel-influencers', 'lifestyle-influencers'] },
  macerata: { t: 'Macerata, con lo Sferisterio e la sua stagione lirica e il distretto calzaturiero marchigiano vicino, si presta a campagne di musica, scarpe e moda, e turismo.', s: ['music-influencers', 'fashion-influencers', 'travel-influencers'] },
  // Piemonte
  torino: { t: 'Torino è la città dell’automobile, del cioccolato e del caffè, con il Salone del Libro e una scena culturale viva: adatta a campagne di motori, food, editoria ed eventi.', s: ['food-influencers', 'motori-influencers', 'book-influencers'] },
  cuneo: { t: 'Cuneo e la sua provincia, con Langhe, Roero, tartufo bianco d’Alba e grandi vini, sono la meta ideale per campagne di vino, food e turismo enogastronomico.', s: ['food-influencers', 'travel-influencers', 'lifestyle-influencers'] },
  alessandria: { t: 'Alessandria e il Monferrato, tra vini, colline patrimonio UNESCO e la storia del cappello Borsalino, si prestano a campagne di vino, turismo e moda.', s: ['food-influencers', 'travel-influencers', 'fashion-influencers'] },
  novara: { t: 'Novara, tra risaie, gorgonzola e il Lago Maggiore vicino, è adatta a campagne di prodotti alimentari, turismo sui laghi e attività locali.', s: ['food-influencers', 'travel-influencers', 'lifestyle-influencers'] },
  asti: { t: 'Asti, con il Palio, l’Asti spumante e la Barbera, è un centro del vino piemontese: campagne di vino, food ed eventi.', s: ['food-influencers', 'travel-influencers', 'lifestyle-influencers'] },
  // Liguria
  genova: { t: 'Genova, città di porto con pesto, focaccia, l’Acquario e i caruggi, ha un pubblico molto affezionato e un turismo in crescita: campagne di food, turismo e cultura.', s: ['food-influencers', 'travel-influencers', 'lifestyle-influencers'] },
  'la-spezia': { t: 'La Spezia è la porta delle Cinque Terre e del Golfo dei Poeti: adatta a campagne di turismo, mare, hospitality e food.', s: ['travel-influencers', 'food-influencers', 'photography-influencers'] },
  savona: { t: 'Savona e la Riviera di Ponente, con spiagge per famiglie e il porto delle crociere, si prestano a campagne di turismo balneare, famiglie e food.', s: ['travel-influencers', 'mom-influencers', 'food-influencers'] },
  imperia: { t: 'Imperia e la Riviera dei Fiori, con l’olio taggiasco e Sanremo con il suo Festival, sono adatte a campagne di musica, turismo e prodotti tipici.', s: ['music-influencers', 'travel-influencers', 'food-influencers'] },
  // Friuli-Venezia Giulia
  pordenone: { t: 'Pordenone ha un forte tessuto industriale, il festival Pordenonelegge e il Friuli occidentale tra montagna e laghi: campagne di editoria, casa e attività locali.', s: ['book-influencers', 'home-influencers', 'lifestyle-influencers'] },
  udine: { t: 'Udine e il Friuli, tra prosciutto di San Daniele, vini del Friuli e montagna, con una forte identità locale, si prestano a campagne di food, vino e turismo.', s: ['food-influencers', 'travel-influencers', 'lifestyle-influencers'] },
  trieste: { t: 'Trieste, città mitteleuropea del caffè e della Barcolana, con il Carso e il mare, è adatta a campagne di turismo, food e sport in barca.', s: ['travel-influencers', 'food-influencers', 'fitness-influencers'] },
  gorizia: { t: 'Gorizia, città di confine con la Slovenia e Capitale europea della cultura 2025 insieme a Nova Gorica, con il Collio vicino, si presta a campagne di turismo, vino e cultura.', s: ['travel-influencers', 'food-influencers', 'book-influencers'] },
  // Umbria
  perugia: { t: 'Perugia, con Umbria Jazz, Eurochocolate e due università, ha un pubblico giovane e un turismo culturale costante: campagne di eventi, food e musica.', s: ['music-influencers', 'food-influencers', 'travel-influencers'] },
  terni: { t: 'Terni, la città di San Valentino, con la Cascata delle Marmore e una tradizione industriale, è adatta a campagne di turismo, outdoor e attività locali.', s: ['travel-influencers', 'fitness-influencers', 'lifestyle-influencers'] },
  // Trentino-Alto Adige
  bolzano: { t: 'Bolzano e l’Alto Adige, bilingui, con Dolomiti, mercatini di Natale e una cultura del benessere, si prestano a campagne di turismo, montagna, food e sport.', s: ['travel-influencers', 'fitness-influencers', 'food-influencers'] },
  trento: { t: 'Trento e il Trentino, con Dolomiti, laghi, mele e spumante Trentodoc, sono adatti a campagne di turismo, sport all’aperto e prodotti del territorio.', s: ['travel-influencers', 'fitness-influencers', 'food-influencers'] },
  // Calabria
  'reggio-calabria': { t: 'Reggio Calabria, con i Bronzi di Riace, il lungomare e il bergamotto, si presta a campagne di turismo, cultura e prodotti tipici.', s: ['travel-influencers', 'food-influencers', 'photography-influencers'] },
  cosenza: { t: 'Cosenza, con l’Università della Calabria, la Sila e la costa tirrenica, ha un pubblico giovane: campagne per locali, servizi per studenti, montagna e mare.', s: ['lifestyle-influencers', 'travel-influencers', 'food-influencers'] },
  catanzaro: { t: 'Catanzaro e la costa ionica, tra spiagge e la Sila Piccola, si prestano a campagne di turismo balneare, food e attività locali.', s: ['travel-influencers', 'food-influencers', 'lifestyle-influencers'] },
  // Sardegna
  nuoro: { t: 'Nuoro e la Barbagia, terra di tradizioni, del Supramonte e di una longevità famosa nel mondo, sono adatte a campagne di turismo, outdoor, prodotti tipici e benessere.', s: ['travel-influencers', 'food-influencers', 'health-influencers'] },
  cagliari: { t: 'Cagliari, con il Poetto, i fenicotteri e una vita all’aperto quasi tutto l’anno, è adatta a campagne di turismo, mare, sport e food.', s: ['travel-influencers', 'fitness-influencers', 'food-influencers'] },
  sassari: { t: 'Sassari e il nord-ovest della Sardegna, con Alghero, Stintino e l’Asinara, sono mete del turismo estivo: campagne di hospitality, mare e food.', s: ['travel-influencers', 'food-influencers', 'lifestyle-influencers'] },
  // Valle d'Aosta, Basilicata, Molise
  aosta: { t: 'Aosta e la Valle d’Aosta, con Monte Bianco, Cervinia, Courmayeur e la fontina, sono perfette per campagne di sport invernali, montagna e prodotti del territorio.', s: ['travel-influencers', 'fitness-influencers', 'food-influencers'] },
  potenza: { t: 'Potenza e la Basilicata interna, tra Dolomiti Lucane, Volo dell’Angelo e borghi, sono adatte a campagne di turismo e outdoor.', s: ['travel-influencers', 'fitness-influencers', 'food-influencers'] },
  matera: { t: 'Matera, con i Sassi patrimonio UNESCO e il titolo di Capitale europea della cultura 2019, attira turismo, cinema e matrimoni: campagne di hospitality e cultura.', s: ['travel-influencers', 'photography-influencers', 'wedding-influencers'] },
  campobasso: { t: 'Campobasso e il Molise, con borghi, tratturi, montagna e la costa di Termoli, sono adatti a campagne di turismo lento e prodotti tipici.', s: ['travel-influencers', 'food-influencers', 'lifestyle-influencers'] },
};

export const REGION_LOCAL: Record<string, Local> = {
  lombardia: { t: 'La Lombardia è il motore economico d’Italia: da Milano, capitale di moda e design, ai laghi di Como e Garda fino alle valli alpine. Ogni provincia ha creator con un pubblico locale, per campagne di moda, food, turismo e negozi.', s: ['fashion-influencers', 'food-influencers', 'travel-influencers'] },
  'emilia-romagna': { t: 'L’Emilia-Romagna unisce Food Valley, Motor Valley e riviera: cucina famosa nel mondo, case automobilistiche e turismo balneare. È ideale per campagne food, motori e hospitality, città per città.', s: ['food-influencers', 'motori-influencers', 'travel-influencers'] },
  veneto: { t: 'Il Veneto va da Venezia alle Dolomiti, dal Garda alle colline del Prosecco, con distretti di moda, occhialeria e sportswear: campagne di turismo, vino, moda e sport trovano creator veneti in ogni provincia.', s: ['travel-influencers', 'food-influencers', 'fashion-influencers'] },
  campania: { t: 'La Campania, da Napoli alle costiere e alle isole, ha una cucina famosa nel mondo e community social tra le più attive d’Italia: campagne di food, turismo, moda e intrattenimento.', s: ['food-influencers', 'travel-influencers', 'comic-influencers'] },
  toscana: { t: 'La Toscana unisce arte, vino, moda e turismo: Firenze e Pitti, il Chianti, la Versilia, Lucca Comics. È adatta a campagne di hospitality, enogastronomia, moda ed eventi.', s: ['travel-influencers', 'food-influencers', 'fashion-influencers'] },
  puglia: { t: 'La Puglia è una delle mete estive più amate, tra mare, masserie, matrimoni e cucina di territorio: campagne di hospitality, wedding, food e prodotti tipici, con creator pugliesi in ogni provincia.', s: ['travel-influencers', 'food-influencers', 'wedding-influencers'] },
  sicilia: { t: 'La Sicilia unisce cibo di strada, isole, barocco e l’Etna: è una meta di turismo tutto l’anno, perfetta per campagne di food, hospitality e territorio raccontate da creator siciliani.', s: ['food-influencers', 'travel-influencers', 'photography-influencers'] },
  lazio: { t: 'Il Lazio è Roma, con turismo, cinema e ristorazione, ma anche Castelli Romani, litorale e Tuscia: campagne nazionali e locali, dal food al turismo lento.', s: ['food-influencers', 'travel-influencers', 'lifestyle-influencers'] },
  abruzzo: { t: 'L’Abruzzo ha parchi nazionali, montagna e la Costa dei Trabocchi: si presta a campagne di turismo, outdoor e prodotti tipici, con un pubblico legato al territorio.', s: ['travel-influencers', 'food-influencers', 'fitness-influencers'] },
  marche: { t: 'Le Marche uniscono colline, borghi, la Riviera del Conero e distretti del mobile e delle calzature: campagne di turismo, moda, casa e food.', s: ['travel-influencers', 'fashion-influencers', 'home-influencers'] },
  piemonte: { t: 'Il Piemonte va da Torino, città dell’auto e del cioccolato, alle Langhe dei grandi vini e alle montagne olimpiche: campagne di food, vino, motori e turismo.', s: ['food-influencers', 'motori-influencers', 'travel-influencers'] },
  liguria: { t: 'La Liguria, tra Cinque Terre, Portofino, Sanremo e il pesto, vive di mare e turismo: campagne di hospitality, food, musica ed eventi.', s: ['travel-influencers', 'food-influencers', 'music-influencers'] },
  'friuli-venezia-giulia': { t: 'Il Friuli-Venezia Giulia unisce Trieste mitteleuropea, il Collio, il prosciutto di San Daniele e le Alpi: campagne di food, vino, turismo e cultura.', s: ['food-influencers', 'travel-influencers', 'book-influencers'] },
  umbria: { t: 'L’Umbria, cuore verde d’Italia, ha borghi, cammini, Umbria Jazz ed Eurochocolate: campagne di turismo lento, eventi e food.', s: ['travel-influencers', 'music-influencers', 'food-influencers'] },
  'trentino-alto-adige': { t: 'Il Trentino-Alto Adige è Dolomiti, sci, laghi, mele e benessere: la regione giusta per campagne di turismo di montagna, sport e prodotti del territorio.', s: ['travel-influencers', 'fitness-influencers', 'food-influencers'] },
  calabria: { t: 'La Calabria ha centinaia di chilometri di costa, la Sila e prodotti come bergamotto, peperoncino e ’nduja: campagne di turismo balneare, food e territorio.', s: ['travel-influencers', 'food-influencers', 'lifestyle-influencers'] },
  sardegna: { t: 'La Sardegna è mare e turismo estivo, ma anche tradizioni dell’interno, artigianato e cucina pastorale: campagne di hospitality, food e territorio.', s: ['travel-influencers', 'food-influencers', 'fitness-influencers'] },
  'valle-daosta': { t: 'La Valle d’Aosta, con Monte Bianco, Cervino e Monte Rosa, è la regione di sci, alpinismo e prodotti di montagna: campagne di turismo e sport.', s: ['travel-influencers', 'fitness-influencers', 'food-influencers'] },
  basilicata: { t: 'La Basilicata, tra i Sassi di Matera, Maratea e le Dolomiti Lucane, è una meta in crescita per turismo, cinema e outdoor.', s: ['travel-influencers', 'photography-influencers', 'fitness-influencers'] },
  molise: { t: 'Il Molise, con borghi, tratturi, montagna e la costa di Termoli, si presta a campagne di turismo lento e prodotti tipici.', s: ['travel-influencers', 'food-influencers', 'lifestyle-influencers'] },
};

/** Idee di campagna per le città e regioni con più clic da Search Console (export nel repository): eventi e stagioni
   noti del territorio, niente numeri. */
export const IDEE: Record<string, { t: string; x: string }[]> = {
  milano: [
    { t: 'Settimane della moda e del design', x: 'durante la fashion week e il Salone del Mobile la città è piena di eventi: creator milanesi raccontano presentazioni, showroom e aperture in tempo reale.' },
    { t: 'Aperitivo e nuovi locali', x: 'un giro di storie la sera dell’apertura, con un codice per la prima settimana, porta clienti già dal giorno dopo.' },
    { t: 'Negozi di quartiere', x: 'Isola, Navigli, Porta Venezia: un micro creator che vive in zona vale più di un profilo nazionale per un negozio.' },
  ],
  napoli: [
    { t: 'Pizzerie e cibo di strada', x: 'la prova del piatto con la reazione in camera è il formato che a Napoli gira di più, anche fuori città.' },
    { t: 'Sketch e comicità', x: 'i creator comici napoletani portano un prodotto dentro una situazione quotidiana: il video viene condiviso e ricordato.' },
    { t: 'Turismo e lungomare', x: 'hotel, B&B ed escursioni verso le isole e la costiera si raccontano bene con reel e storie durante il soggiorno.' },
  ],
  bologna: [
    { t: 'Cucina tradizionale e nuove aperture', x: 'tortellini, osterie e locali nuovi: i food creator bolognesi hanno un pubblico che prenota davvero.' },
    { t: 'Studenti universitari', x: 'servizi, app, palestre e locali per studenti trovano qui un pubblico giovane, con picchi a settembre e ottobre.' },
    { t: 'Fiere ed eventi', x: 'nelle settimane delle fiere un creator locale racconta stand, presentazioni e serate collegate.' },
  ],
  firenze: [
    { t: 'Pitti Uomo e moda', x: 'nelle giornate di Pitti la città si riempie di buyer e fotografi: momento ideale per brand di abbigliamento e accessori.' },
    { t: 'Artigianato e pelle', x: 'botteghe e laboratori raccontati da un creator mostrano la lavorazione: contenuti che funzionano anche all’estero.' },
    { t: 'Hospitality e ristoranti', x: 'hotel, ristoranti e esperienze per turisti si promuovono con creator che parlano anche al pubblico internazionale.' },
  ],
  bari: [
    { t: 'Bari Vecchia e cibo di strada', x: 'focaccia, panzerotti e orecchiette fatte in strada: i contenuti food sulla città vecchia sono tra i più condivisi.' },
    { t: 'Estate e mare', x: 'lidi, locali sul mare ed eventi estivi si promuovono con un calendario di storie da giugno a settembre.' },
    { t: 'Commercio del centro', x: 'negozi di via Sparano e del Murattiano: micro creator baresi per saldi, aperture e collezioni.' },
  ],
  roma: [
    { t: 'Ristoranti e quartieri', x: 'Trastevere, Testaccio, Pigneto: a Roma ogni quartiere ha i suoi creator e un pubblico che si muove in zona.' },
    { t: 'Turismo e esperienze', x: 'tour, hotel e attività per visitatori raccontati da creator romani che conoscono la città fuori dai percorsi classici.' },
    { t: 'Eventi, mostre e cinema', x: 'anteprime, mostre e festival funzionano con storie in diretta e un reel di riepilogo.' },
  ],
  venezia: [
    { t: 'Biennale, Mostra del Cinema e Carnevale', x: 'tre momenti dell’anno con attenzione mondiale: hospitality, moda e artigianato possono farsi vedere da un pubblico internazionale.' },
    { t: 'Artigianato', x: 'vetro di Murano, merletti di Burano e botteghe: la lavorazione ripresa da un creator è un contenuto molto visto.' },
    { t: 'Turismo fuori stagione', x: 'hotel e ristoranti usano i creator per raccontare la città nei mesi meno affollati.' },
  ],
  catania: [
    { t: 'Cibo di strada e pasticceria', x: 'arancini, granite e cannoli: la prova in camera nei locali storici o nuovi porta clienti e turisti.' },
    { t: 'Etna ed escursioni', x: 'tour sul vulcano, cantine e agriturismi si raccontano con reel spettacolari, adatti anche alle inserzioni.' },
    { t: 'Vita notturna', x: 'locali e serate del centro funzionano con storie in diretta e codici per l’ingresso.' },
  ],
  padova: [
    { t: 'Studenti e locali', x: 'una delle università più grandi d’Italia: app, servizi e locali per studenti hanno qui un pubblico giovane e attivo.' },
    { t: 'Spritz e centro storico', x: 'le piazze e i locali del centro sono lo sfondo ideale per aperture e serate.' },
    { t: 'Imprese del territorio', x: 'aziende venete che vogliono un volto locale trovano creator padovani anche per contenuti UGC.' },
  ],
  perugia: [
    { t: 'Umbria Jazz ed Eurochocolate', x: 'due eventi che riempiono la città: marchi di musica, food e hospitality possono farsi raccontare in diretta.' },
    { t: 'Studenti, anche stranieri', x: 'con l’Università per Stranieri il pubblico è giovane e internazionale: buono per app, servizi e locali.' },
    { t: 'Turismo nei borghi', x: 'agriturismi, cantine e cammini umbri si raccontano bene con weekend in più contenuti.' },
  ],
  genova: [
    { t: 'Pesto, focaccia e locali storici', x: 'la cucina genovese è un contenuto molto cercato: ristoranti e prodotti tipici con prova e ricetta.' },
    { t: 'Porto, Acquario e crociere', x: 'attrazioni e strutture per turisti raccontate da creator della città, con consigli pratici.' },
    { t: 'Riviera vicina', x: 'Camogli, Portofino e Nervi: campagne di hospitality che uniscono città e mare.' },
  ],
  lecce: [
    { t: 'Matrimoni nel Salento', x: 'masserie, atelier e fornitori per il wedding trovano creator che raccontano preparativi e location.' },
    { t: 'Estate e lidi', x: 'locali, lidi e B&B si promuovono con un piano di contenuti da maggio a settembre.' },
    { t: 'Barocco e centro storico', x: 'tour, botteghe di cartapesta e ristoranti si raccontano con reel nel centro.' },
  ],
  vicenza: [
    { t: 'Gioielli e oreficeria', x: 'nei giorni della fiera del gioiello brand e laboratori possono farsi raccontare da creator di moda.' },
    { t: 'Moda e abbigliamento', x: 'aziende del territorio usano creator vicentini per collezioni e contenuti UGC.' },
    { t: 'Ville e turismo', x: 'ville palladiane, colli e cantine per weekend raccontati in più contenuti.' },
  ],
  monza: [
    { t: 'Gran Premio e motori', x: 'nel weekend della Formula 1 l’autodromo attira attenzione nazionale: marchi automotive e locali della zona possono sfruttarlo.' },
    { t: 'Arredamento in Brianza', x: 'showroom e produttori di mobili trovano creator di casa e design a pochi chilometri.' },
    { t: 'Parco e sport', x: 'running e attività all’aperto nel parco: palestre e sportswear con creator monzesi.' },
  ],
  varese: [
    { t: 'Outdoor e laghi', x: 'ciclismo, trekking e sport sui laghi: attrezzatura e turismo di prossimità con creator della zona.' },
    { t: 'Pubblico vicino a Milano e Svizzera', x: 'attività locali raggiungono famiglie e pendolari con micro influencer che vivono in provincia.' },
    { t: 'Ristoranti e weekend', x: 'agriturismi e ristoranti sui laghi si promuovono con contenuti nel fine settimana.' },
  ],
  verona: [
    { t: 'Arena e stagione lirica', x: 'spettacoli ed eventi estivi raccontati da creator che vivono la città.' },
    { t: 'Vino e Vinitaly', x: 'cantine della Valpolicella e del Soave possono farsi conoscere nei giorni della fiera e durante la vendemmia.' },
    { t: 'Lago di Garda', x: 'hotel e attività sul lago con creator veronesi, anche per il pubblico tedesco e del nord Europa.' },
  ],
  como: [
    { t: 'Hotel e ville sul lago', x: 'soggiorni raccontati da creator del posto, con foto che la struttura può riusare.' },
    { t: 'Matrimoni', x: 'location e fornitori per matrimoni, molti dall’estero, si promuovono con contenuti di preparativi e allestimenti.' },
    { t: 'Seta e moda', x: 'aziende tessili e negozi raccontano la lavorazione con creator di moda.' },
  ],
  salerno: [
    { t: 'Luci d’Artista', x: 'nei mesi delle luminarie la città attira visitatori: ristoranti e negozi possono farsi raccontare durante le serate.' },
    { t: 'Costiera e Cilento', x: 'hotel, barche ed escursioni con creator che conoscono la costa.' },
    { t: 'Prodotti tipici', x: 'mozzarella di bufala, limoni e conserve con ricette e visite in azienda.' },
  ],
  pescara: [
    { t: 'Movida e locali', x: 'serate e aperture del centro e del lungomare con storie in diretta.' },
    { t: 'Estate sulla costa', x: 'lidi e strutture balneari con un calendario di contenuti per la stagione.' },
    { t: 'Prodotti abruzzesi', x: 'arrosticini, vino e olio con food creator della città.' },
  ],
  torino: [
    { t: 'Cioccolato e caffè', x: 'pasticcerie, caffè storici e marchi di cioccolato con degustazioni raccontate in video.' },
    { t: 'Salone del Libro', x: 'editori e autori possono coinvolgere book influencer nei giorni del Salone.' },
    { t: 'Motori', x: 'Torino ha una storia legata all’auto: marchi automotive e concessionari con creator della città.' },
  ],
  treviso: [
    { t: 'Prosecco e colline', x: 'cantine e agriturismi delle colline patrimonio UNESCO con weekend raccontati.' },
    { t: 'Moda e sportswear', x: 'aziende di abbigliamento e calzature sportive del territorio con creator per UGC e lanci.' },
    { t: 'Ristoranti', x: 'tiramisù, radicchio e cucina veneta: food creator per locali del centro.' },
  ],
  brescia: [
    { t: 'Franciacorta', x: 'cantine e degustazioni con creator di food e lifestyle, anche per eventi in vigna.' },
    { t: 'Lago di Garda', x: 'hotel e attività della sponda bresciana con creator che vivono il lago.' },
    { t: 'Imprese e commercio', x: 'aziende e negozi della città con micro creator locali e contenuti UGC.' },
  ],
  bergamo: [
    { t: 'Città Alta e ristoranti', x: 'casoncelli, polenta e locali con vista: food creator per ristoranti e turisti.' },
    { t: 'Valli e montagna', x: 'sci, trekking e rifugi delle valli bergamasche con creator outdoor.' },
    { t: 'Viaggiatori in transito', x: 'con l’aeroporto di Orio al Serio, hotel e servizi possono parlare a chi arriva in città.' },
  ],
  palermo: [
    { t: 'Cibo di strada e mercati', x: 'Ballarò, Vucciria, pane e panelle: i contenuti sui mercati storici sono tra i più visti.' },
    { t: 'Itinerario arabo-normanno', x: 'tour, guide e strutture ricettive con reel nei monumenti patrimonio UNESCO.' },
    { t: 'Mare vicino', x: 'Mondello e la costa per lidi, ristoranti e attività estive.' },
  ],
  'emilia-romagna': [
    { t: 'Food Valley', x: 'Parmigiano, prosciutto, aceto balsamico: aziende alimentari e ristoranti con food creator emiliani.' },
    { t: 'Motor Valley', x: 'case automobilistiche, musei e circuiti per campagne automotive.' },
    { t: 'Riviera', x: 'hotel e locali da Rimini a Cesenatico con creator in estate.' },
  ],
  'friuli-venezia-giulia': [
    { t: 'Vino e prosciutto', x: 'Collio, Friuli Colli Orientali e San Daniele con degustazioni raccontate.' },
    { t: 'Trieste e il caffè', x: 'torrefazioni e caffè storici con creator della città.' },
    { t: 'Montagna', x: 'piste e rifugi delle Alpi Giulie e Carniche per turismo e sport.' },
  ],
  abruzzo: [
    { t: 'Costa dei Trabocchi', x: 'ristoranti sui trabocchi e pista ciclabile: contenuti di turismo lento molto condivisi.' },
    { t: 'Parchi nazionali', x: 'escursioni, rifugi e attività outdoor tra Gran Sasso, Majella e Parco d’Abruzzo.' },
    { t: 'Prodotti tipici', x: 'arrosticini, confetti di Sulmona e vino con food creator.' },
  ],
  marche: [
    { t: 'Scarpe e mobili', x: 'aziende dei distretti calzaturiero e del mobile con creator per collezioni e contenuti UGC.' },
    { t: 'Riviera del Conero', x: 'spiagge e strutture con un piano di contenuti estivo.' },
    { t: 'Borghi e colline', x: 'agriturismi e cantine per weekend raccontati in più uscite.' },
  ],
  puglia: [
    { t: 'Matrimoni in masseria', x: 'location e fornitori con creator che raccontano allestimenti e preparativi.' },
    { t: 'Estate', x: 'lidi, locali e strutture da Gargano a Salento con calendario di contenuti.' },
    { t: 'Prodotti del territorio', x: 'olio, burrata, taralli e vino con ricette e visite in azienda.' },
  ],
  sicilia: [
    { t: 'Cibo di strada', x: 'arancini, cannoli e granite: i contenuti food siciliani girano in tutta Italia.' },
    { t: 'Isole e mare', x: 'Eolie, Egadi e coste per hospitality e barche.' },
    { t: 'Barocco e cultura', x: 'Val di Noto, Valle dei Templi e Palermo per tour e strutture.' },
  ],
  veneto: [
    { t: 'Venezia e laghi', x: 'hospitality tra Venezia, Garda e Dolomiti con creator di viaggio veneti.' },
    { t: 'Vino', x: 'Prosecco, Valpolicella e Soave con degustazioni e vendemmie raccontate.' },
    { t: 'Moda e occhiali', x: 'distretti di moda, sportswear e occhialeria con creator per lanci e UGC.' },
  ],
  lombardia: [
    { t: 'Milano e la moda', x: 'collezioni, showroom ed eventi con creator milanesi.' },
    { t: 'Laghi', x: 'Como, Garda, Iseo e Maggiore per hotel, ristoranti e matrimoni.' },
    { t: 'Province', x: 'Bergamo, Brescia, Monza e Varese hanno creator locali per negozi e attività di zona.' },
  ],
};
