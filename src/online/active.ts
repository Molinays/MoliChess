// Partita online in corso, salvata ogni 2 secondi: se chiudi l'app (o cambi pagina) hai
// REJOIN_MS per tornare. Chi rientra riusa la stessa identità di rete, così l'avversario
// lo riconosce e la partita riprende da dove era.
import type { Seeker } from './matchmaker';
import type { Via } from './net';

export const REJOIN_MS = 30_000;
const KEY = 'molichess-online-active';

export interface ActiveGame {
  /** siamo usciti mentre aspettavamo l'avversario, caduto per primo: se nessuno torna non è una sconfitta nostra */
  waiting?: boolean;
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
  opp: { name: string; elo: number; avatar?: string; thumb?: string; country?: string };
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

const num = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x);

/** La partita da riprendere, se è ancora in tempo. */
export function loadActive(any = false): ActiveGame | null {
  try {
    const a = JSON.parse(localStorage.getItem(KEY) ?? 'null') as ActiveGame | null;
    if (!a || typeof a.id !== 'string' || !Array.isArray(a.ucis) || !a.ucis.every((u) => typeof u === 'string')) return null;
    if (a.myColor !== 'w' && a.myColor !== 'b') return null;
    if (!/^\d+\+\d+$/.test(a.tc) || !num(a.savedAt) || !num(a.clocks?.w) || !num(a.clocks?.b)) return null;
    if (typeof a.opp?.name !== 'string' || !num(a.opp.elo) || typeof a.peer?.pk !== 'string' || !/^[0-9a-f]{64}$/.test(a.sk)) return null;
    if (!Array.isArray(a.via) || !Array.isArray(a.relays)) return null;
    return any || Date.now() - a.savedAt <= REJOIN_MS ? a : null;
  } catch {
    return null;
  }
}

/** Toglie e restituisce la partita salvata il cui tempo per rientrare è finito. */
export function takeExpired(): ActiveGame | null {
  const a = loadActive(true);
  if (!a || Date.now() - a.savedAt <= REJOIN_MS) return null;
  localStorage.removeItem(KEY);
  return a;
}

export const toHex = (b: Uint8Array) => Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
export const fromHex = (h: string) => new Uint8Array((h.match(/../g) ?? []).map((x) => parseInt(x, 16)));
