// Ricontrolla tutti i puzzle di src/data/puzzles.ts: legalità, struttura, mosse migliori del motore.
// Uso: node scripts/puzzles-verify.cjs [--workers N] [--depth D] [--static]
"use strict";
const fs = require("fs");
const path = require("path");
const { fork } = require("child_process");
const { Chess } = require("chess.js");

const FILE = path.join(__dirname, "..", "src", "data", "puzzles.ts");
const args = process.argv.slice(2);
const argVal = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const DEPTH = parseInt(argVal("--depth", "18"), 10);

function load() {
  const src = fs.readFileSync(FILE, "utf8");
  const errors = [];
  if (!src.includes("import type { Puzzle } from './types';")) errors.push("manca import type { Puzzle }");
  const thBlock = src.match(/export const PUZZLE_THEMES: Record<string, string> = \{([\s\S]*?)\n\};/);
  if (!thBlock) errors.push("PUZZLE_THEMES non trovato");
  const themes = new Set(thBlock ? [...thBlock[1].matchAll(/^\s+(\w+):\s*'/gm)].map((m) => m[1]) : []);
  const arr = src.match(/export const PUZZLES: Puzzle\[\] = \[\n([\s\S]*?)\n\];/);
  if (!arr) errors.push("PUZZLES non trovato");
  const puzzles = [];
  for (const line of arr ? arr[1].split("\n") : []) {
    const t = line.trim();
    if (!t) continue;
    try { puzzles.push(JSON.parse(t.replace(/,$/, ""))); } catch (e) { errors.push("riga non valida: " + t.slice(0, 60)); }
  }
  return { puzzles, themes, errors };
}

function staticCheck(puzzles, themes) {
  const errors = [];
  const ids = new Set(), fens = new Set();
  for (const p of puzzles) {
    const tag = p.id || "?";
    if (!p.id || ids.has(p.id)) errors.push(`${tag}: id mancante o duplicato`);
    ids.add(p.id);
    const key = (p.fen || "").split(" ").slice(0, 4).join(" ");
    if (fens.has(key)) errors.push(`${tag}: FEN duplicato`);
    fens.add(key);
    if (!Number.isInteger(p.rating) || p.rating < 400 || p.rating > 2800) errors.push(`${tag}: rating fuori range`);
    if (!Array.isArray(p.themes) || !p.themes.length) errors.push(`${tag}: temi mancanti`);
    for (const t of p.themes || []) if (!themes.has(t)) errors.push(`${tag}: tema sconosciuto ${t}`);
    if (!Array.isArray(p.moves) || p.moves.length % 2 !== 1) { errors.push(`${tag}: numero di mosse non dispari (deve finire col risolutore)`); continue; }
    let ch;
    try { ch = new Chess(p.fen); } catch (e) { errors.push(`${tag}: FEN non valido`); continue; }
    if (ch.isGameOver()) errors.push(`${tag}: posizione iniziale già finita`);
    for (let i = 0; i < p.moves.length; i++) {
      const u = p.moves[i];
      let mv = null;
      try { mv = ch.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u.length > 4 ? u[4] : undefined }); } catch (e) { mv = null; }
      if (!mv) { errors.push(`${tag}: mossa ${i + 1} (${u}) illegale`); break; }
      if (ch.isGameOver() && i < p.moves.length - 1) { errors.push(`${tag}: partita finita prima della fine della soluzione`); break; }
    }
    if ((p.themes || []).some((t) => t.startsWith("mateIn")) && !ch.isCheckmate()) errors.push(`${tag}: tema matto ma la soluzione non dà matto`);
  }
  return errors;
}

async function engineCheck(puzzles) {
  const { createEngine, scoreVal } = require("./puzzles-engine.cjs");
  const eng = createEngine("single");
  await eng.init();
  const errors = [], warnings = [];
  for (const p of puzzles) {
    eng.newGame();
    const ch = new Chess(p.fen);
    for (let i = 0; i < p.moves.length; i++) {
      const u = p.moves[i];
      if (i % 2 === 0) {
        const fen = ch.fen();
        const test = new Chess(fen);
        test.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u.length > 4 ? u[4] : undefined });
        if (!test.isCheckmate()) {
          const lines = await eng.analyse(fen, { depth: DEPTH, multipv: 2 });
          const best = lines[0];
          if (!best) { errors.push(`${p.id}: nessuna analisi`); break; }
          if (best.move !== u) {
            const alt = (await eng.analyse(fen, { depth: DEPTH, multipv: 1, searchmoves: [u] }))[0];
            const sameMate = best.mate != null && alt && alt.mate != null && alt.mate === best.mate;
            const close = alt && best.mate == null && alt.mate == null && best.cp - alt.cp <= 40;
            if (sameMate || close) warnings.push(`${p.id}: mossa ${i + 1} ${u} equivalente alla migliore ${best.move}`);
            else errors.push(`${p.id}: mossa ${i + 1} ${u} non è la migliore (motore: ${best.move} ${best.mate != null ? "#" + best.mate : best.cp}, data: ${alt ? (alt.mate != null ? "#" + alt.mate : alt.cp) : "?"})`);
          }
          const def = (p.themes || []).includes("defensiveMove");
          if (!def && !(best.mate > 0) && !(best.cp >= 150)) warnings.push(`${p.id}: mossa ${i + 1} non chiaramente vincente (${best.cp})`);
          const s = lines[1];
          if (s && i === 0 && scoreVal(best) - scoreVal(s) < 150 && !(best.mate > 0 && !(s.mate > 0))) warnings.push(`${p.id}: prima mossa poco unica (${scoreVal(best)} vs ${scoreVal(s)})`);
        }
      }
      ch.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u.length > 4 ? u[4] : undefined });
    }
  }
  eng.quit();
  return { errors, warnings };
}

async function main() {
  if (process.env.PUZZLE_SHARD) {
    const [k, n] = process.env.PUZZLE_SHARD.split("/").map(Number);
    const { puzzles } = load();
    const mine = puzzles.filter((_, i) => i % n === k);
    const res = await engineCheck(mine);
    process.send(res, () => process.exit(0));
    return;
  }
  const t0 = Date.now();
  const { puzzles, themes, errors } = load();
  errors.push(...staticCheck(puzzles, themes));
  console.log(`Puzzle: ${puzzles.length}, temi definiti: ${themes.size}`);
  console.log(`Controllo statico: ${errors.length} errori`);
  let warnings = [];
  if (!args.includes("--static") && errors.length === 0) {
    const n = parseInt(argVal("--workers", "12"), 10);
    const results = await Promise.all(Array.from({ length: n }, (_, k) => new Promise((res, rej) => {
      const c = fork(__filename, args, { env: { ...process.env, PUZZLE_SHARD: `${k}/${n}` } });
      c.on("message", res);
      c.on("exit", (code) => { if (code) rej(new Error("shard " + k + " exit " + code)); });
    })));
    for (const r of results) { errors.push(...r.errors); warnings.push(...r.warnings); }
    console.log(`Controllo motore (profondità ${DEPTH}): ${errors.length} errori, ${warnings.length} avvisi`);
  }
  for (const w of warnings) console.log("AVVISO " + w);
  for (const e of errors) console.log("ERRORE " + e);
  console.log(`Tempo: ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  process.exit(errors.length ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(1); });
