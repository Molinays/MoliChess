// Raccoglie i puzzle estratti (jsonl), assegna temi/rating/titolo e scrive src/data/puzzles.ts.
// Uso: node scripts/puzzles-build.cjs <dir con *.jsonl> [target]
"use strict";
const fs = require("fs");
const path = require("path");
const { Chess } = require("chess.js");
const { detectThemes, VAL } = require("./puzzles-themes.cjs");

const dir = process.argv[2];
const TARGET = parseInt(process.argv[3] || "560", 10);
const OUT = path.join(__dirname, "..", "src", "data", "puzzles.ts");

const THEMES = {
  mateIn1: "Matto in 1",
  mateIn2: "Matto in 2",
  mateIn3: "Matto in 3",
  mateIn4: "Matto in 4 o più",
  backRankMate: "Matto del corridoio",
  smotheredMate: "Matto affogato",
  fork: "Forchetta",
  pin: "Inchiodatura",
  skewer: "Infilata",
  discoveredAttack: "Attacco di scoperta",
  doubleCheck: "Scacco doppio",
  hangingPiece: "Pezzo indifeso",
  sacrifice: "Sacrificio",
  deflection: "Deviazione",
  attraction: "Adescamento",
  promotion: "Promozione",
  underPromotion: "Sottopromozione",
  trappedPiece: "Pezzo intrappolato",
  xRay: "Raggi X",
  zwischenzug: "Mossa intermedia",
  clearance: "Sgombero",
  defensiveMove: "Mossa difensiva",
  crushing: "Vantaggio decisivo",
  advantage: "Vantaggio",
  opening: "Apertura",
  middlegame: "Mediogioco",
  endgame: "Finale",
  short: "Breve",
  long: "Lungo",
};
const TITLE_ORDER = [
  ["smotheredMate", "Matto affogato"], ["backRankMate", "Matto del corridoio"],
  ["mateIn1", "Matto in 1"], ["mateIn2", "Matto in 2"], ["mateIn3", "Matto in 3"], ["mateIn4", "Matto in più mosse"],
  ["doubleCheck", "Scacco doppio"], ["underPromotion", "Sottopromozione"], ["fork", "Forchetta"], ["skewer", "Infilata"],
  ["pin", "Inchiodatura"], ["discoveredAttack", "Attacco di scoperta"], ["deflection", "Deviazione"],
  ["attraction", "Adescamento"], ["promotion", "Promozione"], ["sacrifice", "Sacrificio"],
  ["hangingPiece", "Pezzo indifeso"], ["defensiveMove", "Mossa difensiva"],
];
const PIECE_IT = { n: "di cavallo", b: "di alfiere", r: "di torre", q: "di donna", p: "di pedone", k: "di re" };

let rs = 12345;
function rnd() { rs ^= rs << 13; rs >>>= 0; rs ^= rs >>> 17; rs ^= rs << 5; rs >>>= 0; return rs / 4294967296; }

const raw = [];
for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".jsonl"))) {
  for (const line of fs.readFileSync(path.join(dir, f), "utf8").split("\n")) if (line.trim()) raw.push(JSON.parse(line));
}
const seen = new Set();
const items = [];
for (const r of raw) {
  const key = r.fen.split(" ").slice(0, 4).join(" ");
  if (seen.has(key)) continue;
  seen.add(key);
  // nelle linee non di matto, taglia prima di un passo con matto lungo (tecnica, mosse non uniche)
  if (!r.isMate && r.info) {
    const cut = r.info.findIndex((x, k) => k > 0 && x.mate != null && x.mate > 5);
    if (cut > 0) r.moves = r.moves.slice(0, cut * 2 - 1);
  }
  const d = detectThemes(r.fen, r.moves, r);
  if (r.defensive) {
    d.themes = d.themes.filter((t) => t !== "advantage" && t !== "crushing");
    d.themes.unshift("defensiveMove");
  }
  const recapture = !!(r.prevMove && d.firstMove.captured && r.prevMove.slice(2, 4) === d.firstMove.to);
  const first = d.firstMove;
  const quiet = !first.captured && !first.san.includes("+") && !first.san.includes("#") && !first.promotion;
  const check = first.san.includes("+") || first.san.includes("#");
  let diff = (d.solverN - 1) * 1.0 + Math.min(r.findDepth, 18) * 0.12;
  if (quiet) diff += 1.0; else if (check && !first.captured) diff += 0.3;
  if (d.themes.includes("sacrifice")) diff += 0.8;
  if (first.captured && VAL[first.captured] >= VAL[first.piece]) diff -= 0.3;
  if (d.themes.includes("hangingPiece") && d.solverN === 1) diff -= 0.5;
  if (d.themes.includes("advantage")) diff += 0.4;
  if (r.isMate && d.solverN >= 2) diff += 0.3;
  if (r.defensive) diff += recapture ? -0.2 : 0.8;
  diff += (rnd() - 0.5) * 0.6;
  items.push({ r, d, diff, quiet, recapture });
}
console.log("grezzi", raw.length, "unici", items.length);

// selezione: limita i puzzle "una mossa" non di matto, tiene il resto
const groups = { one: [], mate1: [], multi: [], def: [], classic: [] };
for (const it of items) {
  if (it.r.classic) { groups.classic.push(it); continue; }
  if (it.r.defensive) { if (!it.recapture) groups.def.push(it); continue; }
  if (it.d.solverN === 1 && it.r.isMate) groups.mate1.push(it);
  else if (it.d.solverN === 1) groups.one.push(it);
  else groups.multi.push(it);
}
console.log("gruppi", Object.fromEntries(Object.entries(groups).map(([k, v]) => [k, v.length])));
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
// preferisci puzzle "una mossa" con tema riconosciuto o mossa tranquilla
const scoreOne = (it) => (it.quiet ? 2 : 0) - (it.recapture ? 2 : 0) + it.d.themes.filter((t) => !["crushing", "advantage", "short", "opening", "middlegame", "endgame"].includes(t)).length + rnd();
groups.one.sort((a, b) => scoreOne(b) - scoreOne(a));
let sel = groups.classic.concat(shuffle(groups.def).slice(0, Math.round(TARGET * 0.06)));
const multiMax = Math.min(groups.multi.length, Math.round(TARGET * 0.55));
const mate1Max = Math.min(groups.mate1.length, Math.round(TARGET * 0.18));
sel = sel.concat(shuffle(groups.multi).slice(0, multiMax), shuffle(groups.mate1).slice(0, mate1Max));
sel = sel.concat(groups.one.slice(0, Math.max(0, TARGET - sel.length)));
if (sel.length < TARGET) {
  const rest = groups.multi.slice(multiMax).concat(groups.mate1.slice(mate1Max));
  sel = sel.concat(rest.slice(0, TARGET - sel.length));
}

// rating per quantile di difficoltà
sel.sort((a, b) => a.diff - b.diff);
const CDF = [[0, 400], [0.42, 1200], [0.72, 1800], [0.9, 2300], [1, 2800]];
function ratingAt(q) {
  for (let i = 1; i < CDF.length; i++) if (q <= CDF[i][0]) {
    const [q0, r0] = CDF[i - 1], [q1, r1] = CDF[i];
    return r0 + (r1 - r0) * (q - q0) / (q1 - q0);
  }
  return 2800;
}
sel.forEach((it, i) => {
  const q = sel.length > 1 ? i / (sel.length - 1) : 0;
  it.rating = Math.max(400, Math.min(2800, Math.round((ratingAt(q) + (rnd() - 0.5) * 40) / 10) * 10));
});
// ordine finale: per rating
sel.sort((a, b) => a.rating - b.rating);

const lines = sel.map((it, i) => {
  const th = it.d.themes;
  let title;
  for (const [k, t] of TITLE_ORDER) if (th.includes(k)) { title = t; break; }
  if (title === "Forchetta" || title === "Inchiodatura" || title === "Infilata") {
    // pezzo che crea il motivo: prima mossa del risolutore che non sia una cattura semplice
    const p = it.d.firstMove.piece;
    if (title === "Forchetta") title += " " + (PIECE_IT[p] || "");
  }
  if (it.r.classic) title = it.r.classic;
  if (!title) title = th.includes("endgame") ? "Finale" : th.includes("crushing") ? "Vantaggio decisivo" : "Trova la mossa migliore";
  const obj = { id: "p" + String(i + 1).padStart(4, "0"), fen: it.r.fen, moves: it.r.moves, rating: it.rating, themes: th, title: title.trim() };
  return "  " + JSON.stringify(obj) + ",";
});

const header = `// Puzzle tattici generati da partite stockfish-contro-stockfish e verificati con il motore
// (scripts/puzzles-mine.cjs, scripts/puzzles-build.cjs, controllo: scripts/puzzles-verify.cjs).
// Il FEN indica il lato del risolutore; moves alterna risolutore/avversario e finisce col risolutore.
// Nota: l'ultima mossa che dà matto può avere alternative; l'app accetta qualunque mossa che dia matto subito.
import type { Puzzle } from './types';

export const PUZZLE_THEMES: Record<string, string> = {
${Object.entries(THEMES).map(([k, v]) => `  ${k}: '${v.replace(/'/g, "\\'")}',`).join("\n")}
};

export const PUZZLES: Puzzle[] = [
${lines.join("\n")}
];
`;
fs.writeFileSync(OUT, header);

// statistiche
const hist = {};
for (const it of sel) { const b = Math.floor(it.rating / 200) * 200; hist[b] = (hist[b] || 0) + 1; }
const tc = {};
for (const it of sel) for (const t of it.d.themes) tc[t] = (tc[t] || 0) + 1;
console.log("scritti", sel.length, "in", OUT);
console.log("istogramma rating", hist);
console.log("temi", Object.entries(tc).sort((a, b) => b[1] - a[1]));
