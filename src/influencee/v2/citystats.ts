/**
 * Numeri delle pagine città letti dall'app Influencee (strumento MCP cerca_creator, filtro città).
 * Si aggiornano a mano a ogni rilascio finché l'app non manda i totali a WordPress.
 * Follower = dichiarati dai creator (85 su 100 non ancora letti dai social): niente engagement né categorie,
 * che nell'app per città sono quasi vuoti. Fascia: nano < 10 mila, micro 10–50 mila, mid 50–250 mila, macro 250 mila–1 milione.
 */
export interface CityStats {
  n: number; // creator con quella città nell'app (totale esatto)
  nano: number;
  micro: number;
  mid: number;
  macro: number;
  senza: number; // senza numero di follower
  mediana: number; // follower dichiarati, mediana dei profili con il numero
  max: number; // profilo più seguito
  data: string; // data della lettura (AAAA-MM-GG)
}

export const CITY_STATS: Record<string, CityStats> = {
  milano: { n: 208, nano: 51, micro: 53, mid: 38, macro: 5, senza: 61, mediana: 13452, max: 465730, data: '2027-01-01' },
};

const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
export const dataIt = (iso: string) => { const [y, m, d] = iso.split('-').map(Number); return `${d === 1 ? '1°' : d} ${MESI[m - 1]} ${y}`; };
export const migliaia = (v: number) => (v >= 1000 ? `${Math.round(v / 1000)} mila` : String(v));
