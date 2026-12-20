// Piccolo wrapper sincrono-a-promesse attorno a stockfish (lite-single) per gli script del percorso.
'use strict';
function createEngine() {
  let resolver = null;
  let infos = {};
  const sf = require('stockfish')('lite-single', (line) => {
    if (typeof line !== 'string') return;
    if (line.startsWith('info') && line.includes(' pv ')) {
      const mp = /multipv (\d+)/.exec(line);
      const k = mp ? +mp[1] : 1;
      const d = /depth (\d+)/.exec(line);
      const cp = /score cp (-?\d+)/.exec(line);
      const mate = /score mate (-?\d+)/.exec(line);
      const bound = / (lowerbound|upperbound)/.test(line);
      if (bound) return;
      const pv = line.split(' pv ')[1].trim().split(/\s+/);
      infos[k] = { depth: d ? +d[1] : 0, cp: cp ? +cp[1] : null, mate: mate ? +mate[1] : null, pv };
    } else if (line.startsWith('bestmove')) {
      const r = resolver; resolver = null;
      const best = line.split(/\s+/)[1];
      const res = { best, lines: Object.keys(infos).sort((a, b) => a - b).map((k) => infos[k]) };
      infos = {};
      if (r) r(res);
    } else if (line === 'readyok' || line === 'uciok') {
      const r = resolver; resolver = null; if (r) r(line);
    }
  });
  const send = (c) => sf.processCommand(c);
  const wait = (cmd) => new Promise((res) => { resolver = res; send(cmd); });
  return {
    async init(multipv = 1) { await wait('uci'); send('setoption name Hash value 64'); send('setoption name MultiPV value ' + multipv); await wait('isready'); },
    async setMultiPV(n) { send('setoption name MultiPV value ' + n); await wait('isready'); },
    async analyse(fen, depth = 16, moves = []) {
      send('ucinewgame');
      await wait('isready');
      send('position fen ' + fen + (moves.length ? ' moves ' + moves.join(' ') : ''));
      return wait('go depth ' + depth);
    },
    quit() { sf.terminate(); },
  };
}
// punteggio in centipedoni dal punto di vista del lato al tratto (matto = +-100000 - distanza)
function scoreOf(l) {
  if (!l) return null;
  if (l.mate !== null) return l.mate > 0 ? 100000 - l.mate : -100000 - l.mate;
  return l.cp;
}
module.exports = { createEngine, scoreOf };
