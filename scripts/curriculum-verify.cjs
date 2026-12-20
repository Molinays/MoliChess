// Verifica il percorso di studio (src/data/curriculum.ts):
//  - struttura, id unici, FEN validi e legali, sequenze SAN, frecce/evidenziazioni
//  - soluzioni degli esercizi legali e controllate con Stockfish (lite-single)
//  - obiettivo dei drill coerente con la valutazione del motore
// Uso: node scripts/curriculum-verify.cjs [--no-engine] [--depth N] [--only s3]
'use strict';
const fs = require('fs');
const path = require('path');
const { Chess } = require('chess.js');
const { createEngine, scoreOf } = require('./curriculum-engine.cjs');

const args = process.argv.slice(2);
const NO_ENGINE = args.includes('--no-engine');
const DEPTH = args.includes('--depth') ? +args[args.indexOf('--depth') + 1] : 16;
const ONLY = args.includes('--only') ? args[args.indexOf('--only') + 1] : null;
const CLEAR_GAP = 100;   // la prima mossa deve essere migliore della seconda di almeno 1 pedone
const TOLERANCE = 30;    // per le mosse successive: entro 30cp dalla migliore

function loadCurriculum() {
  const file = path.join(__dirname, '..', 'src', 'data', 'curriculum.ts');
  let src = fs.readFileSync(file, 'utf8');
  src = src.replace(/^import type .*$/gm, '');
  src = src.replace(/export const CURRICULUM\s*:\s*Stage\[\]\s*=/, 'const CURRICULUM =');
  return new Function(src + '\nreturn CURRICULUM;')();
}

const errors = [];
const warnings = [];
const err = (where, msg) => errors.push(where + ': ' + msg);
const warn = (where, msg) => warnings.push(where + ': ' + msg);

const SQ = /^[a-h][1-8]$/;

function checkFen(fen, where) {
  const before = errors.length;
  let c;
  try { c = new Chess(fen); } catch (e) { err(where, 'FEN non valido "' + fen + '" (' + e.message + ')'); return null; }
  const board = fen.split(' ')[0];
  const wk = (board.match(/K/g) || []).length, bk = (board.match(/k/g) || []).length;
  if (wk !== 1 || bk !== 1) err(where, 'numero di re errato in ' + fen);
  const ranks = board.split('/');
  if (/[pP]/.test(ranks[0]) || /[pP]/.test(ranks[7])) err(where, 'pedone su prima/ottava traversa in ' + fen);
  // il lato che non muove non deve essere sotto scacco
  const parts = fen.split(' ');
  parts[1] = parts[1] === 'w' ? 'b' : 'w';
  parts[3] = '-';
  try { const f = new Chess(parts.join(' ')); if (f.inCheck()) err(where, 'il lato che non ha il tratto e\' sotto scacco: ' + fen); } catch (e) { /* ignora */ }
  if (c.isGameOver()) warn(where, 'posizione gia\' finita: ' + fen);
  return errors.length > before ? null : c;
}

function applyUci(c, m) {
  try { return c.move({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] }); } catch (e) { return null; }
}

const exerciseJobs = [];
const drillJobs = [];

function checkStructure(stages) {
  const stageIds = new Set(), lessonIds = new Set();
  let nEx = 0, nDrill = 0, nLessons = 0;
  for (const st of stages) {
    const sw = 'stage ' + st.id;
    if (stageIds.has(st.id)) err(sw, 'id duplicato'); stageIds.add(st.id);
    for (const k of ['title', 'summary']) if (typeof st[k] !== 'string' || !st[k]) err(sw, 'manca ' + k);
    if (!(st.eloFrom < st.eloTo)) err(sw, 'eloFrom/eloTo errati');
    if (!Array.isArray(st.goals) || st.goals.length < 3 || st.goals.length > 6) err(sw, 'goals devono essere 3-6');
    if (!Array.isArray(st.habits) || st.habits.length < 3 || st.habits.length > 6) err(sw, 'habits devono essere 3-6');
    if (typeof st.recommendedBotElo !== 'number') err(sw, 'manca recommendedBotElo');
    if (!Array.isArray(st.lessons) || st.lessons.length < 4 || st.lessons.length > 8) err(sw, 'lezioni devono essere 4-8 (sono ' + (st.lessons || []).length + ')');
    for (const ls of st.lessons || []) {
      nLessons++;
      const lw = 'lezione ' + ls.id;
      if (lessonIds.has(ls.id)) err(lw, 'id duplicato'); lessonIds.add(ls.id);
      if (!ls.title || typeof ls.minutes !== 'number') err(lw, 'titolo/minuti mancanti');
      (ls.content || []).forEach((b, i) => {
        const bw = lw + ' blocco ' + i + ' (' + b.type + ')';
        switch (b.type) {
          case 'h': case 'p': case 'tip': case 'warn':
            if (typeof b.text !== 'string' || !b.text.trim()) err(bw, 'testo vuoto'); break;
          case 'list':
            if (!Array.isArray(b.items) || !b.items.length) err(bw, 'lista vuota'); break;
          case 'board': {
            const c = checkFen(b.fen, bw);
            if (!b.caption) err(bw, 'manca caption');
            for (const a of b.arrows || []) {
              if (!/^[a-h][1-8][a-h][1-8]$/.test(a) || a.slice(0, 2) === a.slice(2)) err(bw, 'freccia non valida ' + a);
              else if (c && !c.get(a.slice(0, 2))) warn(bw, 'freccia ' + a + ' parte da una casa vuota');
            }
            for (const h of b.highlights || []) if (!SQ.test(h)) err(bw, 'casa evidenziata non valida ' + h);
            break;
          }
          case 'line': {
            let c;
            if (b.fen) { c = checkFen(b.fen, bw); if (!c) break; } else c = new Chess();
            if (!b.caption) err(bw, 'manca caption');
            const sans = b.moves.trim().split(/\s+/);
            for (const s of sans) {
              try { c.move(s); } catch (e) { err(bw, 'mossa SAN illegale "' + s + '" in "' + b.moves + '"'); break; }
            }
            break;
          }
          case 'exercise': {
            nEx++;
            const ex = b.exercise;
            const c = checkFen(ex.fen, bw); if (!c) break;
            if (!ex.prompt || !ex.explanation) err(bw, 'prompt/explanation mancanti');
            if (!Array.isArray(ex.solution) || ex.solution.length % 2 !== 1) { err(bw, 'la soluzione deve avere lunghezza dispari (finisce col risolutore)'); break; }
            let ok = true;
            for (const m of ex.solution) {
              if (!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(m)) { err(bw, 'mossa UCI malformata ' + m); ok = false; break; }
              if (!applyUci(c, m)) { err(bw, 'mossa illegale ' + m + ' in ' + ex.solution.join(' ')); ok = false; break; }
            }
            if (ok) exerciseJobs.push({ where: bw, ex });
            break;
          }
          case 'drill': {
            nDrill++;
            const c = checkFen(b.fen, bw);
            if (!['win', 'draw'].includes(b.goal)) err(bw, 'goal non valido');
            if (!b.caption) err(bw, 'manca caption');
            if (c) drillJobs.push({ where: bw, fen: b.fen, goal: b.goal });
            break;
          }
          default: err(bw, 'tipo di blocco sconosciuto');
        }
      });
    }
  }
  return { nEx, nDrill, nLessons };
}

function fmt(l) { return l ? (l.mate !== null ? 'M' + l.mate : l.cp + 'cp') + ' ' + l.pv.slice(0, 6).join(' ') : '-'; }

async function engineChecks() {
  const e = createEngine();
  await e.init(2);
  let i = 0;
  for (const job of exerciseJobs) {
    i++;
    if (ONLY && !job.where.includes('lezione ' + ONLY)) continue;
    const { ex, where } = job;
    const sol = ex.solution;
    for (let k = 0; k < sol.length; k += 2) {
      const prefix = sol.slice(0, k);
      const r = await e.analyse(ex.fen, DEPTH, prefix);
      const best = r.lines[0], second = r.lines[1];
      const move = sol[k];
      const bestScore = scoreOf(best);
      let moveScore;
      if (best && best.pv[0] === move) moveScore = bestScore;
      else if (second && second.pv[0] === move) moveScore = scoreOf(second);
      else {
        // valuta la mossa direttamente
        const r2 = await e.analyse(ex.fen, DEPTH - 2, prefix.concat([move]));
        moveScore = r2.lines[0] ? -scoreOf(r2.lines[0]) : 0;
        if (!r2.lines[0]) { // posizione finale: matto o stallo
          const c = new Chess(ex.fen); prefix.concat([move]).forEach((m) => applyUci(c, m));
          moveScore = c.isCheckmate() ? 100000 : 0;
        }
      }
      const isMateBest = bestScore >= 99000;
      let good;
      if (isMateBest) good = moveScore >= bestScore; // matto alla stessa distanza (o piu' veloce)
      else good = moveScore >= bestScore - TOLERANCE;
      if (!good) {
        err(where, 'mossa ' + (k / 2 + 1) + ' del risolutore ' + move + ' non e\' la migliore (mossa: ' + moveScore + ', migliore: ' + fmt(best) + ', seconda: ' + fmt(second) + ') FEN ' + ex.fen + ' prefisso [' + prefix.join(' ') + ']');
        break;
      }
      if (k === 0) {
        const s2 = scoreOf(second);
        if (second && best.pv[0] === move) {
          const clear = isMateBest ? !(s2 >= 99000 && s2 >= bestScore) : (bestScore - s2 >= CLEAR_GAP);
          if (!clear) err(where, 'prima mossa non chiaramente unica: migliore ' + fmt(best) + ' / seconda ' + fmt(second) + ' FEN ' + ex.fen);
        } else if (best.pv[0] !== move) {
          err(where, 'prima mossa ' + move + ' non e\' la scelta del motore (' + fmt(best) + ') FEN ' + ex.fen);
        }
      }
      // risposta dell'avversario: deve essere la difesa migliore o equivalente
      if (k + 1 < sol.length) {
        const opp = sol[k + 1];
        const r3 = await e.analyse(ex.fen, DEPTH - 2, sol.slice(0, k + 1));
        const b3 = r3.lines[0];
        if (b3 && b3.pv[0] !== opp) {
          const r4 = await e.analyse(ex.fen, DEPTH - 2, sol.slice(0, k + 2));
          const oppScore = r4.lines[0] ? -scoreOf(r4.lines[0]) : -100000;
          const bs = scoreOf(b3);
          if (oppScore < bs - 150 && !(bs <= -99000 && oppScore <= -99000)) warn(where, 'risposta avversaria ' + opp + ' non e\' la difesa migliore (motore: ' + fmt(b3) + ')');
        }
      }
    }
    if (i % 20 === 0) process.stderr.write('  esercizi controllati: ' + i + '/' + exerciseJobs.length + '\n');
  }
  for (const job of drillJobs) {
    if (ONLY && !job.where.includes('lezione ' + ONLY)) continue;
    const r = await e.analyse(job.fen, DEPTH + 4);
    const s = scoreOf(r.lines[0]);
    // Stockfish lite sottostima i matti teorici senza pedoni (Alfiere+Cavallo, due Alfieri): soglia 180cp
    if (job.goal === 'win' && s < 180) err(job.where, 'drill "win" ma il motore valuta ' + fmt(r.lines[0]) + ' FEN ' + job.fen);
    if (job.goal === 'draw' && Math.abs(s) > 120) err(job.where, 'drill "draw" ma il motore valuta ' + fmt(r.lines[0]) + ' FEN ' + job.fen);
  }
  e.quit();
}

(async () => {
  let stages;
  try { stages = loadCurriculum(); } catch (e) { console.error('Impossibile caricare curriculum.ts: ' + e.message); process.exit(2); }
  const { nEx, nDrill, nLessons } = checkStructure(stages);
  if (!NO_ENGINE) await engineChecks();
  console.log('Stadi: ' + stages.length + ', lezioni: ' + nLessons + ', esercizi: ' + nEx + ', drill: ' + nDrill);
  for (const w of warnings) console.log('AVVISO  ' + w);
  for (const x of errors) console.log('ERRORE  ' + x);
  console.log(errors.length ? errors.length + ' errori' : 'Nessun errore.');
  process.exit(errors.length ? 1 : 0);
})();
