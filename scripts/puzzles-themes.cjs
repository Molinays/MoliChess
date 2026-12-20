// Riconoscimento automatico dei temi tattici di un puzzle (euristiche basate su chess.js).
"use strict";
const { Chess } = require("chess.js");

const VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };
const FILES = "abcdefgh";
const sqXY = (s) => [FILES.indexOf(s[0]), parseInt(s[1], 10) - 1];
const xySq = (x, y) => FILES[x] + (y + 1);
const onB = (x, y) => x >= 0 && x < 8 && y >= 0 && y < 8;

function pieceAt(ch, s) { return ch.get(s) || null; }

const DIRS = {
  b: [[1, 1], [1, -1], [-1, 1], [-1, -1]],
  r: [[1, 0], [-1, 0], [0, 1], [0, -1]],
};
DIRS.q = DIRS.b.concat(DIRS.r);
const KN = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
const KG = DIRS.q;

// caselle attaccate dal pezzo in `s`
function attacksFrom(ch, s) {
  const p = pieceAt(ch, s);
  if (!p) return [];
  const [x, y] = sqXY(s);
  const out = [];
  if (p.type === "n" || p.type === "k") {
    for (const [dx, dy] of p.type === "n" ? KN : KG) if (onB(x + dx, y + dy)) out.push(xySq(x + dx, y + dy));
  } else if (p.type === "p") {
    const dy = p.color === "w" ? 1 : -1;
    for (const dx of [-1, 1]) if (onB(x + dx, y + dy)) out.push(xySq(x + dx, y + dy));
  } else {
    for (const [dx, dy] of DIRS[p.type]) {
      let cx = x + dx, cy = y + dy;
      while (onB(cx, cy)) { const s2 = xySq(cx, cy); out.push(s2); if (pieceAt(ch, s2)) break; cx += dx; cy += dy; }
    }
  }
  return out;
}
// raggi del pezzo lungo: [primo pezzo incontrato, secondo pezzo dietro]
function rays(ch, s) {
  const p = pieceAt(ch, s);
  if (!p || !DIRS[p.type]) return [];
  const [x, y] = sqXY(s);
  const res = [];
  for (const [dx, dy] of DIRS[p.type]) {
    let cx = x + dx, cy = y + dy, first = null;
    while (onB(cx, cy)) {
      const s2 = xySq(cx, cy);
      if (pieceAt(ch, s2)) { if (!first) first = s2; else { res.push([first, s2]); break; } }
      cx += dx; cy += dy;
    }
  }
  return res;
}
function kingSq(ch, color) {
  for (const row of ch.board()) for (const c of row) if (c && c.type === "k" && c.color === color) return c.square;
  return null;
}
function material(ch, color) {
  let m = 0;
  for (const row of ch.board()) for (const c of row) if (c && c.type !== "k") m += (c.color === color ? 1 : -1) * VAL[c.type];
  return m;
}
const opp = (c) => (c === "w" ? "b" : "w");
function defended(ch, s, color) { return ch.attackers(s, color).length > 0; }
function play(ch, u) { return ch.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u.length > 4 ? u[4] : undefined }); }

function detectThemes(fen, moves, meta) {
  const themes = new Set();
  const ch = new Chess(fen);
  const me = ch.turn(), them = opp(me);
  const startMat = material(ch, me);
  const solverN = (moves.length + 1) / 2;
  const fullmove = parseInt(fen.split(" ")[5], 10);
  let minPieces = 99;
  const positions = []; // [fen prima della mossa]
  const played = [];
  let sacrifice = false;
  for (let i = 0; i < moves.length; i++) {
    positions.push(ch.fen());
    const before = new Chess(ch.fen());
    const mv = play(ch, moves[i]);
    played.push(mv);
    if (i % 2 === 1) {
      // dopo la risposta avversaria: il risolutore ha meno materiale di prima?
      if (material(ch, me) <= startMat - 2) sacrifice = true;
      continue;
    }
    // --- mosse del risolutore ---
    if (mv.promotion) { themes.add("promotion"); if (mv.promotion !== "q") themes.add("underPromotion"); }
    const kTh = kingSq(ch, them);
    if (ch.inCheck() && ch.attackers(kTh, me).length >= 2) themes.add("doubleCheck");
    // scoperta: un altro pezzo del risolutore ora attacca re o pezzo di valore passando dalla casa lasciata
    for (const row of ch.board()) for (const c of row) {
      if (!c || c.color !== me || c.square === mv.to || !DIRS[c.type]) continue;
      const nowAtt = attacksFrom(ch, c.square);
      const wasAtt = new Set(attacksFrom(before, c.square));
      if (!nowAtt.includes(mv.from)) continue;
      for (const t of nowAtt) {
        if (wasAtt.has(t)) continue;
        const tp = pieceAt(ch, t);
        if (tp && tp.color === them && (tp.type === "k" || VAL[tp.type] >= 3)) {
          // deve servire: scacco, oppure il bersaglio viene catturato dopo
          const later = moves.slice(i + 2).filter((_, j) => j % 2 === 0).some((u) => u.slice(2, 4) === t);
          if (tp.type === "k" || later) themes.add("discoveredAttack");
        }
      }
    }
    // forchetta: il pezzo mosso attacca 2+ bersagli (re, pezzi di valore maggiore o indifesi)
    const movedVal = VAL[mv.piece];
    if (!ch.isCheckmate()) {
      const targets = attacksFrom(ch, mv.to).filter((t) => {
        const tp = pieceAt(ch, t);
        if (!tp || tp.color !== them) return false;
        if (tp.type === "k") return true;
        if (tp.type === "p") return false;
        return VAL[tp.type] > movedVal || !defended(ch, t, them);
      });
      if (targets.length >= 2 && mv.piece !== "k") {
        const later = moves.slice(i + 2).filter((_, j) => j % 2 === 0);
        const isLast = i === moves.length - 1;
        if (isLast || later.some((u) => u.slice(0, 2) === mv.to && targets.includes(u.slice(2, 4)))) themes.add("fork");
      }
    }
    // inchiodatura / infilata creata dal pezzo lungo mosso
    for (const [a, b] of rays(ch, mv.to)) {
      const pa = pieceAt(ch, a), pb = pieceAt(ch, b);
      if (pa.color !== them || pb.color !== them) continue;
      const later = moves.slice(i + 2).filter((_, j) => j % 2 === 0).map((u) => u.slice(2, 4));
      if (pa.type === "k" || (VAL[pa.type] > VAL[pb.type] && VAL[pb.type] >= 3 && !defended(ch, b, them))) {
        if (later.includes(b) || (pa.type === "k" && i === moves.length - 1 && !ch.isCheckmate() && VAL[pb.type] >= 5)) themes.add("skewer");
      } else if (VAL[pb.type] > VAL[pa.type] && pa.type !== "p") {
        if (later.includes(a) || (pb.type === "k" && (later.length > 0 || (i === moves.length - 1 && !ch.isCheckmate() && VAL[pa.type] >= 3)))) themes.add("pin");
      }
    }
    // pezzo indifeso: prima mossa cattura un pezzo non difeso
    if (i === 0 && mv.captured && mv.captured !== "p" && !defended(before, mv.to, them)) themes.add("hangingPiece");
    // deviazione: la risposta precedente ha spostato un difensore (non il re) dalla casa che ora catturiamo/mattiamo
    if (i >= 2) {
      const prevOpp = played[i - 1];
      const prevFen = new Chess(positions[i - 1]);
      if (prevOpp.piece !== "k" && (mv.captured || ch.isCheckmate()) && prevOpp.to === played[i - 2].to) {
        if (attacksFrom(prevFen, prevOpp.from).includes(mv.to)) themes.add("deflection");
      }
      // adescamento: il re avversario cattura il nostro pezzo sacrificato
      if (prevOpp.piece === "k" && prevOpp.captured && prevOpp.to === played[i - 2].to) themes.add("attraction");
    }
    let pc = 0;
    for (const row of ch.board()) for (const c of row) if (c && c.type !== "k" && c.type !== "p") pc++;
    minPieces = Math.min(minPieces, pc);
  }
  if (sacrifice) themes.add("sacrifice");
  // matti
  if (ch.isCheckmate()) {
    themes.add(solverN >= 4 ? "mateIn4" : "mateIn" + solverN);
    const last = played[played.length - 1];
    const kS = kingSq(ch, them);
    const [kx, ky] = sqXY(kS);
    const neigh = KG.map(([dx, dy]) => [kx + dx, ky + dy]).filter(([x, y]) => onB(x, y)).map(([x, y]) => xySq(x, y));
    if (last.piece === "n" && neigh.every((s) => { const p = pieceAt(ch, s); return p && p.color === them; })) themes.add("smotheredMate");
    const backRank = them === "w" ? 0 : 7;
    const fwd = them === "w" ? 1 : -1;
    if (ky === backRank && (last.piece === "r" || last.piece === "q") && sqXY(last.to)[1] === backRank) {
      const front = [-1, 0, 1].map((dx) => [kx + dx, ky + fwd]).filter(([x, y]) => onB(x, y)).map(([x, y]) => xySq(x, y));
      if (front.every((s) => { const p = pieceAt(ch, s); return p && p.color === them; })) themes.add("backRankMate");
    }
  }
  // fase della partita
  let pcStart = 0;
  for (const row of new Chess(fen).board()) for (const c of row) if (c && c.type !== "k" && c.type !== "p") pcStart++;
  if (pcStart <= 4) themes.add("endgame");
  else if (fullmove <= 12) themes.add("opening");
  else themes.add("middlegame");
  // valutazione
  if (!ch.isCheckmate()) {
    if (meta && meta.cp != null && meta.cp < 600) themes.add("advantage");
    else themes.add("crushing");
    // pezzo intrappolato: grande guadagno di materiale senza cattura nella prima mossa e nessuno scacco
  }
  themes.add(solverN <= 2 ? "short" : "long");
  return { themes: [...themes], solverN, firstMove: played[0], gain: material(ch, me) - startMat, minPieces };
}

module.exports = { detectThemes, material, VAL };
