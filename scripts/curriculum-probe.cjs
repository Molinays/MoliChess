// Uso: node scripts/curriculum-probe.cjs [depth] [multipv] < file con un FEN per riga
'use strict';
const { createEngine } = require('./curriculum-engine.cjs');
const { Chess } = require('chess.js');
(async () => {
  const depth = +(process.argv[2] || 16); const mpv = +(process.argv[3] || 3);
  const lines = require('fs').readFileSync(0, 'utf8').split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
  const e = createEngine(); await e.init(mpv);
  for (const fen of lines) {
    try { new Chess(fen); } catch (err) { console.log('BADFEN', fen, err.message); continue; }
    const p = fen.split(' '); p[1] = p[1] === 'w' ? 'b' : 'w'; p[3] = '-';
    try { if (new Chess(p.join(' ')).inCheck()) { console.log('ILLEGALE (re avversario sotto scacco)', fen); continue; } } catch (e) { /* */ }
    const r = await e.analyse(fen, depth);
    console.log('FEN', fen);
    for (const l of r.lines) {
      const c = new Chess(fen); const san = [];
      for (const m of l.pv.slice(0, 10)) { try { san.push(c.move({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] }).san); } catch { break; } }
      console.log('  ', l.mate !== null ? 'M' + l.mate : l.cp, l.pv.slice(0, 8).join(' '), '|', san.join(' '));
    }
  }
  e.quit();
})();
