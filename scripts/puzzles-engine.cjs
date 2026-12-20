// Piccolo wrapper Promise-based attorno a stockfish (UCI) per gli script dei puzzle.
"use strict";

function createEngine(flavor) {
  let resolver = null;
  let lines = {};
  let hist = [];
  let readyResolve = null;
  const sf = require("stockfish")(flavor || "lite-single", (line) => {
    if (typeof line !== "string") return;
    if (line === "readyok" && readyResolve) { const r = readyResolve; readyResolve = null; r(); return; }
    if (line.startsWith("info ") && line.includes(" pv ") && line.includes(" score ")) {
      const t = line.split(" ");
      const g = (k) => { const i = t.indexOf(k); return i >= 0 ? t[i + 1] : null; };
      const mpv = parseInt(g("multipv") || "1", 10);
      const depth = parseInt(g("depth"), 10);
      const si = t.indexOf("score");
      const kind = t[si + 1];
      const val = parseInt(t[si + 2], 10);
      if (t[si + 3] === "lowerbound" || t[si + 3] === "upperbound") return;
      const pv = t.slice(t.indexOf("pv") + 1);
      if (mpv === 1) hist[depth] = pv[0];
      lines[mpv] = { depth, mate: kind === "mate" ? val : null, cp: kind === "cp" ? val : null, pv, move: pv[0] };
      return;
    }
    if (line.startsWith("bestmove")) {
      const r = resolver; resolver = null;
      const out = Object.keys(lines).map(Number).sort((a, b) => a - b).map((k) => lines[k]);
      out.hist = hist; // mossa migliore (multipv 1) per ogni profondità
      lines = {}; hist = [];
      if (r) r(out);
    }
  });
  const send = (c) => sf.processCommand(c);
  const ready = () => new Promise((res) => { readyResolve = res; send("isready"); });
  let curMpv = -1, curSkill = -1;
  return {
    async init() { send("uci"); send("setoption name Hash value 32"); await ready(); },
    // Ritorna array di linee (ordinate per multipv): {move, mate, cp, pv, depth} dal punto di vista del lato al tratto.
    async analyse(fen, opts) {
      const mpv = opts.multipv || 1;
      const skill = opts.skill == null ? 20 : opts.skill;
      if (mpv !== curMpv) { send("setoption name MultiPV value " + mpv); curMpv = mpv; }
      if (skill !== curSkill) { send("setoption name Skill Level value " + skill); curSkill = skill; }
      await ready();
      lines = {}; hist = [];
      return new Promise((res) => {
        resolver = res;
        send("position fen " + fen);
        const sm = opts.searchmoves ? " searchmoves " + opts.searchmoves.join(" ") : "";
        if (opts.nodes) send("go nodes " + opts.nodes + sm);
        else if (opts.movetime) send("go movetime " + opts.movetime);
        else send("go depth " + (opts.depth || 12) + sm);
      });
    },
    newGame() { send("ucinewgame"); },
    quit() { try { sf.terminate(); } catch (e) {} },
  };
}

// Valore numerico comparabile di una linea (mate -> grande).
function scoreVal(l) {
  if (!l) return -100000;
  if (l.mate != null) return l.mate > 0 ? 100000 - l.mate * 100 : -100000 - l.mate * 100;
  return l.cp;
}

module.exports = { createEngine, scoreVal };
