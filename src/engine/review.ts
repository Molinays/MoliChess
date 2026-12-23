import { Chess, type Color, type Square } from 'chess.js';
import { Engine, type EngineLine } from './stockfish';
import {
  lineToWhiteCp, winProb, tryMove, pvToSan, isHanging, PIECE_VALUE, PIECE_NAME_IT, sanIt, formatLine,
} from '../lib/chess';
import { isBook, findOpening } from '../lib/openings';

export type MoveClass =
  | 'brilliant' | 'great' | 'best' | 'excellent' | 'good' | 'book' | 'forced'
  | 'inaccuracy' | 'mistake' | 'miss' | 'blunder';

export const CLASS_INFO: Record<MoveClass, { label: string; color: string; symbol: string; desc: string }> = {
  brilliant: { label: 'Brillante', color: '#1bc3b0', symbol: '!!', desc: 'Un sacrificio forte e difficile da vedere.' },
  great: { label: 'Grande mossa', color: '#5b8def', symbol: '!', desc: "L'unica mossa buona in una posizione critica." },
  best: { label: 'Migliore', color: '#7fbf3f', symbol: '★', desc: 'La scelta del motore.' },
  excellent: { label: 'Eccellente', color: '#93c35a', symbol: '👍', desc: 'Quasi come la migliore.' },
  good: { label: 'Buona', color: '#8aa877', symbol: '✓', desc: 'Una mossa solida, perde pochissimo.' },
  book: { label: 'Teoria', color: '#a88b6a', symbol: '📖', desc: "Mossa di teoria d'apertura." },
  forced: { label: 'Forzata', color: '#8c9aa8', symbol: '□', desc: "L'unica mossa legale." },
  inaccuracy: { label: 'Imprecisione', color: '#e8c33a', symbol: '?!', desc: 'Peggiora un po’ la posizione.' },
  mistake: { label: 'Errore', color: '#f08c3c', symbol: '?', desc: 'Peggiora molto la posizione.' },
  miss: { label: 'Occasione mancata', color: '#ef6b5b', symbol: '✕', desc: "L'avversario aveva sbagliato e non ne hai approfittato." },
  blunder: { label: 'Errore grave', color: '#e5342b', symbol: '??', desc: 'Perde la partita o molto materiale.' },
};

export const CLASS_ORDER: MoveClass[] = [
  'brilliant', 'great', 'best', 'excellent', 'good', 'book', 'inaccuracy', 'mistake', 'miss', 'blunder',
];

export interface MoveReview {
  ply: number;
  color: Color;
  san: string;
  uci: string;
  fenBefore: string;
  fenAfter: string;
  cls: MoveClass;
  evalBefore: number;          // cp per il Bianco, posizione prima della mossa
  evalAfter: number;           // cp per il Bianco, dopo la mossa
  mateAfter?: number;          // matto (dal punto di vista del Bianco) dopo la mossa
  bestUci: string;
  bestSan: string;
  bestLine: string[];          // SAN
  playedLine: string[];        // seguito previsto dopo la mossa giocata (SAN)
  accuracy: number;
  comment: string;
  phase: 'apertura' | 'mediogioco' | 'finale';
}

/** Numero di mossa come nella lista mosse (anche se la partita è cominciata col Nero al tratto). */
export const moveNumber = (m: { ply: number; color: Color }) => Math.ceil(m.ply / 2) + (m.color === 'w' && m.ply % 2 === 0 ? 1 : 0);

export interface ReviewData {
  depth: number;
  createdAt: number;
  moves: MoveReview[];
  evals: number[];             // cp per il Bianco per ogni posizione (0..n)
  accuracy: { w: number; b: number };
  counts: { w: Record<MoveClass, number>; b: Record<MoveClass, number> };
  estElo: { w: number; b: number };
  phases: { w: Record<string, number | null>; b: Record<string, number | null> };
  opening?: string;
  summary: string;
}

interface PosEval {
  lines: EngineLine[];
  best: string;
  whiteCp: number;
  mate?: number; // dal punto di vista del Bianco
  terminal?: 'mate' | 'draw';
}

const mover = (c: Color, whiteWp: number) => (c === 'w' ? whiteWp : 1 - whiteWp);

const DRAWN: PosEval = { lines: [], best: '', whiteCp: 0, terminal: 'draw' };

function evalPosition(fen: string): PosEval | null {
  const c = new Chess(fen);
  if (c.isCheckmate()) {
    const loser = c.turn();
    return { lines: [], best: '', whiteCp: loser === 'w' ? -10000 : 10000, terminal: 'mate', mate: 0 };
  }
  if (c.isDraw() || c.isStalemate()) return DRAWN;
  return null;
}

/** Analizza una partita mossa per mossa. */
export async function reviewGame(
  engine: Engine,
  startFen: string,
  sanMoves: string[],
  depth: number,
  onProgress?: (done: number, total: number) => void,
  shouldStop?: () => boolean,
  tag?: string,
): Promise<ReviewData> {
  // posizioni
  const chess = new Chess(startFen);
  const fens = [chess.fen()];
  const ucis: string[] = [];
  const sans: string[] = [];
  for (const s of sanMoves) {
    const m = chess.move(s);
    ucis.push(m.from + m.to + (m.promotion ?? ''));
    sans.push(m.san);
    fens.push(chess.fen());
  }

  const evals: PosEval[] = [];
  for (let i = 0; i < fens.length; i++) {
    if (shouldStop?.()) throw new Error('annullata');
    // la patta per ripetizione dipende dalla partita, non dalla sola posizione
    const term = i === fens.length - 1 && i > 0 && chess.isThreefoldRepetition() ? DRAWN : evalPosition(fens[i]);
    if (term) evals.push(term);
    else {
      const stm = fens[i].split(' ')[1] as Color;
      const r = await engine.analyze(fens[i], { depth, multipv: 2, tag });
      const top = r.lines[0] ?? { cp: 0, multipv: 1, depth: 0, pv: [r.bestmove] };
      evals.push({
        lines: r.lines,
        best: r.bestmove,
        whiteCp: lineToWhiteCp(top, stm),
        mate: top.mate !== undefined ? (stm === 'w' ? top.mate : -top.mate) : undefined,
      });
    }
    onProgress?.(i + 1, fens.length);
  }

  const isStdStart = startFen.split(' ')[0] === 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR';
  const moves: MoveReview[] = [];
  let bookOver = !isStdStart;

  for (let i = 0; i < sans.length; i++) {
    const before = evals[i];
    const after = evals[i + 1];
    const color = fens[i].split(' ')[1] as Color;
    const opp: Color = color === 'w' ? 'b' : 'w';
    const posBefore = new Chess(fens[i]);
    const legalCount = posBefore.moves().length;

    const wpBest = mover(color, winProb(before.whiteCp));
    let wpPlayed = mover(color, winProb(after.whiteCp));
    const played = ucis[i];
    const isBest = played === before.best;
    if (isBest) wpPlayed = Math.max(wpPlayed, wpBest);
    const loss = Math.max(0, wpBest - wpPlayed);

    let wpSecond: number | null = null;
    if (before.lines[1]) wpSecond = mover(color, winProb(lineToWhiteCp(before.lines[1], color)));

    const posAfter = new Chess(fens[i + 1]);
    const moveObj = new Chess(fens[i]).move(sans[i]);
    const phase = gamePhase(posAfter, i);

    // --- classificazione
    let cls: MoveClass;
    // le linee-trappola del libro (es. 2.g4?? nel matto dell'imbecille) restano errori, non "teoria"
    if (!bookOver && i < 36 && isBook(sans.slice(0, i + 1)) && loss < 0.08) cls = 'book';
    else {
      bookOver = true;
      if (legalCount === 1) cls = 'forced';
      else if (isBest || loss < 0.02) {
        const sac = detectSacrifice(posBefore, posAfter, moveObj.from as Square, moveObj.to as Square, moveObj.captured);
        const alreadyWinning = mover(color, winProb(before.whiteCp)) > 0.97 && wpSecond !== null && wpSecond > 0.95;
        if (sac && wpPlayed >= 0.5 && !alreadyWinning && loss < 0.02 && !(after.terminal === 'mate')) cls = 'brilliant';
        else if (isBest && wpSecond !== null && wpBest - wpSecond >= 0.18 && wpSecond < 0.85 && wpBest > 0.35) cls = 'great';
        else if (isBest || loss < 0.005) cls = 'best';
        else cls = 'excellent';
      } else if (loss < 0.05) cls = 'good';
      else if (loss < 0.1) cls = 'inaccuracy';
      else if (loss < 0.2) cls = 'mistake';
      else cls = 'blunder';

      // occasione mancata: l'avversario aveva appena sbagliato e la chance è sfumata
      const prev = moves[i - 1];
      if (
        (cls === 'inaccuracy' || cls === 'mistake' || cls === 'blunder') &&
        prev && (prev.cls === 'mistake' || prev.cls === 'blunder' || prev.cls === 'miss') &&
        wpBest >= 0.66 && wpPlayed > 0.25
      ) cls = 'miss';
      // matto mancato
      if ((cls === 'good' || cls === 'inaccuracy') && before.mate !== undefined && mover(color, before.mate > 0 ? 1 : 0) === 1 && Math.abs(before.mate) <= 3 && after.mate === undefined) cls = 'miss';
    }

    const accuracy = cls === 'book' || cls === 'forced' || isBest
      ? 100
      : Math.max(0, Math.min(100, 103.1668 * Math.exp(-0.04354 * loss * 100) - 3.1669));

    const bestSan = before.best ? pvToSan(fens[i], [before.best])[0] ?? '' : '';
    const bestLine = before.lines[0] ? pvToSan(fens[i], before.lines[0].pv, 10) : [];
    const playedLine = after.lines[0] ? pvToSan(fens[i + 1], after.lines[0].pv, 8) : [];

    const mr: MoveReview = {
      ply: i + 1,
      color,
      san: sans[i],
      uci: played,
      fenBefore: fens[i],
      fenAfter: fens[i + 1],
      cls,
      evalBefore: before.whiteCp,
      evalAfter: after.whiteCp,
      mateAfter: after.mate,
      bestUci: before.best,
      bestSan,
      bestLine,
      playedLine,
      accuracy,
      comment: '',
      phase,
    };
    mr.comment = coachComment(mr, before, after, posAfter, color, opp, sans.slice(0, i + 1));
    moves.push(mr);
  }

  // --- riepilogo
  const empty = (): Record<MoveClass, number> => Object.fromEntries([...CLASS_ORDER, 'forced'].map((c) => [c, 0])) as Record<MoveClass, number>;
  const counts = { w: empty(), b: empty() };
  for (const m of moves) counts[m.color][m.cls]++;
  const acc = (c: Color, filter?: (m: MoveReview) => boolean) => {
    const list = moves.filter((m) => m.color === c && m.cls !== 'forced' && (!filter || filter(m))).map((m) => m.accuracy);
    if (!list.length) return null;
    const mean = list.reduce((a, b) => a + b, 0) / list.length;
    const harm = list.length / list.reduce((a, b) => a + 1 / Math.max(b, 5), 0);
    return Math.round(((mean + harm) / 2) * 10) / 10;
  };
  const accuracy = { w: acc('w') ?? 100, b: acc('b') ?? 100 };
  const phases = {
    w: { apertura: acc('w', (m) => m.phase === 'apertura'), mediogioco: acc('w', (m) => m.phase === 'mediogioco'), finale: acc('w', (m) => m.phase === 'finale') },
    b: { apertura: acc('b', (m) => m.phase === 'apertura'), mediogioco: acc('b', (m) => m.phase === 'mediogioco'), finale: acc('b', (m) => m.phase === 'finale') },
  };
  const estElo = { w: estimateElo(accuracy.w, counts.w, moves.length), b: estimateElo(accuracy.b, counts.b, moves.length) };
  const opening = isStdStart ? findOpening(sans)?.name : undefined;

  return {
    depth,
    createdAt: Date.now(),
    moves,
    evals: evals.map((e) => e.whiteCp),
    accuracy,
    counts,
    estElo,
    phases,
    opening,
    summary: gameSummary(moves, accuracy, counts),
  };
}

function gamePhase(pos: Chess, ply: number): MoveReview['phase'] {
  let nonPawn = 0;
  let queens = 0;
  for (const row of pos.board()) for (const p of row) if (p && p.type !== 'p' && p.type !== 'k') {
    nonPawn += PIECE_VALUE[p.type];
    if (p.type === 'q') queens++;
  }
  if (nonPawn <= 20 || (queens === 0 && nonPawn <= 26)) return 'finale';
  if (ply < 20) return 'apertura';
  return 'mediogioco';
}

/** Sacrificio: dopo la mossa un nostro pezzo (≥ alfiere) resta in presa senza adeguato compenso materiale immediato. */
function detectSacrifice(before: Chess, after: Chess, from: Square, to: Square, captured?: string): boolean {
  const moved = after.get(to);
  if (!moved) return false;
  const capVal = captured ? PIECE_VALUE[captured as keyof typeof PIECE_VALUE] : 0;
  if (PIECE_VALUE[moved.type] - capVal >= 2 && isHanging(after, to)) return true;
  // altri pezzi lasciati in presa (che prima non lo erano)
  for (const row of after.board()) for (const p of row) {
    if (!p || p.color !== moved.color || p.square === to || PIECE_VALUE[p.type] < 3) continue;
    if (isHanging(after, p.square) && !isHanging(before, p.square) && PIECE_VALUE[p.type] - capVal >= 2) return true;
  }
  void from;
  return false;
}

function estimateElo(acc: number, c: Record<MoveClass, number>, plies: number): number {
  const pts: [number, number][] = [[0, 100], [40, 250], [50, 450], [60, 750], [70, 1100], [75, 1300], [80, 1550], [85, 1850], [90, 2200], [94, 2500], [97, 2800], [100, 3000]];
  let e = 100;
  for (let i = 1; i < pts.length; i++) {
    if (acc <= pts[i][0]) {
      const [a0, e0] = pts[i - 1];
      const [a1, e1] = pts[i];
      e = e0 + ((acc - a0) / (a1 - a0)) * (e1 - e0);
      break;
    }
  }
  e -= c.blunder * 40 + c.miss * 20;
  if (plies < 20) e = (e + 1000) / 2; // partite troppo corte: stima poco affidabile
  return Math.max(100, Math.round(e / 50) * 50);
}

function fmt(cp: number, mate?: number) {
  if (mate !== undefined && mate !== 0) return (mate > 0 ? '+M' : '-M') + Math.abs(mate);
  if (Math.abs(cp) >= 9000) return cp > 0 ? '+M' : '-M';
  return (cp > 0 ? '+' : '') + (cp / 100).toFixed(1);
}

function coachComment(m: MoveReview, before: PosEval, after: PosEval, posAfter: Chess, color: Color, opp: Color, sansSoFar: string[]): string {
  const best = sanIt(m.bestSan);
  const evalTxt = `(${fmt(m.evalBefore, before.mate)} → ${fmt(m.evalAfter, after.mate)})`;
  const threat = describeReply(m.fenAfter, after, opp);
  const bestMotif = describeMotif(m.fenBefore, m.bestUci);
  switch (m.cls) {
    case 'book': {
      const o = findOpening(sansSoFar);
      return o ? `Mossa di teoria: ${o.name}.` : 'Mossa di teoria.';
    }
    case 'forced':
      return "Era l'unica mossa legale.";
    case 'brilliant':
      return `Brillante! Sacrifichi materiale ma la posizione resta ${m.color === 'w' ? (m.evalAfter > 150 ? 'vincente' : 'ottima') : (m.evalAfter < -150 ? 'vincente' : 'ottima')}. Il motore conferma: ${formatLine(m.fenAfter, m.playedLine.slice(0, 6))}.`;
    case 'great':
      return "Grande mossa! Era l'unica che manteneva il vantaggio (o salvava la posizione): le alternative perdevano molto.";
    case 'best':
      if (after.terminal === 'mate') return 'Scacco matto! La mossa migliore.';
      return bestMotif ? `La mossa migliore: ${bestMotif}.` : 'La mossa migliore secondo il motore.';
    case 'excellent':
      return `Eccellente. Quasi alla pari con la mossa del motore, ${best}.`;
    case 'good':
      return `Buona mossa. Il motore preferiva ${best}${bestMotif ? ' (' + bestMotif + ')' : ''}.`;
    case 'inaccuracy':
      return `Imprecisione ${evalTxt}. Meglio ${best}${bestMotif ? ': ' + bestMotif : ''}.${threat ? ' ' + threat : ''}`;
    case 'mistake':
      return `Errore ${evalTxt}. ${threat || ''} La mossa giusta era ${best}${bestMotif ? ' (' + bestMotif + ')' : ''}.`.replace(/\s+/g, ' ');
    case 'miss':
      return `Occasione mancata ${evalTxt}. L'avversario aveva sbagliato: con ${best} ${bestMotif || 'avresti preso un grosso vantaggio'}.`;
    case 'blunder':
      return `Errore grave ${evalTxt}. ${threat || 'La posizione crolla.'} Andava giocato ${best}${bestMotif ? ' (' + bestMotif + ')' : ''}.`.replace(/\s+/g, ' ');
  }
  void posAfter; void color;
}

/** Descrive la risposta più forte dell'avversario (cattura, matto...). */
function describeReply(fenAfter: string, after: PosEval, opp: Color): string {
  if (after.terminal) return '';
  if (after.mate !== undefined) {
    const oppMates = (opp === 'w' && after.mate > 0) || (opp === 'b' && after.mate < 0);
    if (oppMates) return `Permette il matto in ${Math.abs(after.mate)}.`;
  }
  if (!after.best) return '';
  const c = new Chess(fenAfter);
  const mv = tryMove(c, after.best);
  if (!mv) return '';
  if (mv.captured && PIECE_VALUE[mv.captured] >= 3) return `Lascia in presa ${art(mv.captured)} in ${mv.to}.`;
  const motif = describeMotif(fenAfter, after.best);
  if (motif) return `L'avversario risponde ${sanIt(mv.san)}: ${motif}.`;
  return `L'avversario risponde ${sanIt(mv.san)}.`;
}

function art(p: string) {
  const n = PIECE_NAME_IT[p as keyof typeof PIECE_NAME_IT];
  if (n === 'alfiere') return "l'alfiere";
  if (n === 'donna' || n === 'torre') return 'la ' + n;
  return 'il ' + n;
}

/** Riconosce motivi tattici semplici nella mossa (matto, forchetta, cattura, scacco). */
export function describeMotif(fen: string, uci: string): string {
  if (!uci) return '';
  const c = new Chess(fen);
  const mv = tryMove(c, uci);
  if (!mv) return '';
  if (c.isCheckmate()) return 'scacco matto';
  if (mv.promotion) return 'promuove il pedone';
  // forchetta: il pezzo mosso attacca 2+ bersagli di valore
  const targets: string[] = [];
  const movedVal = PIECE_VALUE[mv.piece];
  for (const row of c.board()) for (const p of row) {
    if (!p || p.color === mv.color) continue;
    const attackers = c.attackers(p.square, mv.color);
    if (!attackers.includes(mv.to as Square)) continue;
    if (p.type === 'k' || PIECE_VALUE[p.type] > movedVal || (PIECE_VALUE[p.type] >= 3 && isHanging(c, p.square))) targets.push(p.type);
  }
  if (targets.length >= 2) return `forchetta di ${PIECE_NAME_IT[mv.piece]} su ${targets.map((t) => PIECE_NAME_IT[t as keyof typeof PIECE_NAME_IT]).join(' e ')}`;
  if (mv.captured && PIECE_VALUE[mv.captured] >= 3) return `cattura ${art(mv.captured)}`;
  if (targets.length === 1 && targets[0] !== 'k') return `attacca ${art(targets[0])}`;
  if (mv.captured) return 'cattura un pedone';
  if (c.inCheck()) return 'dà scacco';
  if (mv.flags.includes('k') || mv.flags.includes('q')) return 'arrocca mettendo il re al sicuro';
  return '';
}

function gameSummary(moves: MoveReview[], acc: { w: number; b: number }, counts: ReviewData['counts']): string {
  const parts: string[] = [];
  const worst = moves.filter((m) => m.cls === 'blunder' || m.cls === 'mistake' || m.cls === 'miss');
  if (!moves.length) return 'Nessuna mossa da analizzare.';
  const turning = [...moves].sort((a, b) => Math.abs(winProb(b.evalAfter) - winProb(b.evalBefore)) - Math.abs(winProb(a.evalAfter) - winProb(a.evalBefore)))[0];
  parts.push(`Precisione: Bianco ${acc.w}%, Nero ${acc.b}%.`);
  if (counts.w.brilliant + counts.b.brilliant) parts.push(`Ci sono ${counts.w.brilliant + counts.b.brilliant} mosse brillanti!`);
  if (worst.length) parts.push(`Errori decisivi: ${worst.length}. Il momento chiave è stato la mossa ${moveNumber(turning)}${turning.color === 'b' ? '...' : '.'} ${sanIt(turning.san)}.`);
  else parts.push('Partita pulita, senza errori gravi.');
  return parts.join(' ');
}

/**
 * Mossa brillante durante la partita (stessi criteri della revisione).
 * Il motore parte solo se la mossa è un sacrificio: il controllo veloce scarta quasi tutte le mosse.
 */
export async function isBrilliantLive(engine: Engine, fenBefore: string, uci: string, depth = 14): Promise<boolean> {
  const posBefore = new Chess(fenBefore);
  if (posBefore.moves().length < 2) return false;
  let moveObj;
  try {
    moveObj = new Chess(fenBefore).move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
  } catch {
    return false;
  }
  const posAfter = new Chess(fenBefore);
  posAfter.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
  if (posAfter.isCheckmate()) return false;
  if (!detectSacrifice(posBefore, posAfter, moveObj.from as Square, moveObj.to as Square, moveObj.captured)) return false;

  const color = fenBefore.split(' ')[1] as Color;
  const rb = await engine.analyze(fenBefore, { depth, multipv: 2 });
  const top = rb.lines[0];
  if (!top) return false;
  const wpBest = mover(color, winProb(lineToWhiteCp(top, color)));
  const wpSecond = rb.lines[1] ? mover(color, winProb(lineToWhiteCp(rb.lines[1], color))) : null;
  const isBest = rb.bestmove === uci || rb.bestmove === uci.slice(0, 4);
  let wpPlayed: number;
  if (isBest) wpPlayed = wpBest;
  else {
    const fenAfter = posAfter.fen();
    const stm = fenAfter.split(' ')[1] as Color;
    const ra = await engine.analyze(fenAfter, { depth, multipv: 1 });
    if (!ra.lines[0]) return false;
    wpPlayed = mover(color, winProb(lineToWhiteCp(ra.lines[0], stm)));
  }
  const loss = Math.max(0, wpBest - wpPlayed);
  const alreadyWinning = wpBest > 0.97 && wpSecond !== null && wpSecond > 0.95;
  return loss < 0.02 && wpPlayed >= 0.5 && !alreadyWinning;
}
