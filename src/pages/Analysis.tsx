import { useEffect, useMemo, useState } from 'react';
import { Chess } from 'chess.js';
import { Board, type Arrow } from '../components/Board';
import { EvalBar, Modal, MoveList, NavButtons } from '../components/Widgets';
import { Icon } from '../components/Icon';
import { PIECE_IMG } from '../components/pieces';
import { getAnalysisEngine, type EngineLine } from '../engine/stockfish';
import { describeMotif } from '../engine/review';
import { FILES, START_FEN, formatEval, formatLine, lineToWhiteCp, parseUci, pvToSan, readPgn, sanIt, validateFen } from '../lib/chess';
import { playMoveSound } from '../lib/sound';
import { saveGame, uid, useGames, useSettings, settingsStore } from '../lib/storage';
import { bookContinuations, findOpening } from '../lib/openings';
import { useNav } from '../App';

interface Line { startFen: string; sans: string[]; ucis: string[]; fens: string[] }

function buildLine(startFen: string, sans: string[]): Line {
  const c = new Chess(startFen);
  const l: Line = { startFen: c.fen(), sans: [], ucis: [], fens: [c.fen()] };
  for (const s of sans) {
    try {
      const m = c.move(s);
      l.sans.push(m.san);
      l.ucis.push(m.from + m.to + (m.promotion ?? ''));
      l.fens.push(c.fen());
    } catch {
      break;
    }
  }
  return l;
}

export function Analysis({ fen, pgn, gameId, ply: initialPly }: { fen?: string; pgn?: string; gameId?: string; ply?: number }) {
  const settings = useSettings();
  const games = useGames();
  const nav = useNav();
  const [line, setLine] = useState<Line>(() => {
    const g = gameId ? games.find((x) => x.id === gameId) : null;
    if (g) return buildLine(g.startFen ?? START_FEN, g.moves);
    if (pgn) {
      try { const p = readPgn(pgn); if (p.sans.length) return buildLine(p.startFen, p.sans); } catch { /* */ }
      return buildLine(START_FEN, pgn.split(/\s+/).filter((t) => t && !/^\d+\./.test(t)));
    }
    return buildLine(fen ?? START_FEN, []);
  });
  const [ply, setPly] = useState(initialPly ?? (gameId ? 0 : line.sans.length));
  const [engineOn, setEngineOn] = useState(true);
  const [lines, setLines] = useState<EngineLine[]>([]);
  const [depth, setDepth] = useState(0);
  const [orientation, setOrientation] = useState<'white' | 'black'>('white');
  const [importOpen, setImportOpen] = useState(false);
  const [editor, setEditor] = useState(false);
  const [copied, setCopied] = useState('');

  const cur = line.fens[ply];
  const stm = cur.split(' ')[1] as 'w' | 'b';
  const chess = useMemo(() => new Chess(cur), [cur]);
  const gameOver = chess.isGameOver();

  // motore
  useEffect(() => {
    const eng = getAnalysisEngine();
    eng.stop('analysis');
    setLines([]);
    setDepth(0);
    if (!engineOn || gameOver) return;
    const t = setTimeout(() => {
      eng.analyze(cur, { depth: 24, multipv: settings.analysisLines, tag: 'analysis', onInfo: (ls, d) => { setLines(ls); setDepth(d); } }).catch(() => {});
    }, 60);
    return () => { clearTimeout(t); eng.stop('analysis'); };
  }, [cur, engineOn, settings.analysisLines, gameOver]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).tagName === 'INPUT' || (e.target as HTMLElement).tagName === 'TEXTAREA') return;
      if (e.key === 'ArrowLeft') setPly((p) => Math.max(0, p - 1));
      if (e.key === 'ArrowRight') setPly((p) => Math.min(line.sans.length, p + 1));
      if (e.key === 'f') setOrientation((o) => (o === 'white' ? 'black' : 'white'));
      if (e.key === ' ') { e.preventDefault(); playBest(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const onMove = (uci: string) => {
    const c = new Chess(cur);
    let m;
    try { m = c.move(parseUci(uci)); } catch { return false; }
    playMoveSound(m);
    // se la mossa coincide con quella successiva, avanza; altrimenti tronca e crea una nuova linea
    if (line.ucis[ply] === uci) { setPly(ply + 1); return true; }
    const nl: Line = {
      startFen: line.startFen,
      sans: [...line.sans.slice(0, ply), m.san],
      ucis: [...line.ucis.slice(0, ply), uci],
      fens: [...line.fens.slice(0, ply + 1), c.fen()],
    };
    setLine(nl);
    setPly(ply + 1);
    return true;
  };

  const playBest = () => {
    if (lines[0]?.pv[0]) onMove(lines[0].pv[0]);
  };

  const top = lines[0];
  const whiteCp = top ? lineToWhiteCp(top, stm) : 0;
  const whiteMate = top?.mate !== undefined ? (stm === 'w' ? top.mate : -top.mate) : undefined;
  const arrows: Arrow[] = engineOn
    ? lines.slice(0, 3).map((l, i) => {
        const { from, to } = parseUci(l.pv[0]);
        return { from, to, color: i === 0 ? '#5b8def' : '#8a92a3', opacity: i === 0 ? 0.85 : 0.45, width: i === 0 ? 16 : 11 };
      })
    : [];

  const isStd = line.startFen === START_FEN;
  const opening = isStd ? findOpening(line.sans.slice(0, ply)) : null;
  const book = isStd ? bookContinuations(line.sans.slice(0, ply)).slice(0, 6) : [];
  const lastMove = ply > 0 ? ([line.ucis[ply - 1].slice(0, 2), line.ucis[ply - 1].slice(2, 4)] as [string, string]) : null;

  const pgnText = () => {
    const c = new Chess(line.startFen);
    for (const s of line.sans) c.move(s);
    return c.pgn();
  };
  const copy = (txt: string, what: string) => {
    navigator.clipboard.writeText(txt);
    setCopied(what);
    setTimeout(() => setCopied(''), 1500);
  };

  const saveAsGame = () => {
    const c = new Chess(line.startFen);
    for (const s of line.sans) c.move(s);
    const id = uid();
    saveGame({
      id, date: Date.now(), white: 'Bianco', black: 'Nero', result: '*', termination: 'analisi', pgn: c.pgn(),
      startFen: isStd ? undefined : line.startFen, moves: line.sans, mode: 'analisi', opening: opening?.name,
    });
    nav({ page: 'review', gameId: id });
  };

  if (editor) return <PositionEditor initial={cur} onDone={(f) => { setEditor(false); if (f) { setLine(buildLine(f, [])); setPly(0); } }} />;

  return (
    <div className="game-layout">
      <div className="board-col">
        {engineOn && <EvalBar cp={whiteCp} mate={whiteMate} orientation={orientation} label={gameOver ? (chess.isCheckmate() ? '#' : '½') : undefined} />}
        <div className="board-stack" style={{ paddingTop: 52 }}>
          <Board fen={cur} orientation={orientation} movable="both" onMove={onMove} lastMove={lastMove} arrows={arrows} />
        </div>
      </div>
      <div className="side-panel">
        <div className="side-head">
          <Icon name="analysis" />
          <div className="grow">
            <h3>Analisi</h3>
            <div className="muted small">{opening ? opening.name : isStd ? 'Posizione libera' : 'Da posizione personalizzata'}</div>
          </div>
          <button className="btn icon ghost" title="Gira (F)" onClick={() => setOrientation((o) => (o === 'white' ? 'black' : 'white'))}><Icon name="flip" /></button>
        </div>
        <div className="side-body">
          <div className="row">
            <label className="row small"><input type="checkbox" checked={engineOn} onChange={(e) => setEngineOn(e.target.checked)} /> Stockfish 19</label>
            <span className="muted small">{engineOn && !gameOver ? `profondità ${depth}` : ''}</span>
            <select className="small" style={{ marginLeft: 'auto', padding: '4px 6px' }} value={settings.analysisLines} onChange={(e) => settingsStore.set((s) => ({ ...s, analysisLines: +e.target.value }))}>
              {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n} {n === 1 ? 'linea' : 'linee'}</option>)}
            </select>
          </div>
          {gameOver && <div className="status-box">{chess.isCheckmate() ? 'Scacco matto.' : 'Patta (stallo, ripetizione o materiale insufficiente).'}</div>}
          {engineOn && !gameOver && (
            <div className="col" style={{ gap: 6 }}>
              {lines.map((l) => {
                const sans = pvToSan(cur, l.pv, 14);
                const motif = describeMotif(cur, l.pv[0]);
                return (
                  <div key={l.multipv} className="engine-line" onClick={() => onMove(l.pv[0])} title={motif || 'Gioca la prima mossa'}>
                    <span className="ev mono">{formatEval(l, stm)}</span>
                    <span className="ln">{formatLine(cur, sans, settings.italianNotation)}</span>
                  </div>
                );
              })}
              {!lines.length && <div className="row muted small"><span className="spinner" /> Calcolo…</div>}
            </div>
          )}
          {book.length > 0 && (
            <div>
              <div className="muted small" style={{ marginBottom: 6 }}>TEORIA</div>
              <div className="row wrap" style={{ gap: 6 }}>
                {book.map((b) => (
                  <button key={b.san} className="btn" style={{ padding: '4px 10px' }} title={b.names.join(', ')} onClick={() => {
                    const m = chess.moves({ verbose: true }).find((x) => x.san === b.san);
                    if (m) onMove(m.lan);
                  }}>{sanIt(b.san, settings.italianNotation)} <span className="muted small">{b.count}</span></button>
                ))}
              </div>
            </div>
          )}
          <MoveList moves={line.sans} current={ply} onSelect={setPly} startPly={line.startFen.split(' ')[1] === 'b' ? 1 : 0} />
        </div>
        <div style={{ padding: '10px 16px 0' }}>
          <NavButtons ply={ply} max={line.sans.length} setPly={setPly} extra={<button className="btn icon" title="Gioca la migliore (Spazio)" onClick={playBest} disabled={!lines.length}><Icon name="bolt" /></button>} />
        </div>
        <div className="side-foot">
          <button className="btn" onClick={() => setImportOpen(true)}><Icon name="upload" /> Importa</button>
          <button className="btn" onClick={() => copy(cur, 'FEN')}><Icon name="copy" /> {copied === 'FEN' ? 'Copiato!' : 'FEN'}</button>
          <button className="btn" onClick={() => copy(pgnText(), 'PGN')}><Icon name="copy" /> {copied === 'PGN' ? 'Copiato!' : 'PGN'}</button>
          <button className="btn" onClick={() => setEditor(true)}>Editor</button>
          <button className="btn" onClick={() => { setLine(buildLine(START_FEN, [])); setPly(0); }}>Reset</button>
          <button className="btn primary" onClick={saveAsGame} disabled={!line.sans.length}><Icon name="star" /> Revisione</button>
        </div>
      </div>
      {importOpen && <ImportDialog onClose={() => setImportOpen(false)} onLoad={(l) => { setLine(l); setPly(0); setImportOpen(false); }} />}
    </div>
  );
}

function ImportDialog({ onClose, onLoad }: { onClose: () => void; onLoad: (l: Line) => void }) {
  const [txt, setTxt] = useState('');
  const [err, setErr] = useState('');
  const nav = useNav();
  const load = (andReview: boolean) => {
    const t = txt.trim();
    if (!t) return;
    const fenErr = validateFen(t);
    if (!fenErr) return onLoad(buildLine(t, []));
    if (/^([pnbrqkPNBRQK1-8]+\/){7}/.test(t)) return setErr('FEN non valido: ' + fenErr + '.');
    let g;
    try {
      g = readPgn(t);
    } catch (e) {
      return setErr('PGN o FEN non valido: ' + (e as Error).message + '.');
    }
    const { headers, startFen, sans } = g;
    if (andReview) {
      if (!sans.length) return setErr('Questa partita non ha mosse da rivedere.');
      const id = uid();
      const name = (n: string | undefined, def: string) => (n && n !== '?' ? n : def);
      saveGame({
        id, date: Date.now(), white: name(headers.White, 'Bianco'), black: name(headers.Black, 'Nero'),
        whiteElo: +headers.WhiteElo || undefined, blackElo: +headers.BlackElo || undefined,
        result: (['1-0', '0-1', '1/2-1/2'].includes(headers.Result) ? headers.Result : '*') as '1-0',
        termination: 'importata', pgn: g.pgn, startFen: startFen === START_FEN ? undefined : startFen, moves: sans, mode: 'importata',
      });
      nav({ page: 'review', gameId: id });
      return;
    }
    onLoad(buildLine(startFen, sans));
  };
  return (
    <Modal onClose={onClose} wide>
      <h2>Importa PGN o FEN</h2>
      <p className="muted" style={{ margin: 0 }}>Incolla una partita (PGN, anche da chess.com o lichess) oppure una posizione FEN. Se ci sono più partite si apre la prima.</p>
      <textarea rows={12} value={txt} onChange={(e) => { setTxt(e.target.value); setErr(''); }} placeholder={'[Event "..."]\n1. e4 e5 2. Nf3 ...'} className="mono" />
      {err && <div className="bad small">{err}</div>}
      <div className="row">
        <button className="btn" onClick={() => load(false)}>Apri in analisi</button>
        <button className="btn primary" onClick={() => load(true)}><Icon name="star" /> Revisione partita</button>
        <span className="spacer" />
        <button className="btn ghost" onClick={onClose}>Annulla</button>
      </div>
    </Modal>
  );
}

// ---------- Editor di posizione ----------
function PositionEditor({ initial, onDone }: { initial: string; onDone: (fen: string | null) => void }) {
  const [board, setBoard] = useState<Record<string, string>>(() => {
    const out: Record<string, string> = {};
    initial.split(' ')[0].split('/').forEach((row, ri) => {
      let f = 0;
      for (const ch of row) {
        if (/\d/.test(ch)) f += +ch;
        else { out[FILES[f] + (8 - ri)] = ch; f++; }
      }
    });
    return out;
  });
  const [tool, setTool] = useState('P');
  const [turn, setTurn] = useState<'w' | 'b'>(initial.split(' ')[1] === 'b' ? 'b' : 'w');
  const nav = useNav();

  const placement = () => {
    const rows: string[] = [];
    for (let r = 8; r >= 1; r--) {
      let row = '';
      let empty = 0;
      for (let f = 0; f < 8; f++) {
        const p = board[FILES[f] + r];
        if (!p) empty++;
        else { if (empty) row += empty; empty = 0; row += p; }
      }
      if (empty) row += empty;
      rows.push(row);
    }
    return rows.join('/');
  };
  const castling = () => {
    let c = '';
    if (board.e1 === 'K' && board.h1 === 'R') c += 'K';
    if (board.e1 === 'K' && board.a1 === 'R') c += 'Q';
    if (board.e8 === 'k' && board.h8 === 'r') c += 'k';
    if (board.e8 === 'k' && board.a8 === 'r') c += 'q';
    return c || '-';
  };
  const fen = `${placement()} ${turn} ${castling()} - 0 1`;
  const err = validateFen(fen);
  const pieces = ['K', 'Q', 'R', 'B', 'N', 'P', 'k', 'q', 'r', 'b', 'n', 'p'];
  const img = (p: string) => PIECE_IMG[(p === p.toUpperCase() ? 'w' : 'b') + p.toLowerCase()];

  return (
    <div className="game-layout">
      <div className="board-stack">
        <div
          onPointerDown={(e) => {
            const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
            const x = Math.floor(((e.clientX - r.left) / r.width) * 8);
            const y = Math.floor(((e.clientY - r.top) / r.height) * 8);
            if (x < 0 || x > 7 || y < 0 || y > 7) return;
            const sq = FILES[x] + (8 - y);
            setBoard((b) => {
              const n = { ...b };
              if (tool === 'x' || (e.button === 2) || n[sq] === tool) delete n[sq];
              else n[sq] = tool;
              return n;
            });
          }}
        >
          <Board fen={`${placement()} w - - 0 1`} allowUserArrows={false} />
        </div>
      </div>
      <div className="side-panel" style={{ height: 'auto' }}>
        <div className="side-head"><h3>Editor di posizione</h3></div>
        <div className="side-body">
          <div className="muted small">Scegli un pezzo e clicca sulle case. Clic destro o lo stesso pezzo per togliere.</div>
          <div className="grid" style={{ gridTemplateColumns: 'repeat(6, 1fr)', gap: 4 }}>
            {pieces.map((p) => (
              <button key={p} className={'btn' + (tool === p ? ' sel' : '')} style={{ padding: 4, aspectRatio: '1', backgroundImage: `url("${img(p)}")`, backgroundSize: '80%', backgroundRepeat: 'no-repeat', backgroundPosition: 'center' }} onClick={() => setTool(p)} />
            ))}
          </div>
          <div className="row">
            <button className={'btn grow' + (tool === 'x' ? ' sel' : '')} onClick={() => setTool('x')}><Icon name="trash" /> Gomma</button>
            <button className="btn grow" onClick={() => setBoard({})}>Svuota</button>
            <button className="btn grow" onClick={() => { const b: Record<string, string> = {}; START_FEN.split(' ')[0].split('/').forEach((row, ri) => { let f = 0; for (const ch of row) { if (/\d/.test(ch)) f += +ch; else { b[FILES[f] + (8 - ri)] = ch; f++; } } }); setBoard(b); }}>Iniziale</button>
          </div>
          <div className="field">
            <label>Tratto</label>
            <div className="seg">
              <button className={turn === 'w' ? 'on' : ''} onClick={() => setTurn('w')}>Bianco</button>
              <button className={turn === 'b' ? 'on' : ''} onClick={() => setTurn('b')}>Nero</button>
            </div>
          </div>
          <div className="field"><label>FEN</label><input className="mono small" readOnly value={fen} /></div>
          {err && <div className="bad small">Posizione non valida: {err}</div>}
        </div>
        <div className="side-foot">
          <button className="btn primary" disabled={!!err} onClick={() => onDone(fen)}>Analizza</button>
          <button className="btn" disabled={!!err} onClick={() => { navigator.clipboard.writeText(fen); nav({ page: 'play' }); }} title="Copia il FEN e apri Gioca (incollalo nel campo posizione)">Gioca da qui</button>
          <button className="btn ghost" onClick={() => onDone(null)}>Annulla</button>
        </div>
      </div>
    </div>
  );
}
