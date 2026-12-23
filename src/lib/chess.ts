import { Chess, type Move, type Square, type PieceSymbol, type Color } from 'chess.js';
import type { EngineLine } from '../engine/stockfish';

export const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

export const PIECE_VALUE: Record<PieceSymbol, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

export const PIECE_NAME_IT: Record<PieceSymbol, string> = {
  p: 'pedone', n: 'cavallo', b: 'alfiere', r: 'torre', q: 'donna', k: 're',
};
const IT_LETTER: Record<string, string> = { N: 'C', B: 'A', R: 'T', Q: 'D', K: 'R' };

/** Converte la SAN inglese in notazione italiana (C, A, T, D, R). */
export function sanIt(san: string, italian = true): string {
  if (!italian) return san;
  return san.replace(/[NBRQK]/g, (c) => IT_LETTER[c] ?? c);
}

export function parseUci(uci: string) {
  return { from: uci.slice(0, 2) as Square, to: uci.slice(2, 4) as Square, promotion: (uci[4] as PieceSymbol) || undefined };
}

export function moveToUci(m: { from: string; to: string; promotion?: string }) {
  return m.from + m.to + (m.promotion ?? '');
}

/** Gioca una mossa UCI su una copia, restituisce la mossa (o null se illegale). */
export function tryMove(chess: Chess, uci: string): Move | null {
  try {
    return chess.move(parseUci(uci));
  } catch {
    return null;
  }
}

export function uciToSan(fen: string, uci: string): string {
  const c = new Chess(fen);
  const m = tryMove(c, uci);
  return m ? m.san : uci;
}

export function pvToSan(fen: string, pv: string[], max = 12): string[] {
  const c = new Chess(fen);
  const out: string[] = [];
  for (const u of pv.slice(0, max)) {
    const m = tryMove(c, u);
    if (!m) break;
    out.push(m.san);
  }
  return out;
}

/** Formatta una sequenza SAN con i numeri di mossa partendo da un FEN. */
export function formatLine(fen: string, sans: string[], italian = true): string {
  const parts = fen.split(' ');
  let moveNo = +parts[5] || 1;
  let white = parts[1] === 'w';
  const out: string[] = [];
  sans.forEach((s, i) => {
    if (white) out.push(`${moveNo}.`);
    else if (i === 0) out.push(`${moveNo}...`);
    out.push(sanIt(s, italian));
    if (!white) moveNo++;
    white = !white;
  });
  return out.join(' ');
}

/** Valutazione dal punto di vista del Bianco, in centipawn (il matto diventa ±10000 meno la distanza). */
export function lineToWhiteCp(line: Pick<EngineLine, 'cp' | 'mate'>, sideToMove: Color): number {
  let v: number;
  if (line.mate !== undefined) {
    if (line.mate === 0) v = -10000;
    else v = line.mate > 0 ? 10000 - line.mate * 10 : -10000 - line.mate * 10;
  } else v = line.cp ?? 0;
  return sideToMove === 'w' ? v : -v;
}

/** Probabilità di vittoria (0..1) per il Bianco dato un valore in centipawn (formula lichess). */
export function winProb(cp: number): number {
  const c = Math.max(-1500, Math.min(1500, cp));
  return 1 / (1 + Math.exp(-0.00368208 * c));
}

export function formatEval(line: Pick<EngineLine, 'cp' | 'mate'> | undefined, sideToMove: Color): string {
  if (!line) return '0.0';
  if (line.mate !== undefined) {
    const m = sideToMove === 'w' ? line.mate : -line.mate;
    if (m === 0) return '#';
    return (m > 0 ? '+' : '-') + 'M' + Math.abs(m);
  }
  const cp = (line.cp ?? 0) * (sideToMove === 'w' ? 1 : -1);
  return (cp > 0 ? '+' : '') + (cp / 100).toFixed(2);
}

export function materialBalance(chess: Chess): number {
  let s = 0;
  for (const row of chess.board()) for (const p of row) if (p) s += (p.color === 'w' ? 1 : -1) * PIECE_VALUE[p.type];
  return s;
}

/** Pezzi catturati da ciascun lato + vantaggio materiale (per la barra sotto i giocatori). */
export function capturedPieces(fen: string, startFen?: string) {
  const countOf = (f: string) => {
    const c = { w: { p: 0, n: 0, b: 0, r: 0, q: 0, k: 0 }, b: { p: 0, n: 0, b: 0, r: 0, q: 0, k: 0 } };
    for (const ch of f.split(' ')[0]) {
      if (/[pnbrqk]/.test(ch)) c.b[ch as PieceSymbol]++;
      else if (/[PNBRQK]/.test(ch)) c.w[ch.toLowerCase() as PieceSymbol]++;
    }
    return c;
  };
  // i pezzi "presi" si contano rispetto alla posizione di partenza (anche se personalizzata)
  const start = startFen ? countOf(startFen) : { w: { p: 8, n: 2, b: 2, r: 2, q: 1, k: 1 }, b: { p: 8, n: 2, b: 2, r: 2, q: 1, k: 1 } };
  const count = countOf(fen);
  const order: PieceSymbol[] = ['q', 'r', 'b', 'n', 'p'];
  const takenBy = (c: Color) => {
    const opp = c === 'w' ? count.b : count.w;
    const full = c === 'w' ? start.b : start.w;
    const out: PieceSymbol[] = [];
    for (const t of order) for (let i = 0; i < Math.max(0, full[t] - opp[t]); i++) out.push(t);
    return out;
  };
  const mat = (side: typeof count.w) => order.reduce((a, t) => a + side[t] * PIECE_VALUE[t], 0);
  return { byWhite: takenBy('w'), byBlack: takenBy('b'), diff: mat(count.w) - mat(count.b) };
}

/** Il pezzo sulla casa è attaccabile con guadagno dall'avversario? (SEE molto semplificata) */
export function isHanging(chess: Chess, sq: Square): boolean {
  const p = chess.get(sq);
  if (!p || p.type === 'k') return false;
  const enemy: Color = p.color === 'w' ? 'b' : 'w';
  const attackers = chess.attackers(sq, enemy);
  if (!attackers.length) return false;
  const defenders = chess.attackers(sq, p.color);
  const minAtt = Math.min(...attackers.map((s) => PIECE_VALUE[chess.get(s)!.type] || 100));
  if (!defenders.length) return true;
  return minAtt < PIECE_VALUE[p.type];
}

export function sideToMove(fen: string): Color {
  return fen.split(' ')[1] === 'b' ? 'b' : 'w';
}

export function squareColor(sq: string): 'light' | 'dark' {
  const f = sq.charCodeAt(0) - 97;
  const r = +sq[1] - 1;
  return (f + r) % 2 === 1 ? 'light' : 'dark';
}

export const FILES = 'abcdefgh';

const FEN_ERRORS: [RegExp, string][] = [
  [/six space-delimited/, 'mancano dei campi (ne servono sei)'],
  [/move number|half move/, 'il numero delle mosse non è valido'],
  [/en-passant/, 'la casa di en passant non è valida'],
  [/castling/, "i diritti d'arrocco non sono validi"],
  [/side-to-move/, 'non è chiaro chi deve muovere'],
  [/missing white king/, 'manca il re bianco'],
  [/missing black king/, 'manca il re nero'],
  [/too many white kings/, "c'è più di un re bianco"],
  [/too many black kings/, "c'è più di un re nero"],
  [/pawns are on the edge/, "c'è un pedone sulla prima o sull'ultima traversa"],
  [/piece data/, 'la disposizione dei pezzi non è valida'],
];

/** Problema della posizione (in italiano) o null se si può usare, anche dal motore. */
export function validateFen(fen: string): string | null {
  let c: Chess;
  try {
    c = new Chess(fen);
  } catch (e) {
    const msg = (e as Error).message;
    return FEN_ERRORS.find(([re]) => re.test(msg))?.[1] ?? 'posizione non leggibile';
  }
  // casi che chess.js accetta ma su cui Stockfish si chiude
  const turn = c.turn();
  const other: Color = turn === 'w' ? 'b' : 'w';
  if (c.isAttacked(c.findPiece({ type: 'k', color: other })[0], turn)) {
    return `il re ${other === 'w' ? 'bianco' : 'nero'} è sotto scacco ma tocca ${turn === 'w' ? 'al Bianco' : 'al Nero'}`;
  }
  for (const color of ['w', 'b'] as const) {
    const n = (type: PieceSymbol) => c.findPiece({ type, color }).length;
    // ogni pezzo in più rispetto all'inizio può venire solo da un pedone promosso
    const promoted = Math.max(0, n('q') - 1) + Math.max(0, n('r') - 2) + Math.max(0, n('b') - 2) + Math.max(0, n('n') - 2);
    if (n('p') + promoted > 8) return `troppi pezzi ${color === 'w' ? 'bianchi' : 'neri'}`;
  }
  return null;
}

/** Nome da scrivere in un'intestazione PGN: virgolette, barre e a capo la renderebbero illeggibile. */
export function pgnName(name: string): string {
  return name.replace(/"/g, "'").replace(/\\/g, '/').replace(/[\u0000-\u001f]/g, ' ').trim() || '?';
}

/** Prima partita contenuta in un testo PGN (i file esportati ne contengono spesso molte). */
function firstGame(text: string): string {
  const lines = text.split('\n');
  let moves = false;
  for (let i = 0; i < lines.length; i++) {
    const tag = /^\s*\[\w+\s+"/.test(lines[i]);
    if (tag && moves) return lines.slice(0, i).join('\n');
    if (!tag && lines[i].trim()) moves = true;
  }
  return text;
}

export interface PgnGame {
  headers: Record<string, string>;
  startFen: string;
  sans: string[];
  pgn: string;
}

/** Legge un PGN. Lancia un errore con un messaggio in italiano se non è leggibile. */
export function readPgn(text: string): PgnGame {
  const pgn = firstGame(text.replace(/^\ufeff/, '').replace(/\r\n?/g, '\n').trim());
  const c = new Chess();
  try {
    c.loadPgn(pgn);
  } catch (e) {
    const bad = /Invalid move in PGN: (.+)/.exec((e as Error).message)?.[1];
    throw new Error(bad ? `la mossa "${bad}" non è valida` : 'il testo non è una partita');
  }
  const h = c.history({ verbose: true });
  const startFen = h[0]?.before ?? c.fen();
  const err = validateFen(startFen);
  if (err) throw new Error('posizione iniziale non valida, ' + err);
  return { headers: c.getHeaders(), startFen, sans: h.map((m) => m.san), pgn };
}
