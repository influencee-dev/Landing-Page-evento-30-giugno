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
  ],
};
/** «del Veneto», «della Sicilia»: serve ai titoli a domanda delle pagine ad articolo. */
export const REGION_DI: Record<string, string> = { veneto: 'del Veneto', sicilia: 'della Sicilia', puglia: 'della Puglia', sardegna: 'della Sardegna', toscana: 'della Toscana', liguria: 'della Liguria', lombardia: 'della Lombardia', lazio: 'del Lazio', campania: 'della Campania', piemonte: 'del Piemonte', 'emilia-romagna': 'dell’Emilia-Romagna' };
