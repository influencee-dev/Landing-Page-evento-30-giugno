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
};

const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
export const dataIt = (iso: string) => { const [y, m, d] = iso.split('-').map(Number); return `${d === 1 ? '1°' : d} ${MESI[m - 1]} ${y}`; };
export const migliaia = (v: number) =>
  v >= 1e6 ? `${(Math.round(v / 1e5) / 10).toLocaleString('it-IT')} milioni` : v >= 1000 ? `${Math.round(v / 1000)} mila` : String(v);
