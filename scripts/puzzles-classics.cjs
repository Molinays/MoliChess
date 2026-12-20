// Posizioni classiche: le accetta solo se il motore conferma la soluzione attesa (mossa per mossa).
// Uso: node scripts/puzzles-classics.cjs <out.jsonl>
"use strict";
const fs = require("fs");
const { Chess } = require("chess.js");
const { createEngine } = require("./puzzles-engine.cjs");

const CLASSICS = [
  { name: "Matto di Légal", fen: "r2qkbnr/ppp2ppp/2np4/4N3/2B1P1b1/2N5/PPPP1PPP/R1BbK2R w KQkq - 0 6", moves: ["c4f7", "e8e7", "c3d5"] },
  { name: "Partita dell'Opera (Morphy)", fen: "4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 1 16", moves: ["b3b8", "d7b8", "d1d8"] },
  { name: "Matto affogato", fen: "6rk/6pp/8/6N1/8/8/6PP/6K1 w - - 0 1", moves: ["g5f7"] },
  { name: "Matto del barbiere", fen: "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4", moves: ["h5f7"] },
  { name: "Matto dell'imbecille", fen: "rnbqkbnr/pppp1ppp/8/4p3/6P1/5P2/PPPPP2P/RNBQKBNR b KQkq - 0 2", moves: ["d8h4"] },
];

(async () => {
  const out = process.argv[2];
  const eng = createEngine("single");
  await eng.init();
  for (const c of CLASSICS) {
    let ok = true;
    let ch;
    try { ch = new Chess(c.fen); } catch (e) { console.log("FEN non valido:", c.name); continue; }
    // se la linea attesa non regge, prova a usare la linea del motore (solo per matti forzati unici)
    const first = await eng.analyse(c.fen, { depth: 20, multipv: 2 });
    const line = [];
    for (let i = 0; i < c.moves.length && ok; i++) {
      const u = c.moves[i];
      if (i % 2 === 0) {
        const t = new Chess(ch.fen());
        let mv = null;
        try { mv = t.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }); } catch (e) {}
        if (!mv) { ok = false; break; }
        if (!t.isCheckmate()) {
          const l = await eng.analyse(ch.fen(), { depth: 20, multipv: 2 });
          if (l[0].move !== u || !(l[0].mate > 0) || (l[1] && l[1].mate > 0)) { ok = false; console.log(c.name, "mossa", u, "motore:", JSON.stringify(l.map((x) => [x.move, x.mate, x.cp]))); }
        }
      }
      try { ch.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }); } catch (e) { ok = false; }
      line.push(u);
    }
    if (ok && !ch.isCheckmate()) ok = false;
    console.log(c.name, ok ? "OK" : "SCARTATO");
    if (ok) fs.appendFileSync(out, JSON.stringify({ fen: c.fen, moves: c.moves, isMate: true, findDepth: 6, mate: first[0].mate, cp: null, before: 0, classic: c.name, seed: 0 }) + "\n");
  }
  eng.quit();
  process.exit(0);
})();
