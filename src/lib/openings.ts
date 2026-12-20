import { OPENINGS } from '../data/openings';
import type { Opening } from '../data/types';

// Trie delle aperture per riconoscere rapidamente "mosse di teoria" e nome dell'apertura.
interface Node {
  children: Map<string, Node>;
  openings: Opening[]; // aperture che finiscono esattamente qui
  count: number;       // quante aperture passano da qui
}
const root: Node = { children: new Map(), openings: [], count: 0 };

for (const o of OPENINGS) {
  let n = root;
  n.count++;
  for (const m of o.moves.split(' ').filter(Boolean)) {
    let c = n.children.get(m);
    if (!c) {
      c = { children: new Map(), openings: [], count: 0 };
      n.children.set(m, c);
    }
    c.count++;
    n = c;
  }
  n.openings.push(o);
}

/** true se la sequenza SAN è un prefisso di almeno un'apertura nota. */
export function isBook(sans: string[]): boolean {
  let n: Node | undefined = root;
  for (const m of sans) {
    n = n.children.get(stripSan(m));
    if (!n) return false;
  }
  return true;
}

/** Apertura più specifica che corrisponde all'inizio della partita. */
export function findOpening(sans: string[]): Opening | null {
  let n: Node | undefined = root;
  let best: Opening | null = null;
  for (const m of sans) {
    n = n.children.get(stripSan(m));
    if (!n) break;
    if (n.openings.length) best = n.openings[0];
  }
  return best;
}

/** Mosse di teoria successive possibili dopo la sequenza data, con quante linee le giocano. */
export function bookContinuations(sans: string[]): { san: string; count: number; names: string[] }[] {
  let n: Node | undefined = root;
  for (const m of sans) {
    n = n.children.get(stripSan(m));
    if (!n) return [];
  }
  return [...n.children.entries()]
    .map(([san, c]) => ({ san, count: c.count, names: collectNames(c).slice(0, 3) }))
    .sort((a, b) => b.count - a.count);
}

function collectNames(n: Node): string[] {
  const out = n.openings.map((o) => o.name);
  for (const c of n.children.values()) {
    if (out.length > 5) break;
    out.push(...collectNames(c));
  }
  return out;
}

function stripSan(s: string) {
  return s.replace(/[!?]+$/, '');
}

export { OPENINGS };
