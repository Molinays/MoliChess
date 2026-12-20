// Estrae puzzle da partite stockfish-contro-stockfish con errori casuali.
// Uso: node scripts/puzzles-mine.cjs <seed> <outfile.jsonl> <maxPuzzles> <maxMinutes>
"use strict";
const fs = require("fs");
const { Chess } = require("chess.js");
const { createEngine, scoreVal } = require("./puzzles-engine.cjs");

const seed = parseInt(process.argv[2] || "1", 10);
const outFile = process.argv[3] || "puzzles-raw.jsonl";
const maxPuzzles = parseInt(process.argv[4] || "100", 10);
const maxMinutes = parseFloat(process.argv[5] || "30");
const DEEP = 18;
const DEF = process.argv[6] === "def"; // modalità "mossa difensiva"

let rs = seed * 2654435761 % 4294967296 || 1;
function rnd() { rs ^= rs << 13; rs >>>= 0; rs ^= rs >>> 17; rs ^= rs << 5; rs >>>= 0; return rs / 4294967296; }
function pick(a) { return a[Math.floor(rnd() * a.length)]; }

function wc(l) {
  if (!l) return -1;
  if (l.mate != null) return l.mate > 0 ? 1 : -1;
  return 2 / (1 + Math.exp(-0.00368208 * l.cp)) - 1;
}
function isWin(l) { return l && ((l.mate != null && l.mate > 0) || (l.cp != null && l.cp >= 200)); }
// true se la prima linea è l'unica mossa vincente
function unique(lines, minCp) {
  const b = lines[0], s = lines[1];
  if (!b) return false;
  if (b.mate != null) {
    if (b.mate <= 0) return false;
    if (b.mate === 1) return true; // matto immediato: l'app accetta qualunque matto in 1
    if (!s) return true;
    return !(s.mate != null && s.mate > 0);
  }
  if (b.cp < (minCp || 200)) return false;
  if (!s) return true;
  if (s.mate != null && s.mate > 0) return false;
  return wc(b) - wc(s) >= 0.3 && scoreVal(b) - scoreVal(s) >= 200;
}
function uciMove(ch, u) {
  return ch.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u.length > 4 ? u[4] : undefined });
}

async function buildLine(eng, fen) {
  const ch = new Chess(fen);
  const first = await eng.analyse(fen, { depth: DEEP, multipv: 2 });
  if (!unique(first, 250)) return null;
  const isMate = first[0].mate != null;
  if (isMate && first[0].mate > 5) return null;
  // profondità minima alla quale il motore trova (stabilmente) la prima mossa
  let findDepth = DEEP;
  for (let d = DEEP; d >= 1; d--) { if (first.hist[d] === first[0].move) findDepth = d; else break; }
  const moves = [];
  const info = [];
  let lines = first;
  for (let step = 0; step < (isMate ? 6 : 5); step++) {
    const b = lines[0];
    moves.push(b.move);
    info.push({ mate: b.mate, cp: b.cp, sec: lines[1] ? scoreVal(lines[1]) : null });
    uciMove(ch, b.move);
    if (ch.isCheckmate()) return { moves, info, isMate: true, findDepth, startLines: first };
    if (ch.isGameOver()) return isMate ? null : { moves, info, isMate: false, findDepth, startLines: first };
    const opp = await eng.analyse(ch.fen(), { depth: DEEP - 2, multipv: 1 });
    if (!opp[0]) return null;
    const oppMove = opp[0].move;
    const save = ch.fen();
    uciMove(ch, oppMove);
    const next = await eng.analyse(ch.fen(), { depth: DEEP, multipv: 2 });
    if (!unique(next, 200)) {
      if (isMate) return null; // nei matti ogni mossa deve essere unica
      return { moves, info, isMate: false, findDepth, startLines: first };
    }
    moves.push(oppMove);
    lines = next;
    void save;
  }
  if (isMate) return null;
  return { moves, info, isMate: false, findDepth, startLines: first };
}

async function main() {
  const eng = createEngine("single");
  await eng.init();
  const t0 = Date.now();
  let found = 0, games = 0;
  const seen = new Set();
  while (found < maxPuzzles && (Date.now() - t0) < maxMinutes * 60000) {
    games++;
    eng.newGame();
    const ch = new Chess();
    // stile della partita: quanto spesso sbaglia
    const style = pick([
      { pBest: 0.85, pRand: 0.02, depth: 10 },
      { pBest: 0.7, pRand: 0.05, depth: 8 },
      { pBest: 0.55, pRand: 0.1, depth: 6 },
      { pBest: 0.6, pRand: 0.15, depth: 4 },
    ]);
    const openPlies = 2 + Math.floor(rnd() * 8);
    let prev = null; // linee della posizione precedente (lato al tratto precedente)
    let cooldown = 0, lopsided = 0, lastMove = null;
    for (let ply = 0; ply < 180 && !ch.isGameOver(); ply++) {
      const fen = ch.fen();
      const lines = await eng.analyse(fen, { depth: ply < openPlies ? 6 : 11, multipv: 3 });
      if (!lines.length) break;
      // candidato puzzle?
      if (cooldown > 0) cooldown--;
      else if (prev && prev[0] && ply >= 4) {
        const before = scoreVal(prev[0]); // dal punto di vista di chi ha appena mosso
        const cur = scoreVal(lines[0]);
        const key = fen.split(" ").slice(0, 4).join(" ");
        const mateCand = lines[0].mate != null && lines[0].mate > 0 && prev[0].mate == null;
        if (DEF) {
          // mossa difensiva: una sola mossa tiene la posizione, le altre perdono
          const b = lines[0], s = lines[1];
          if (b && s && b.mate == null && b.cp >= -120 && b.cp <= 150 && scoreVal(s) <= b.cp - 300 && Math.abs(before) <= 200 && !seen.has(key)) {
            seen.add(key);
            const deep = await eng.analyse(fen, { depth: DEEP, multipv: 2 });
            const db = deep[0], ds = deep[1];
            if (db && ds && db.mate == null && db.cp >= -120 && db.cp <= 200 && scoreVal(ds) <= db.cp - 300) {
              let findDepth = DEEP;
              for (let d = DEEP; d >= 1; d--) { if (deep.hist[d] === db.move) findDepth = d; else break; }
              const rec = { fen, moves: [db.move], isMate: false, defensive: true, findDepth, mate: null, cp: db.cp,
                second: { mate: ds.mate, cp: ds.cp }, before, ply, seed, prevMove: lastMove };
              fs.appendFileSync(outFile, JSON.stringify(rec) + "\n");
              found++;
              cooldown = 5;
            }
          }
        } else if ((Math.abs(before) <= 300 || mateCand) && isWin(lines[0]) && cur + before >= 200 && unique(lines, 250) && !seen.has(key)) {
          seen.add(key);
          const res = await buildLine(eng, fen);
          if (res) {
            const rec = {
              fen, moves: res.moves, isMate: res.isMate, findDepth: res.findDepth,
              mate: res.startLines[0].mate, cp: res.startLines[0].cp,
              second: res.startLines[1] ? { mate: res.startLines[1].mate, cp: res.startLines[1].cp } : null,
              before, info: res.info, ply, seed, prevMove: lastMove,
            };
            fs.appendFileSync(outFile, JSON.stringify(rec) + "\n");
            found++;
            cooldown = 5;
          }
        }
      }
      // stop se la partita è decisa da tempo
      const sv = scoreVal(lines[0]);
      if (Math.abs(sv) > 900) lopsided++; else lopsided = 0;
      if (lopsided > 24) break;
      // scelta della mossa di partita
      let mv;
      const legal = ch.moves({ verbose: true });
      const r = rnd();
      if (ply < openPlies) mv = r < 0.2 ? pick(legal).lan : pick(lines).move;
      else if (r < style.pRand) mv = pick(legal).lan;
      else if (r < style.pRand + style.pBest || lines.length < 2) mv = lines[0].move;
      else mv = pick(lines.slice(1)).move;
      prev = lines;
      lastMove = mv;
      uciMove(ch, mv);
    }
  }
  process.stderr.write(`seed ${seed}: ${found} puzzle in ${games} partite, ${((Date.now() - t0) / 60000).toFixed(1)} min\n`);
  eng.quit();
  process.exit(0);
}
main().catch((e) => { console.error(e); process.exit(1); });
