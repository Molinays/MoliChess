import { Chess } from 'chess.js';
import { OPENINGS } from '../data/openings';
import type { Opening } from '../data/types';

// Teoria riconosciuta dalla posizione e non dall'ordine delle mosse: 1.Cf3 Cf6 2.c4 arriva alle stesse
// posizioni di 1.c4 Cf6 2.Cf3. Si costruisce alla prima revisione.
let positions: Map<string, Opening | null> | null = null;
const key = (fen: string) => fen.split(' ').slice(0, 3).join(' ');

function build() {
  const map = new Map<string, Opening | null>();
  for (const o of OPENINGS) {
    const c = new Chess();
    try {
      for (const m of o.moves.split(' ').filter(Boolean)) {
        c.move(m);
        const k = key(c.fen());
        if (!map.has(k)) map.set(k, null);
      }
    } catch {
      continue;
    }
    const k = key(c.fen());
    if (!map.get(k)) map.set(k, o);
  }
  return map;
}

/** undefined = fuori teoria, null = teoria senza un nome suo, altrimenti l'apertura. */
export function bookPosition(fen: string): Opening | null | undefined {
  return (positions ??= build()).get(key(fen));
}
