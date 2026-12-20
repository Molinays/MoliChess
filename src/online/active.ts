// Partita online in corso, salvata ogni 2 secondi: se chiudi l'app (o cambi pagina) hai
// REJOIN_MS per tornare. Chi rientra riusa la stessa identità di rete, così l'avversario
// lo riconosce e la partita riprende da dove era.
import type { Seeker } from './matchmaker';
import type { Via } from './net';

export const REJOIN_MS = 30_000;
const KEY = 'molichess-online-active';

export interface ActiveGame {
  id: string;
  myColor: 'w' | 'b';
  tc: string;
  ucis: string[];
  clocks: { w: number; b: number };
  savedAt: number;
  sk: string; // chiave effimera della partita (esadecimale)
  role: 'offerer' | 'answerer';
  peer: Seeker;
  via: Via[];
  opp: { name: string; elo: number; avatar?: string; country?: string };
  relays: string[];
  net: boolean;
  lan: boolean;
  assisted?: boolean;
}

export function saveActive(a: ActiveGame) {
  try {
    localStorage.setItem(KEY, JSON.stringify(a));
  } catch {
    /* spazio finito: niente rientro, la partita continua */
  }
}

export function clearActive(id?: string) {
  const a = loadActive(true);
  if (!a || !id || a.id === id || a.id + '-r' === id || id.startsWith(a.id)) localStorage.removeItem(KEY);
}

/** La partita da riprendere, se è ancora in tempo (altrimenti la cancella). */
export function loadActive(any = false): ActiveGame | null {
  try {
    const a = JSON.parse(localStorage.getItem(KEY) ?? 'null') as ActiveGame | null;
    if (!a || typeof a.id !== 'string' || !Array.isArray(a.ucis)) return null;
    if (!any && Date.now() - a.savedAt > REJOIN_MS) {
      localStorage.removeItem(KEY);
      return null;
    }
    return a;
  } catch {
    return null;
  }
}

export const toHex = (b: Uint8Array) => Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
export const fromHex = (h: string) => new Uint8Array((h.match(/../g) ?? []).map((x) => parseInt(x, 16)));
