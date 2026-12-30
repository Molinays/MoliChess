import { Chess, type Color, type Move, type Square } from 'chess.js';
import type { Engine, EngineLine } from './stockfish';
import { captureGain, judgeMaterial } from './material';
import {
  lineToWhiteCp, winProb, tryMove, pvToSan, PIECE_VALUE, PIECE_NAME_IT, sanIt, formatLine,
} from '../lib/chess';
import { findOpening } from '../lib/openings';
import { bookPosition } from '../lib/bookPositions';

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

/** Cambia quando cambiano i criteri: le revisioni fatte con quelli vecchi si rifanno quando si aprono. */
export const REVIEW_VERSION = 2;

export interface ReviewData {
  v?: number;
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

/** Valore di una posizione dal punto di vista del Bianco. */
interface Score {
  cp: number;
  mate?: number; // 0 = matto già sulla scacchiera
}

interface PosEval {
  lines: EngineLine[];
  best: string;
  score: Score;
  terminal?: 'mate' | 'draw';
}

const mover = (c: Color, whiteWp: number) => (c === 'w' ? whiteWp : 1 - whiteWp);
const wpFor = (c: Color, s: Score) => mover(c, winProb(s.cp));

const scoreOf = (l: EngineLine, stm: Color): Score => ({
  cp: lineToWhiteCp(l, stm),
  mate: l.mate !== undefined ? (stm === 'w' ? l.mate : -l.mate) : undefined,
});

/** Il valore dopo la mossa, visto da prima: il matto di chi muove è una mossa più lontano. */
function backUp(after: Score, c: Color): Score {
  if (after.mate === undefined) return after;
  const mine = after.mate === 0 ? after.cp > 0 === (c === 'w') : after.mate > 0 === (c === 'w');
  if (!mine) return after;
  const n = Math.abs(after.mate) + 1;
  return { mate: c === 'w' ? n : -n, cp: (10000 - n * 10) * (c === 'w' ? 1 : -1) };
}

const DRAWN: PosEval = { lines: [], best: '', score: { cp: 0 }, terminal: 'draw' };

function evalPosition(fen: string): PosEval | null {
  const c = new Chess(fen);
  if (c.isCheckmate()) return { lines: [], best: '', score: { cp: c.turn() === 'w' ? -10000 : 10000, mate: 0 }, terminal: 'mate' };
  if (c.isDraw() || c.isStalemate()) return DRAWN;
  return null;
}

// ---------------- criteri, comuni alla revisione e alla partita in corso ----------------

/** Brillante: un vero sacrificio, tra le mosse migliori, che non lascia peggio e che non era superfluo. */
function isBrilliant(sacrifice: boolean, loss: number, wpPlayed: number, wpSecond: number | null): boolean {
  return sacrifice && loss < 0.02 && wpPlayed >= 0.4 && wpSecond !== null && wpSecond < 0.87;
}

/** Grande mossa: l'unica che tiene il risultato, quando non è una scelta ovvia. */
function isGreat(o: { wpBest: number; wpSecond: number | null; move: Move; prev?: Move; gain: number; inCheck: boolean; legal: number; mates: boolean }): boolean {
  const { wpBest, wpSecond } = o;
  if (wpSecond === null || o.mates || wpBest - wpSecond < 0.15) return false;
  // deve cambiare l'esito: da vinta a non più vinta, o da pari a persa
  if (!((wpBest >= 0.65 && wpSecond < 0.6) || (wpBest >= 0.42 && wpSecond < 0.32))) return false;
  // ovvie: riprendere, incassare un pezzo in presa, le poche fughe da uno scacco
  if (o.prev?.captured && o.move.captured && o.prev.to === o.move.to) return false;
  if (o.move.captured && o.gain >= 2) return false;
  if (o.inCheck && o.legal <= 4) return false;
  return true;
}

/** Analizza una partita mossa per mossa. */
export async function reviewGame(
  engines: Pick<Engine, 'analyze'>[],
  startFen: string,
  sanMoves: string[],
  depth: number,
  onProgress?: (done: number, total: number) => void,
  shouldStop?: () => boolean,
  tag?: string,
  elo?: { w?: number; b?: number },
): Promise<ReviewData> {
  // posizioni
  const chess = new Chess(startFen);
  const fens = [chess.fen()];
  const played: Move[] = [];
  for (const s of sanMoves) {
    const m = chess.move(s);
    played.push(m);
    fens.push(chess.fen());
  }
  const ucis = played.map((m) => m.from + m.to + (m.promotion ?? ''));
  const sans = played.map((m) => m.san);
  const stmOf = (i: number) => fens[i].split(' ')[1] as Color;

  const analyze = async (engine: Pick<Engine, 'analyze'>, i: number, d: number): Promise<PosEval> => {
    if (shouldStop?.()) throw new Error('annullata');
    // si dà al motore tutta la partita, così conosce le ripetizioni
    // il tetto ai nodi evita che le posizioni piene di matti blocchino tutto per decine di secondi
    const nodes = Math.round(500_000 * 1.35 ** (d - 14));
    const r = await engine.analyze(startFen, { depth: d, nodes, multipv: 2, tag }, ucis.slice(0, i));
    const top = r.lines[0] ?? { cp: 0, multipv: 1, depth: 0, pv: [r.bestmove] };
    return { lines: r.lines, best: top.pv[0] ?? r.bestmove, score: scoreOf(top, stmOf(i)) };
  };

  const evals: PosEval[] = new Array(fens.length);
  // ogni motore prende un tratto di partita consecutivo: le posizioni vicine si aiutano a vicenda
  const analyzeAll = async (list: number[], d: number, from: number, to: number) => {
    let done = 0;
    const size = Math.max(1, Math.min(8, Math.ceil(list.length / engines.length)));
    let next = 0;
    await Promise.all(engines.map(async (engine) => {
      while (next < list.length) {
        const chunk = list.slice(next, next += size);
        for (const i of chunk) {
          evals[i] = await analyze(engine, i, d);
          onProgress?.(Math.round(from + (++done / list.length) * (to - from)), 100);
        }
      }
    }));
  };

  // --- primo giro: tutte le posizioni
  const first: number[] = [];
  for (let i = 0; i < fens.length; i++) {
    // la patta per ripetizione dipende dalla partita, non dalla sola posizione
    const term = i === fens.length - 1 && i > 0 && chess.isThreefoldRepetition() ? DRAWN : evalPosition(fens[i]);
    if (term) evals[i] = term;
    else first.push(i);
  }
  await analyzeAll(first, depth, 0, 60);

  const legal = played.map((m) => new Chess(m.before).moves().length);
  const material = played.map((m) => judgeMaterial(new Chess(m.before), m));

  // Valori all'indietro: una posizione vale almeno quanto la mossa giocata, che è stata analizzata più a fondo.
  // Senza, una mossa "migliore" può far crollare la valutazione solo perché il motore ci ha guardato meglio.
  const alternative = (i: number) => evals[i].lines.find((l) => l.pv[0] !== ucis[i]);
  const backUpAll = (): Score[] => {
    const v = evals.map((e) => e.score);
    for (let i = played.length - 1; i >= 0; i--) {
      const c = stmOf(i);
      const mine = backUp(v[i + 1], c);
      const alt = alternative(i);
      const other = alt && scoreOf(alt, c);
      v[i] = other && wpFor(c, other) > wpFor(c, mine) ? other : mine;
    }
    return v;
  };

  // --- secondo giro, più a fondo, solo dove il giudizio è in bilico
  let values = backUpAll();
  const deeper = new Set<number>();
  for (let i = 0; i < played.length; i++) {
    if (legal[i] === 1) continue;
    const c = stmOf(i);
    const loss = wpFor(c, values[i]) - wpFor(c, values[i + 1]);
    if (Math.max(...[i, i + 1].map((k) => wpFor(c, values[k]))) < 0.05 || Math.min(...[i, i + 1].map((k) => wpFor(c, values[k]))) > 0.95) continue; // già decisa
    const jump = Math.abs(wpFor(c, evals[i].score) - wpFor(c, evals[i + 1].score));
    if (loss >= 0.04 || (evals[i].best === ucis[i] && jump >= 0.05) || (material[i].sacrifice && loss < 0.1)) {
      deeper.add(i);
      deeper.add(i + 1);
    }
  }
  const todo = [...deeper].filter((i) => !evals[i].terminal).sort((a, b) => a - b);
  if (todo.length) {
    await analyzeAll(todo, depth + 4, 60, 100);
    values = backUpAll();
  }

  // --- classificazione
  const isStdStart = startFen.split(' ')[0] === 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR';
  const moves: MoveReview[] = [];
  const losses: number[] = [];
  let bookOver = !isStdStart;
  let opening: string | undefined;

  for (let i = 0; i < played.length; i++) {
    const m = played[i];
    const color = m.color;
    const after = evals[i + 1];
    const wpBest = wpFor(color, values[i]);
    const wpPlayed = wpFor(color, values[i + 1]);
    const alt = alternative(i);
    const wpAlt = alt ? wpFor(color, scoreOf(alt, color)) : null;
    const topPick = evals[i].best === ucis[i];
    let loss = Math.max(0, wpBest - wpPlayed);
    // la prima scelta del motore non diventa un errore per una differenza minima tra due analisi
    if (topPick && loss < 0.05) loss = 0;
    losses.push(loss);
    const isBest = loss < 0.003;

    const book = !bookOver && i < 40 ? bookPosition(m.after) : undefined;
    let cls: MoveClass;
    // le linee-trappola del libro (es. 2.g4?? nel matto dell'imbecille) restano errori, non "teoria"
    if (book !== undefined && loss < 0.08) {
      cls = 'book';
      opening = book?.name ?? opening;
    } else {
      // fuori teoria, o errore: da qui in poi si gioca. All'inizio si può rientrare per un altro ordine di mosse
      if (i >= 3 || loss >= 0.08) bookOver = true;
      if (legal[i] === 1) cls = 'forced';
      else if (after.terminal === 'mate') cls = 'best';
      else if (loss < 0.02) {
        const great = isBest && isGreat({
          wpBest, wpSecond: wpAlt, move: m, prev: played[i - 1], gain: material[i].gain,
          inCheck: new Chess(m.before).inCheck(), legal: legal[i], mates: values[i].mate !== undefined && wpBest > 0.5 && Math.abs(values[i].mate!) <= 2,
        });
        if (isBrilliant(material[i].sacrifice, loss, wpPlayed, wpAlt)) cls = 'brilliant';
        else cls = great ? 'great' : isBest ? 'best' : 'excellent';
      } else if (loss < 0.05) cls = 'good';
      else if (loss < 0.1) cls = 'inaccuracy';
      else if (loss < 0.2) cls = 'mistake';
      else cls = 'blunder';

      // occasione mancata: l'avversario ha appena sbagliato, non ne approfitti ma non stai peggio di prima
      if (loss >= 0.05 && i > 0 && losses[i - 1] >= 0.1 && wpBest >= 0.6 && wpPlayed >= wpFor(color, values[i - 1]) - 0.05) cls = 'miss';
      // matto mancato, ma la partita resta vinta
      const mate = values[i].mate;
      if (mate !== undefined && wpBest > 0.5 && Math.abs(mate) <= 4 && values[i + 1].mate === undefined && wpPlayed >= 0.7) cls = 'miss';
    }

    const best = isBest || !alt ? ucis[i] : alt.pv[0];
    const bestPv = best === ucis[i] ? [ucis[i], ...(after.lines[0]?.pv ?? [])] : alt!.pv;
    const mr: MoveReview = {
      ply: i + 1,
      color,
      san: m.san,
      uci: ucis[i],
      fenBefore: m.before,
      fenAfter: m.after,
      cls,
      evalBefore: values[i].cp,
      evalAfter: values[i + 1].cp,
      mateAfter: values[i + 1].mate,
      bestUci: best,
      bestSan: pvToSan(m.before, [best])[0] ?? '',
      bestLine: pvToSan(m.before, bestPv, 10),
      playedLine: after.lines[0] ? pvToSan(m.after, after.lines[0].pv, 8) : [],
      accuracy: loss < 0.003 || cls === 'book' ? 100 : moveAccuracy(loss),
      comment: '',
      phase: gamePhase(new Chess(m.after), i),
    };
    mr.comment = coachComment(mr, values[i], values[i + 1], after, book?.name ?? opening);
    moves.push(mr);
  }

  // --- riepilogo
  const empty = (): Record<MoveClass, number> => Object.fromEntries([...CLASS_ORDER, 'forced'].map((c) => [c, 0])) as Record<MoveClass, number>;
  const counts = { w: empty(), b: empty() };
  for (const m of moves) counts[m.color][m.cls]++;
  const weights = volatility(values.map((v) => winProb(v.cp)));
  const acc = (c: Color, filter?: (m: MoveReview) => boolean) => {
    const list = moves.filter((m) => m.color === c && m.cls !== 'forced' && (!filter || filter(m)));
    if (!list.length) return null;
    const w = list.reduce((a, m) => a + weights[m.ply - 1], 0);
    const mean = list.reduce((a, m) => a + m.accuracy * weights[m.ply - 1], 0) / w;
    const harm = list.length / list.reduce((a, m) => a + 1 / Math.max(m.accuracy, 5), 0);
    return Math.round(((mean + harm) / 2) * 10) / 10;
  };
  const accuracy = { w: acc('w') ?? 100, b: acc('b') ?? 100 };
  const phases = {
    w: { apertura: acc('w', (m) => m.phase === 'apertura'), mediogioco: acc('w', (m) => m.phase === 'mediogioco'), finale: acc('w', (m) => m.phase === 'finale') },
    b: { apertura: acc('b', (m) => m.phase === 'apertura'), mediogioco: acc('b', (m) => m.phase === 'mediogioco'), finale: acc('b', (m) => m.phase === 'finale') },
  };
  const estElo = { w: estimateElo(moves, values, 'w', acc, elo?.w), b: estimateElo(moves, values, 'b', acc, elo?.b) };
  if (isStdStart) opening ??= findOpening(sans)?.name;

  return {
    v: REVIEW_VERSION,
    depth,
    createdAt: Date.now(),
    moves,
    evals: values.map((v) => v.cp),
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

const moveAccuracy = (loss: number) => Math.max(0, Math.min(100, 103.1668 * Math.exp(-0.04354 * loss * 100) - 3.1669));

/** Peso di ogni mossa: quanto si muove la partita lì intorno. A partita decisa le mosse contano poco. */
function volatility(wp: number[]): number[] {
  const size = Math.max(2, Math.min(8, Math.floor(wp.length / 10)));
  return wp.slice(1).map((_, i) => {
    const from = Math.max(0, Math.min(i + 2 - size, wp.length - size));
    const win = wp.slice(from, from + size).map((x) => x * 100);
    const mean = win.reduce((a, b) => a + b, 0) / win.length;
    return Math.max(0.5, Math.min(12, Math.sqrt(win.reduce((a, b) => a + (b - mean) ** 2, 0) / win.length)));
  });
}

/** Elo della prestazione: si guarda solo la parte di partita ancora aperta, fuori dalla teoria. */
function estimateElo(moves: MoveReview[], values: Score[], c: Color, acc: (c: Color, f?: (m: MoveReview) => boolean) => number | null, known?: number): number {
  const open = (m: MoveReview) => {
    const wp = winProb(values[m.ply - 1].cp);
    return m.cls !== 'book' && wp > 0.08 && wp < 0.92;
  };
  const n = moves.filter((m) => m.color === c && m.cls !== 'forced' && open(m)).length;
  const prior = known ?? 1200;
  const a = acc(c, open);
  if (a === null) return Math.round(prior / 50) * 50;
  const pts: [number, number][] = [[0, 100], [35, 200], [50, 500], [60, 800], [70, 1150], [78, 1500], [84, 1800], [89, 2150], [93, 2450], [97, 2800], [100, 3000]];
  let e = 3000;
  for (let i = 1; i < pts.length; i++) if (a <= pts[i][0]) {
    const [[a0, e0], [a1, e1]] = [pts[i - 1], pts[i]];
    e = e0 + ((a - a0) / (a1 - a0)) * (e1 - e0);
    break;
  }
  // poche mosse dicono poco: la stima resta vicina al livello noto del giocatore
  const w = n / (n + 10);
  return Math.max(100, Math.round((e * w + prior * (1 - w)) / 50) * 50);
}

function fmt(cp: number, mate?: number) {
  if (mate !== undefined && mate !== 0) return (mate > 0 ? '+M' : '-M') + Math.abs(mate);
  if (Math.abs(cp) >= 9000) return cp > 0 ? '+M' : '-M';
  return (cp > 0 ? '+' : '') + (cp / 100).toFixed(1);
}

function coachComment(m: MoveReview, before: Score, after: Score, reply: PosEval, opening?: string): string {
  const best = sanIt(m.bestSan);
  const evalTxt = `(${fmt(before.cp, before.mate)} → ${fmt(after.cp, after.mate)})`;
  const threat = describeReply(m.fenAfter, reply, after);
  const bestMotif = describeMotif(m.fenBefore, m.bestUci);
  const wp = wpFor(m.color, after);
  const state = wp >= 0.75 ? 'vincente' : wp >= 0.57 ? 'migliore' : 'in equilibrio';
  switch (m.cls) {
    case 'book':
      return opening ? `Mossa di teoria: ${opening}.` : 'Mossa di teoria.';
    case 'forced':
      return "Era l'unica mossa legale.";
    case 'brilliant':
      return `Brillante! Offri materiale e la tua posizione resta ${state}.${m.playedLine.length ? ` Il motore prevede: ${formatLine(m.fenAfter, m.playedLine.slice(0, 6))}.` : ''}`;
    case 'great':
      return `Grande mossa! Era l'unica che ${wp >= 0.65 ? 'manteneva il vantaggio' : 'teneva in piedi la posizione'}: le alternative erano molto peggiori.`;
    case 'best':
      if (reply.terminal === 'mate') return 'Scacco matto!';
      return bestMotif ? `La mossa migliore: ${bestMotif}.` : 'La mossa migliore secondo il motore.';
    case 'excellent':
      return `Eccellente. Quasi alla pari con la mossa del motore, ${best}.`;
    case 'good':
      return `Buona mossa. Il motore preferiva ${best}${bestMotif ? ' (' + bestMotif + ')' : ''}.`;
    case 'inaccuracy':
      return `Imprecisione ${evalTxt}. Meglio ${best}${bestMotif ? ': ' + bestMotif : ''}.${threat ? ' ' + threat : ''}`;
    case 'mistake':
      return `Errore ${evalTxt}. ${threat} La mossa giusta era ${best}${bestMotif ? ' (' + bestMotif + ')' : ''}.`.replace(/\s+/g, ' ');
    case 'miss': {
      const mate = before.mate !== undefined && (before.cp > 0) === (m.color === 'w') ? Math.abs(before.mate) : 0;
      if (mate) return `Occasione mancata ${evalTxt}. C'era il matto in ${mate}, cominciando con ${best}.`;
      return `Occasione mancata ${evalTxt}. L'avversario aveva sbagliato: la punizione era ${best}${bestMotif ? ' (' + bestMotif + ')' : ''}.`;
    }
    case 'blunder':
      return `Errore grave ${evalTxt}. ${threat || 'La posizione crolla.'} Andava giocato ${best}${bestMotif ? ' (' + bestMotif + ')' : ''}.`.replace(/\s+/g, ' ');
  }
}

/** Descrive la risposta più forte dell'avversario (cattura, matto...). */
function describeReply(fenAfter: string, after: PosEval, score: Score): string {
  if (after.terminal || !after.best) return '';
  const opp = fenAfter.split(' ')[1] as Color;
  if (score.mate && score.mate > 0 === (opp === 'w')) return `Permette il matto in ${Math.abs(score.mate)}.`;
  const mv = tryMove(new Chess(fenAfter), after.best);
  if (!mv) return '';
  // in presa solo se la cattura guadagna davvero, non se è un cambio
  if (mv.captured && PIECE_VALUE[mv.captured] >= 3 && captureGain(fenAfter, mv.to) >= 2) return `Lascia in presa ${art(mv.captured)} in ${mv.to}.`;
  const motif = describeMotif(fenAfter, after.best);
  return `L'avversario risponde ${sanIt(mv.san)}${motif ? ': ' + motif : ''}.`;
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
  const safe = captureGain(c.fen(), mv.to) <= 0;
  const exchange = !!mv.captured && new Chess(fen).attackers(mv.to as Square, mv.color === 'w' ? 'b' : 'w').length > 0;
  const targets: string[] = [];
  const movedVal = PIECE_VALUE[mv.piece];
  if (safe) for (const row of c.board()) for (const p of row) {
    if (!p || p.color === mv.color) continue;
    const attackers = c.attackers(p.square, mv.color);
    if (!attackers.includes(mv.to as Square)) continue;
    if (p.type === 'k' || PIECE_VALUE[p.type] > movedVal || (PIECE_VALUE[p.type] >= 3 && !c.attackers(p.square, p.color).length)) targets.push(p.type);
  }
  if (targets.length >= 2) return `forchetta di ${PIECE_NAME_IT[mv.piece]} su ${targets.map((t) => PIECE_NAME_IT[t as keyof typeof PIECE_NAME_IT]).join(' e ')}`;
  if (mv.captured && PIECE_VALUE[mv.captured] >= 3) return `${exchange && PIECE_VALUE[mv.captured] <= movedVal ? 'cambia' : 'cattura'} ${art(mv.captured)}`;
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
  const brilliant = counts.w.brilliant + counts.b.brilliant;
  if (brilliant) parts.push(brilliant === 1 ? "C'è una mossa brillante!" : `Ci sono ${brilliant} mosse brillanti!`);
  if (worst.length) parts.push(`${worst.length === 1 ? 'Un errore importante' : worst.length + ' errori importanti'}. Il momento chiave è stato la mossa ${moveNumber(turning)}${turning.color === 'b' ? '...' : '.'} ${sanIt(turning.san)}.`);
  else parts.push('Partita pulita, senza errori gravi.');
  return parts.join(' ');
}

/**
 * Mossa brillante durante la partita (stessi criteri della revisione).
 * Il motore parte solo se la mossa è un sacrificio: il controllo veloce scarta quasi tutte le mosse.
 */
export async function isBrilliantLive(engine: Engine, fenBefore: string, uci: string, depth = 14): Promise<boolean> {
  const pos = new Chess(fenBefore);
  if (pos.moves().length < 2) return false;
  const after = new Chess(fenBefore);
  const m = tryMove(after, uci);
  if (!m || after.isGameOver() || !judgeMaterial(pos, m).sacrifice) return false;

  const rb = await engine.analyze(fenBefore, { depth: depth + 2, multipv: 2 });
  const ra = await engine.analyze(after.fen(), { depth: depth + 2, multipv: 1 });
  if (!rb.lines[0] || !ra.lines[0]) return false;
  const wpPlayed = wpFor(m.color, scoreOf(ra.lines[0], after.turn()));
  const alt = rb.lines.find((l) => l.pv[0] !== uci);
  const wpAlt = alt ? wpFor(m.color, scoreOf(alt, m.color)) : null;
  let loss = Math.max(0, (wpAlt ?? 0) - wpPlayed);
  if (rb.lines[0].pv[0] === uci && loss < 0.05) loss = 0;
  return isBrilliant(true, loss, wpPlayed, wpAlt);
}
