// Conto del materiale "a bocce ferme": cosa resta sulla scacchiera dopo la miglior sequenza di catture.
// Serve a distinguere un vero sacrificio da un cambio, da un pezzo inchiodato che non si può prendere
// o da uno che si riprende subito. Scacchiera propria e leggera: chess.js qui sarebbe troppo lento.

import type { Chess, Move } from 'chess.js';

const VAL = [0, 1, 3, 3, 5, 9, 0]; // vuoto, pedone, cavallo, alfiere, torre, donna, re
const CODE: Record<string, number> = { p: 1, n: 2, b: 3, r: 4, q: 5, k: 6 };
const KNIGHT = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];
const DIAG = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
const ORTHO = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const ROYAL = [...DIAG, ...ORTHO];

/** Positivo = Bianco, negativo = Nero. Indice = traversa * 8 + colonna, a1 = 0. */
type Grid = Int8Array;
type Side = 1 | -1;
const sq = (s: string) => (s.charCodeAt(1) - 49) * 8 + s.charCodeAt(0) - 97;

function gridOf(fen: string): Grid {
  const g = new Int8Array(64);
  fen.split(' ')[0].split('/').forEach((row, i) => {
    let f = 0;
    for (const ch of row) {
      if (ch >= '1' && ch <= '8') f += +ch;
      else {
        const low = ch.toLowerCase();
        g[(7 - i) * 8 + f++] = CODE[low] * (ch === low ? -1 : 1);
      }
    }
  });
  return g;
}

function attacked(g: Grid, at: number, by: Side): boolean {
  const r = at >> 3, f = at & 7;
  const get = (rr: number, ff: number) => (rr < 0 || rr > 7 || ff < 0 || ff > 7 ? 0 : g[rr * 8 + ff]);
  if (get(r - by, f - 1) === by || get(r - by, f + 1) === by) return true;
  for (const [a, b] of KNIGHT) if (get(r + a, f + b) === 2 * by) return true;
  for (const [a, b] of ROYAL) if (get(r + a, f + b) === 6 * by) return true;
  for (const [dirs, piece] of [[DIAG, 3], [ORTHO, 4]] as const) for (const [a, b] of dirs) {
    for (let rr = r + a, ff = f + b; rr >= 0 && rr < 8 && ff >= 0 && ff < 8; rr += a, ff += b) {
      const p = g[rr * 8 + ff];
      if (!p) continue;
      if (p === piece * by || p === 5 * by) return true;
      break;
    }
  }
  return false;
}

/** Catture (e promozioni) legali: chi è inchiodato non può prendere, il re non prende pezzi difesi. */
function captures(g: Grid, side: Side): [number, number][] {
  const out: [number, number][] = [];
  const king = g.indexOf(6 * side);
  const add = (from: number, to: number) => {
    const p = g[from], t = g[to];
    g[to] = p; g[from] = 0;
    if (king < 0 || !attacked(g, p === 6 * side ? to : king, -side as Side)) out.push([from, to]);
    g[from] = p; g[to] = t;
  };
  for (let i = 0; i < 64; i++) {
    const p = g[i] * side;
    if (p <= 0) continue;
    const r = i >> 3, f = i & 7;
    if (p === 1) {
      for (const df of [-1, 1]) {
        const to = (r + side) * 8 + f + df;
        if (f + df >= 0 && f + df < 8 && to >= 0 && to < 64 && g[to] * side < 0) add(i, to);
      }
      if (r === (side === 1 ? 6 : 1) && !g[(r + side) * 8 + f]) add(i, (r + side) * 8 + f);
      continue;
    }
    const slide = p >= 3 && p <= 5;
    for (const [a, b] of p === 2 ? KNIGHT : p === 3 ? DIAG : p === 4 ? ORTHO : ROYAL) {
      for (let rr = r + a, ff = f + b; rr >= 0 && rr < 8 && ff >= 0 && ff < 8; rr += a, ff += b) {
        const t = g[rr * 8 + ff] * side;
        if (t < 0) add(i, rr * 8 + ff);
        if (t || !slide) break;
      }
    }
  }
  // prima le prede più grosse prese dai pezzi più piccoli
  return out.sort((x, y) => VAL[Math.abs(g[y[1]])] * 10 - VAL[Math.abs(g[y[0]])] - (VAL[Math.abs(g[x[1]])] * 10 - VAL[Math.abs(g[x[0]])]));
}

/** Saldo per chi muove: totale, e solo pezzi (senza pedoni). */
interface Balance { total: number; pieces: number }

function balance(g: Grid, side: Side): Balance {
  let total = 0, pieces = 0;
  for (const p of g) if (p) {
    const v = VAL[Math.abs(p)] * Math.sign(p) * side;
    total += v;
    if (Math.abs(p) > 1) pieces += v;
  }
  return { total, pieces };
}

function settle(g: Grid, side: Side, alpha: number, beta: number, depth: number, budget: { n: number }): Balance {
  let best = balance(g, side);
  if (depth === 0 || budget.n-- <= 0 || best.total >= beta) return best;
  alpha = Math.max(alpha, best.total);
  for (const [from, to] of captures(g, side)) {
    const p = g[from], t = g[to];
    g[to] = Math.abs(p) === 1 && (to < 8 || to > 55) ? 5 * side : p;
    g[from] = 0;
    const r = settle(g, -side as Side, -beta, -alpha, depth - 1, budget);
    g[from] = p; g[to] = t;
    if (-r.total > best.total) best = { total: -r.total, pieces: -r.pieces };
    if (best.total >= beta) break;
    alpha = Math.max(alpha, best.total);
  }
  return best;
}

/** Materiale di chi ha appena mosso, dopo le migliori catture dell'avversario. */
function afterMove(fenAfter: string, mover: Side): Balance {
  const r = settle(gridOf(fenAfter), -mover as Side, -99, 99, 8, { n: 4000 });
  return { total: -r.total, pieces: -r.pieces };
}

export interface MaterialVerdict {
  /** la mossa offre davvero un pezzo (almeno una qualità) e non era obbligata a perderlo */
  sacrifice: boolean;
  /** materiale guadagnato sul posto, contando le riprese */
  gain: number;
}

/**
 * L'offerta deve nascere con questa mossa: il pezzo mosso va in presa, o ne scopre un altro.
 * Lasciare in presa quello che lo era già non è un nuovo sacrificio.
 */
function offersPiece(move: Move): boolean {
  if (captureGain(move.after, move.to) >= 2) return true;
  const f = move.before.split(' ');
  const passed = [f[0], f[1] === 'w' ? 'b' : 'w', f[2], '-', f[4], f[5]].join(' '); // come se avessimo passato il turno
  const g = gridOf(move.after);
  const side = move.color === 'w' ? 1 : -1;
  for (let i = 0; i < 64; i++) {
    const p = g[i] * side;
    if (p < 2 || p > 5) continue;
    const name = 'abcdefgh'[i & 7] + ((i >> 3) + 1);
    if (name !== move.to && captureGain(move.after, name) >= 3 && captureGain(passed, name) < 1) return true;
  }
  return false;
}

export function judgeMaterial(before: Chess, move: Move): MaterialVerdict {
  const side: Side = move.color === 'w' ? 1 : -1;
  const start = balance(gridOf(move.before), side);
  const played = afterMove(move.after, side);
  const gain = played.total - start.total;
  // si resta sotto di almeno una qualità in pezzi, e i pedoni presi in cambio non la ripagano
  if (played.pieces - start.pieces > -2 || gain > -1) return { sacrifice: false, gain };
  if (!offersPiece(move)) return { sacrifice: false, gain };
  // se qualunque mossa perdeva materiale non è una scelta: serve un'alternativa che lo salvava
  const safe = before.moves({ verbose: true }).some((m) => {
    if (m.san === move.san) return false;
    const alt = afterMove(m.after, side);
    return alt.total >= played.total + 1 && alt.pieces >= played.pieces + 2;
  });
  return { sacrifice: safe, gain };
}

/** Quanto vale, per chi tocca, la cattura migliore sulla casa: > 0 se il pezzo è davvero in presa. */
export function captureGain(fen: string, square: string): number {
  const side: Side = fen.split(' ')[1] === 'w' ? 1 : -1;
  const g = gridOf(fen);
  const start = balance(g, side).total;
  let best = 0;
  for (const [from, to] of captures(g, side)) {
    if (to !== sq(square)) continue;
    const p = g[from], t = g[to];
    g[to] = p; g[from] = 0;
    best = Math.max(best, -settle(g, -side as Side, -99, 99, 8, { n: 2000 }).total - start);
    g[from] = p; g[to] = t;
  }
  return best;
}
