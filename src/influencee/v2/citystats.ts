/**
 * Numeri delle pagine città letti dall'app Influencee (strumento MCP cerca_creator, filtro città).
 * Si aggiornano a mano a ogni rilascio finché l'app non manda i totali a WordPress.
 * Follower = dichiarati dai creator (85 su 100 non ancora letti dai social): niente engagement né categorie,
 * che nell'app per città sono quasi vuoti. Fascia: nano < 10 mila, micro 10–50 mila, mid 50–250 mila, macro oltre 250 mila (mega compresi).
 * Si mostrano solo le città con almeno 20 creator (sotto, la hero resta quella generica).
 */
export interface CityStats {
  n: number; // creator con quella città nell'app (totale esatto)
  nano: number;
  micro: number;
  mid: number;
  macro: number;
  senza: number; // sotto i 1.000 follower o senza numero
  mediana: number; // follower dichiarati, mediana dei profili con il numero
  max: number; // profilo più seguito
  data: string; // data della lettura (AAAA-MM-GG)
}

export const CITY_STATS: Record<string, CityStats> = {
  milano: { n: 208, nano: 51, micro: 53, mid: 38, macro: 5, senza: 61, mediana: 13452, max: 465730, data: '2027-01-01' },
  napoli: { n: 86, nano: 25, micro: 20, mid: 6, macro: 4, senza: 31, mediana: 8286, max: 490577, data: '2027-01-01' },
  roma: { n: 169, nano: 42, micro: 45, mid: 19, macro: 4, senza: 59, mediana: 10165, max: 595990, data: '2027-01-01' },
  torino: { n: 68, nano: 23, micro: 16, mid: 4, macro: 2, senza: 23, mediana: 4267, max: 1430185, data: '2027-01-01' },
  palermo: { n: 25, nano: 9, micro: 5, mid: 4, macro: 0, senza: 7, mediana: 8066, max: 115851, data: '2027-01-01' },
  bologna: { n: 35, nano: 9, micro: 9, mid: 3, macro: 1, senza: 13, mediana: 9290, max: 562601, data: '2027-01-01' },
  bergamo: { n: 20, nano: 5, micro: 6, mid: 4, macro: 0, senza: 5, mediana: 11582, max: 211000, data: '2027-01-01' },
  padova: { n: 21, nano: 8, micro: 7, mid: 2, macro: 0, senza: 4, mediana: 7472, max: 225260, data: '2027-01-01' },
  firenze: { n: 33, nano: 7, micro: 6, mid: 5, macro: 0, senza: 15, mediana: 11544, max: 224463, data: '2027-01-01' },
  verona: { n: 32, nano: 5, micro: 7, mid: 4, macro: 1, senza: 15, mediana: 10443, max: 738133, data: '2027-01-01' },
  genova: { n: 27, nano: 8, micro: 5, mid: 3, macro: 1, senza: 10, mediana: 7398, max: 1000000, data: '2027-01-01' },
  catania: { n: 42, nano: 14, micro: 12, mid: 2, macro: 0, senza: 14, mediana: 6199, max: 54957, data: '2027-01-01' },
  bari: { n: 33, nano: 12, micro: 7, mid: 4, macro: 0, senza: 10, mediana: 7369, max: 94559, data: '2027-01-01' },
  brescia: { n: 24, nano: 8, micro: 5, mid: 1, macro: 0, senza: 10, mediana: 3927, max: 155516, data: '2027-01-01' },
  salerno: { n: 23, nano: 6, micro: 5, mid: 3, macro: 1, senza: 8, mediana: 9796, max: 477098, data: '2027-01-01' },
};

/**
 * Stessi numeri per regione (filtro regione ISTAT dell'app).
 * Puglia: un profilo dichiara 19,7 milioni di follower senza verifica, contato tra i creator ma escluso da fasce, mediana e massimo.
 */
export const REGION_STATS: Record<string, CityStats> = {
  veneto: { n: 147, nano: 34, micro: 43, mid: 12, macro: 3, senza: 55, mediana: 10357, max: 1909266, data: '2027-01-01' },
  sicilia: { n: 170, nano: 48, micro: 43, mid: 7, macro: 2, senza: 70, mediana: 6346, max: 1002050, data: '2027-01-01' },
  puglia: { n: 149, nano: 44, micro: 37, mid: 7, macro: 1, senza: 60, mediana: 5542, max: 339991, data: '2027-01-01' },
  sardegna: { n: 66, nano: 26, micro: 15, mid: 3, macro: 1, senza: 21, mediana: 7187, max: 1061652, data: '2027-01-01' },
  piemonte: { n: 153, nano: 50, micro: 30, mid: 16, macro: 2, senza: 55, mediana: 4689, max: 1430185, data: '2027-01-01' },
  lombardia: { n: 478, nano: 143, micro: 108, mid: 65, macro: 7, senza: 155, mediana: 7618, max: 523047, data: '2027-01-01' },
  'trentino-alto-adige': { n: 21, nano: 4, micro: 6, mid: 2, macro: 0, senza: 9, mediana: 14500, max: 107335, data: '2027-01-01' },
  'friuli-venezia-giulia': { n: 27, nano: 14, micro: 3, mid: 1, macro: 1, senza: 8, mediana: 2150, max: 412000, data: '2027-01-01' },
  liguria: { n: 56, nano: 17, micro: 9, mid: 5, macro: 2, senza: 23, mediana: 3520, max: 1000000, data: '2027-01-01' },
  'emilia-romagna': { n: 156, nano: 56, micro: 29, mid: 15, macro: 2, senza: 54, mediana: 6190, max: 1056983, data: '2027-01-01' },
  toscana: { n: 143, nano: 48, micro: 31, mid: 15, macro: 3, senza: 46, mediana: 8031, max: 2498995, data: '2027-01-01' },
  umbria: { n: 37, nano: 11, micro: 3, mid: 5, macro: 2, senza: 16, mediana: 4818, max: 492696, data: '2027-01-01' },
  marche: { n: 39, nano: 11, micro: 11, mid: 1, macro: 0, senza: 16, mediana: 5321, max: 134151, data: '2027-01-01' },
  lazio: { n: 246, nano: 70, micro: 58, mid: 24, macro: 7, senza: 87, mediana: 6968, max: 3791008, data: '2027-01-01' },
  abruzzo: { n: 39, nano: 9, micro: 9, mid: 7, macro: 2, senza: 12, mediana: 15185, max: 528225, data: '2027-01-01' },
  campania: { n: 212, nano: 56, micro: 56, mid: 18, macro: 7, senza: 75, mediana: 9796, max: 490577, data: '2027-01-01' },
  calabria: { n: 75, nano: 27, micro: 15, mid: 6, macro: 0, senza: 27, mediana: 4365, max: 173397, data: '2027-01-01' },
};

const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
export const dataIt = (iso: string) => { const [y, m, d] = iso.split('-').map(Number); return `${d === 1 ? '1°' : d} ${MESI[m - 1]} ${y}`; };
export const migliaia = (v: number) =>
  v >= 1e6 ? `${(Math.round(v / 1e5) / 10).toLocaleString('it-IT')} ${Math.round(v / 1e5) === 10 ? 'milione' : 'milioni'}` : v >= 1000 ? `${Math.round(v / 1000)} mila` : String(v);

/** Creator per provincia (sigla dell'app), per la tabella «quanti influencer ci sono» delle pagine regione ad articolo. */
export interface ProvStats { name: string; city?: string; n: number; nm: number; big: number } // nm = nano + micro, big = mid + macro
export const REGION_PROV: Record<string, ProvStats[]> = {
  veneto: [
    { name: 'Verona', city: 'verona', n: 38, nm: 17, big: 5 },
    { name: 'Padova', city: 'padova', n: 29, nm: 20, big: 2 },
    { name: 'Venezia', city: 'venezia', n: 28, nm: 13, big: 3 },
    { name: 'Vicenza', city: 'vicenza', n: 22, nm: 9, big: 2 },
    { name: 'Treviso', city: 'treviso', n: 21, nm: 15, big: 2 },
    { name: 'Rovigo', city: 'rovigo', n: 7, nm: 3, big: 1 },
    { name: 'Belluno', city: 'belluno', n: 2, nm: 0, big: 0 },
  ],
  sicilia: [
    { name: 'Catania', city: 'catania', n: 52, nm: 31, big: 3 },
    { name: 'Palermo', city: 'palermo', n: 38, nm: 18, big: 6 },
    { name: 'Messina', city: 'messina', n: 15, nm: 7, big: 0 },
    { name: 'Agrigento', city: 'agrigento', n: 14, nm: 8, big: 0 },
    { name: 'Trapani', city: 'trapani', n: 13, nm: 4, big: 0 },
    { name: 'Siracusa', city: 'siracusa', n: 13, nm: 3, big: 0 },
    { name: 'Caltanissetta', n: 11, nm: 10, big: 0 },
    { name: 'Ragusa', city: 'ragusa', n: 7, nm: 4, big: 0 },
    { name: 'Enna', n: 7, nm: 6, big: 0 },
  ],
  puglia: [
    { name: 'Bari', city: 'bari', n: 51, nm: 28, big: 7 },
    { name: 'Lecce', city: 'lecce', n: 31, nm: 22, big: 0 },
    { name: 'Taranto', city: 'taranto', n: 23, nm: 11, big: 0 },
    { name: 'Foggia', city: 'foggia', n: 22, nm: 9, big: 0 },
    { name: 'Barletta-Andria-Trani', n: 11, nm: 7, big: 1 },
    { name: 'Brindisi', city: 'brindisi', n: 11, nm: 4, big: 0 },
  ],
  sardegna: [
    { name: 'Sassari', city: 'sassari', n: 24, nm: 17, big: 1 },
    { name: 'Cagliari', city: 'cagliari', n: 22, nm: 13, big: 2 },
    { name: 'Sud Sardegna', n: 12, nm: 4, big: 1 },
    { name: 'Nuoro', city: 'nuoro', n: 4, nm: 3, big: 0 },
    { name: 'Oristano', n: 4, nm: 4, big: 0 },
  ],  piemonte: [
    { name: 'Torino', n: 93, nm: 52, big: 9 },
    { name: 'Alessandria', n: 17, nm: 7, big: 2 },
    { name: 'Cuneo', n: 14, nm: 6, big: 4 },
    { name: 'Novara', n: 9, nm: 7, big: 2 },
    { name: 'Vercelli', n: 8, nm: 5, big: 1 },
    { name: 'Asti', n: 6, nm: 2, big: 0 },
    { name: 'Verbano-Cusio-Ossola', n: 4, nm: 1, big: 0 },
    { name: 'Biella', n: 2, nm: 0, big: 0 },
  ],
  lombardia: [
    { name: 'Milano', n: 252, nm: 125, big: 46 },
    { name: 'Brescia', n: 44, nm: 23, big: 4 },
    { name: 'Varese', n: 35, nm: 21, big: 3 },
    { name: 'Bergamo', n: 34, nm: 19, big: 5 },
    { name: 'Monza e Brianza', n: 26, nm: 15, big: 3 },
    { name: 'Como', n: 22, nm: 13, big: 4 },
    { name: 'Lecco', n: 16, nm: 10, big: 2 },
    { name: 'Pavia', n: 15, nm: 7, big: 2 },
    { name: 'Cremona', n: 14, nm: 10, big: 1 },
    { name: 'Mantova', n: 8, nm: 1, big: 1 },
    { name: 'Lodi', n: 7, nm: 3, big: 1 },
    { name: 'Sondrio', n: 5, nm: 4, big: 0 },
  ],
  'trentino-alto-adige': [
    { name: 'Trento', n: 15, nm: 6, big: 2 },
    { name: 'Bolzano', n: 6, nm: 4, big: 0 },
  ],
  'friuli-venezia-giulia': [
    { name: 'Udine', n: 12, nm: 7, big: 1 },
    { name: 'Pordenone', n: 8, nm: 6, big: 0 },
    { name: 'Trieste', n: 7, nm: 4, big: 1 },
  ],
  liguria: [
    { name: 'Genova', n: 29, nm: 14, big: 4 },
    { name: 'Savona', n: 10, nm: 4, big: 3 },
    { name: 'La Spezia', n: 10, nm: 4, big: 0 },
    { name: 'Imperia', n: 7, nm: 4, big: 0 },
  ],
  'emilia-romagna': [
    { name: 'Bologna', n: 42, nm: 22, big: 5 },
    { name: 'Modena', n: 26, nm: 14, big: 3 },
    { name: 'Parma', n: 17, nm: 11, big: 1 },
    { name: 'Reggio Emilia', n: 15, nm: 10, big: 2 },
    { name: 'Piacenza', n: 14, nm: 7, big: 0 },
    { name: 'Ferrara', n: 13, nm: 5, big: 3 },
    { name: 'Rimini', n: 13, nm: 8, big: 2 },
    { name: 'Forlì-Cesena', n: 8, nm: 4, big: 1 },
    { name: 'Ravenna', n: 8, nm: 4, big: 0 },
  ],
  toscana: [
    { name: 'Firenze', n: 41, nm: 19, big: 6 },
    { name: 'Pisa', n: 16, nm: 7, big: 3 },
    { name: 'Lucca', n: 15, nm: 9, big: 1 },
    { name: 'Arezzo', n: 14, nm: 9, big: 3 },
    { name: 'Livorno', n: 13, nm: 8, big: 1 },
    { name: 'Prato', n: 13, nm: 9, big: 0 },
    { name: 'Grosseto', n: 10, nm: 6, big: 1 },
    { name: 'Massa-Carrara', n: 9, nm: 5, big: 1 },
    { name: 'Siena', n: 7, nm: 5, big: 1 },
    { name: 'Pistoia', n: 5, nm: 2, big: 1 },
  ],
  umbria: [
    { name: 'Perugia', n: 28, nm: 9, big: 5 },
    { name: 'Terni', n: 9, nm: 5, big: 2 },
  ],
  marche: [
    { name: 'Ancona', n: 17, nm: 9, big: 1 },
    { name: 'Pesaro e Urbino', n: 11, nm: 5, big: 0 },
    { name: 'Macerata', n: 4, nm: 4, big: 0 },
    { name: 'Ascoli Piceno', n: 4, nm: 2, big: 0 },
    { name: 'Fermo', n: 3, nm: 2, big: 0 },
  ],
  lazio: [
    { name: 'Roma', n: 201, nm: 105, big: 25 },
    { name: 'Latina', n: 24, nm: 12, big: 3 },
    { name: 'Frosinone', n: 13, nm: 6, big: 2 },
    { name: 'Viterbo', n: 6, nm: 3, big: 1 },
    { name: 'Rieti', n: 2, nm: 2, big: 0 },
  ],
  abruzzo: [
    { name: 'Chieti', n: 13, nm: 6, big: 2 },
    { name: 'Pescara', n: 11, nm: 4, big: 4 },
    { name: 'Teramo', n: 9, nm: 4, big: 2 },
    { name: 'L’Aquila', n: 6, nm: 4, big: 1 },
  ],
  campania: [
    { name: 'Napoli', n: 121, nm: 60, big: 14 },
    { name: 'Salerno', n: 45, nm: 25, big: 4 },
    { name: 'Caserta', n: 19, nm: 8, big: 4 },
    { name: 'Avellino', n: 17, nm: 12, big: 1 },
    { name: 'Benevento', n: 10, nm: 7, big: 2 },
  ],
  calabria: [
    { name: 'Cosenza', n: 32, nm: 22, big: 0 },
    { name: 'Reggio Calabria', n: 21, nm: 12, big: 3 },
    { name: 'Catanzaro', n: 17, nm: 5, big: 1 },
    { name: 'Crotone', n: 4, nm: 3, big: 1 },
    { name: 'Vibo Valentia', n: 1, nm: 0, big: 1 },
  ],
};
/** «del Veneto», «della Sicilia»: serve ai titoli a domanda delle pagine ad articolo. */
export const REGION_DI: Record<string, string> = { veneto: 'del Veneto', sicilia: 'della Sicilia', puglia: 'della Puglia', sardegna: 'della Sardegna', toscana: 'della Toscana', liguria: 'della Liguria', lombardia: 'della Lombardia', lazio: 'del Lazio', campania: 'della Campania', piemonte: 'del Piemonte', 'emilia-romagna': 'dell’Emilia-Romagna', abruzzo: 'dell’Abruzzo', marche: 'delle Marche', 'friuli-venezia-giulia': 'del Friuli-Venezia Giulia', umbria: 'dell’Umbria', 'trentino-alto-adige': 'del Trentino-Alto Adige', calabria: 'della Calabria', 'valle-daosta': 'della Valle d’Aosta', basilicata: 'della Basilicata', molise: 'del Molise' };

/** Tutta Italia: creator con la residenza indicata, somma delle 20 regioni (app Influencee). */
export const ITALY_STATS: CityStats = { n: 2241, nano: 675, micro: 514, mid: 211, macro: 42, senza: 799, mediana: 6775, max: 3791008, data: '2027-01-01' };
/** Creator per regione, dal numero più alto: tabella della pagina «Influencer italiani». */
export const ITALY_REGIONS: { slug: string; n: number; nm: number; big: number }[] = [
  { slug: 'lombardia', n: 478, nm: 251, big: 72 },
  { slug: 'lazio', n: 246, nm: 128, big: 31 },
  { slug: 'campania', n: 212, nm: 112, big: 25 },
  { slug: 'sicilia', n: 170, nm: 91, big: 9 },
  { slug: 'emilia-romagna', n: 156, nm: 85, big: 17 },
  { slug: 'piemonte', n: 153, nm: 80, big: 18 },
  { slug: 'puglia', n: 149, nm: 81, big: 8 },
  { slug: 'veneto', n: 147, nm: 77, big: 15 },
  { slug: 'toscana', n: 143, nm: 79, big: 18 },
  { slug: 'calabria', n: 75, nm: 42, big: 6 },
  { slug: 'sardegna', n: 66, nm: 41, big: 4 },
  { slug: 'liguria', n: 56, nm: 26, big: 7 },
  { slug: 'marche', n: 39, nm: 22, big: 1 },
  { slug: 'abruzzo', n: 39, nm: 18, big: 9 },
  { slug: 'umbria', n: 37, nm: 14, big: 7 },
  { slug: 'friuli-venezia-giulia', n: 27, nm: 17, big: 2 },
  { slug: 'trentino-alto-adige', n: 21, nm: 10, big: 2 },
  { slug: 'molise', n: 12, nm: 5, big: 1 },
  { slug: 'basilicata', n: 11, nm: 7, big: 0 },
  { slug: 'valle-daosta', n: 4, nm: 3, big: 1 },
];
