import { useEffect, useMemo, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import { Board, type Arrow } from '../components/Board';
import { Icon } from '../components/Icon';
import { LineChart, Stat } from '../components/Widgets';
import { PUZZLES, PUZZLE_THEMES } from '../data/puzzles';
import type { Puzzle } from '../data/types';
import { parseUci, sanIt, uciToSan, winProb, lineToWhiteCp } from '../lib/chess';
import { play, playMoveSound } from '../lib/sound';
import { moveNumber } from '../engine/review';
import { eloUpdate, markActivity, profileStore, useGames, useProfile, useSettings } from '../lib/storage';
import { getAnalysisEngine } from '../engine/stockfish';

type Mode = 'rated' | 'rush' | 'theme' | 'mistakes';
type Status = 'play' | 'ok' | 'ko' | 'done' | 'checking';

export function Puzzles({ mode: initialMode, theme: initialTheme, puzzleId }: { mode?: Mode; theme?: string; puzzleId?: string }) {
  const [mode, setMode] = useState<Mode | null>(initialMode ?? null);
  const [theme, setTheme] = useState<string | undefined>(initialTheme);
  if (!mode) return <PuzzleHome onPick={(m, t) => { setMode(m); setTheme(t); }} />;
  return <PuzzleRunner mode={mode} theme={theme} first={mode === initialMode ? puzzleId : undefined} onExit={() => setMode(null)} />;
}

function PuzzleHome({ onPick }: { onPick: (m: Mode, theme?: string) => void }) {
  const p = useProfile();
  const games = useGames();
  const mistakes = useMemo(() => collectMistakes(games), [games]);
  const themes = useMemo(() => {
    const count: Record<string, number> = {};
    for (const pz of PUZZLES) for (const t of pz.themes) count[t] = (count[t] ?? 0) + 1;
    return Object.entries(count).filter(([t]) => PUZZLE_THEMES[t]).sort((a, b) => b[1] - a[1]);
  }, []);
  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Puzzle</h1>
          <p>{PUZZLES.length} esercizi tattici verificati con Stockfish, dal livello 400 al 2800.</p>
        </div>
      </div>
      <div className="grid c4">
        <Stat label="Rating puzzle" value={p.puzzleRating} />
        <Stat label="Risolti" value={p.puzzlesSolved} sub={`${p.puzzlesFailed} sbagliati`} />
        <Stat label="Precisione" value={p.puzzlesSolved + p.puzzlesFailed ? Math.round((p.puzzlesSolved / (p.puzzlesSolved + p.puzzlesFailed)) * 100) + '%' : '–'} />
        <Stat label="Record Puzzle Rush" value={p.rushBest} />
      </div>
      <div className="grid c3">
        <div className="card click" onClick={() => onPick('rated')}>
          <div className="quick"><div className="qi"><Icon name="puzzle" /></div><div><h3>Puzzle valutati</h3><div className="muted small">Esercizi scelti per il tuo rating. Ogni risultato lo aggiorna.</div></div></div>
        </div>
        <div className="card click" onClick={() => onPick('rush')}>
          <div className="quick"><div className="qi"><Icon name="bolt" /></div><div><h3>Puzzle Rush</h3><div className="muted small">3 minuti, difficoltà crescente, 3 errori e sei fuori.</div></div></div>
        </div>
        <div className="card click" onClick={() => mistakes.length && onPick('mistakes')} style={{ opacity: mistakes.length ? 1 : 0.5 }}>
          <div className="quick"><div className="qi"><Icon name="retry" /></div><div><h3>I tuoi errori</h3><div className="muted small">{mistakes.length ? `${mistakes.length} posizioni dalle tue partite analizzate.` : 'Analizza le tue partite per sbloccare.'}</div></div></div>
        </div>
      </div>
      {p.puzzleHistory.length > 1 && (
        <div className="card">
          <h3>Andamento rating puzzle</h3>
          <LineChart points={p.puzzleHistory.slice(-200)} />
        </div>
      )}
      <div>
        <h2 style={{ marginBottom: 12 }}>Allenamento per tema</h2>
        <div className="grid auto">
          {themes.map(([t, n]) => {
            const st = p.themeStats[t];
            const pct = st && st.ok + st.ko ? Math.round((st.ok / (st.ok + st.ko)) * 100) : null;
            return (
              <div key={t} className="card click" style={{ padding: 14 }} onClick={() => onPick('theme', t)}>
                <div className="row"><b className="grow">{PUZZLE_THEMES[t]}</b><span className="muted small">{n}</span></div>
                {pct !== null && <div className="progress" style={{ marginTop: 8 }}><div style={{ width: pct + '%', background: pct > 70 ? 'var(--good)' : pct > 45 ? 'var(--warn)' : 'var(--bad)' }} /></div>}
                {pct !== null && <div className="muted small" style={{ marginTop: 4 }}>{pct}% di successo</div>}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function collectMistakes(games: ReturnType<typeof useGames>): Puzzle[] {
  const out: Puzzle[] = [];
  for (const g of games) {
    if (!g.review) continue;
    for (const m of g.review.moves) {
      if (g.playerColor && m.color !== g.playerColor) continue;
      if (!['blunder', 'mistake', 'miss'].includes(m.cls) || !m.bestUci) continue;
      out.push({ id: `err-${g.id}-${m.ply}`, fen: m.fenBefore, moves: [m.bestUci], rating: 1000, themes: ['mistakes'], title: `${g.white} – ${g.black}, mossa ${moveNumber(m)}` });
    }
  }
  return out;
}

function pickRated(rating: number, solved: string[], exclude: Set<string>, pool = PUZZLES): Puzzle {
  const solvedSet = new Set(solved);
  for (const width of [100, 200, 350, 600, 3000]) {
    const c = pool.filter((p) => Math.abs(p.rating - rating) <= width && !solvedSet.has(p.id) && !exclude.has(p.id));
    if (c.length) return c[Math.floor(Math.random() * c.length)];
  }
  const c = pool.filter((p) => !exclude.has(p.id));
  return (c.length ? c : pool)[Math.floor(Math.random() * (c.length ? c.length : pool.length))];
}

function PuzzleRunner({ mode, theme, first, onExit }: { mode: Mode; theme?: string; first?: string; onExit: () => void }) {
  const profile = useProfile();
  const settings = useSettings();
  const games = useGames();
  const seen = useRef(new Set<string>());
  const mistakesPool = useMemo(() => collectMistakes(games), [games]);
  const [rush, setRush] = useState<{ score: number; strikes: number; endAt: number; results: boolean[]; level: number } | null>(
    mode === 'rush' ? { score: 0, strikes: 0, endAt: Date.now() + 180000, results: [], level: 400 } : null,
  );
  const rushRef = useRef(rush);
  rushRef.current = rush;
  const [newBest, setNewBest] = useState(false);
  const [now, setNow] = useState(Date.now());
  // risposte e animazioni in arrivo: valgono solo per il puzzle (e il tentativo) in cui sono partite
  const timers = useRef<number[]>([]);
  const attempt = useRef(0);
  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };
  const clearPending = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    attempt.current++;
  };
  useEffect(() => clearPending, []);

  const next = (): Puzzle => {
    let pz: Puzzle;
    if (mode === 'rush') pz = pickRated(rushRef.current?.level ?? 400, [], seen.current);
    else if (mode === 'theme') pz = pickRated(profileStore.value.puzzleRating, profileStore.value.solvedIds, seen.current, PUZZLES.filter((p) => p.themes.includes(theme!)));
    else if (mode === 'mistakes') {
      const left = mistakesPool.filter((p) => !seen.current.has(p.id));
      pz = (left.length ? left : mistakesPool)[0];
    } else pz = pickRated(profileStore.value.puzzleRating, profileStore.value.solvedIds, seen.current);
    seen.current.add(pz.id);
    return pz;
  };

  const [puzzle, setPuzzle] = useState<Puzzle>(() => {
    const pz = PUZZLES.find((p) => p.id === first);
    if (!pz) return next();
    seen.current.add(pz.id);
    return pz;
  });
  const [step, setStep] = useState(0); // indice in moves
  const [fen, setFen] = useState(puzzle.fen);
  const [status, setStatus] = useState<Status>('play');
  const [failed, setFailed] = useState(false);
  const [hintLevel, setHintLevel] = useState(0);
  const [lastMove, setLastMove] = useState<[string, string] | null>(null);
  const [delta, setDelta] = useState<number | null>(null);
  const [showSolution, setShowSolution] = useState(false);
  // il puzzle del giorno si può riaprire: se è già risolto non si conta di nuovo
  const counted = useRef(!!first && profileStore.value.solvedIds.includes(first));

  const solverColor = puzzle.fen.split(' ')[1] as 'w' | 'b';
  const orientation = solverColor === 'w' ? 'white' : 'black';

  const load = (pz: Puzzle) => {
    clearPending();
    setPuzzle(pz);
    setStep(0);
    setFen(pz.fen);
    setStatus('play');
    setFailed(false);
    setHintLevel(0);
    setLastMove(null);
    setDelta(null);
    setShowSolution(false);
    counted.current = false;
  };

  // timer rush
  useEffect(() => {
    if (!rush) return;
    const id = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(id);
  }, [rush]);
  const rushLeft = rush ? Math.max(0, rush.endAt - now) : 0;
  const rushOver = !!rush && (rushLeft <= 0 || rush.strikes >= 3);
  useEffect(() => {
    if (rushOver && rush) {
      play('game-end');
      setNewBest(rush.score > profileStore.value.rushBest);
      if (rush.score > profileStore.value.rushBest) profileStore.set((p) => ({ ...p, rushBest: rush.score }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rushOver]);

  const record = (ok: boolean) => {
    if (counted.current) return;
    counted.current = true;
    markActivity();
    if (mode === 'rush') {
      setRush((r) => r && { ...r, score: r.score + (ok ? 1 : 0), strikes: r.strikes + (ok ? 0 : 1), results: [...r.results, ok], level: r.level + (ok ? 70 : 0) });
      return;
    }
    if (mode === 'mistakes') return;
    profileStore.set((p) => {
      const nr = eloUpdate(p.puzzleRating, puzzle.rating, ok ? 1 : 0, p.puzzlesSolved + p.puzzlesFailed);
      setDelta(nr - p.puzzleRating);
      const ts = { ...p.themeStats };
      for (const t of puzzle.themes) {
        const s = ts[t] ?? { ok: 0, ko: 0 };
        ts[t] = { ok: s.ok + (ok ? 1 : 0), ko: s.ko + (ok ? 0 : 1) };
      }
      return {
        ...p,
        puzzleRating: nr,
        puzzleHistory: [...p.puzzleHistory, { t: Date.now(), r: nr }].slice(-1000),
        puzzlesSolved: p.puzzlesSolved + (ok ? 1 : 0),
        puzzlesFailed: p.puzzlesFailed + (ok ? 0 : 1),
        solvedIds: ok ? [...p.solvedIds, puzzle.id].slice(-3000) : p.solvedIds,
        themeStats: ts,
      };
    });
  };

  const onMove = (uci: string) => {
    if (status !== 'play' || rushOver) return false;
    const c = new Chess(fen);
    let m;
    try { m = c.move(parseUci(uci)); } catch { return false; }
    const expected = puzzle.moves[step];
    const correct = uci === expected || c.isCheckmate();
    if (!correct && mode === 'mistakes') {
      // per gli errori delle partite accettiamo anche alternative quasi equivalenti
      setFen(c.fen());
      setLastMove([m.from, m.to]);
      playMoveSound(m);
      setStatus('checking');
      const run = attempt.current;
      getAnalysisEngine().analyze(c.fen(), { depth: 14 }).then(async (r) => {
        const before = await getAnalysisEngine().analyze(puzzle.fen, { depth: 14 });
        if (run !== attempt.current) return;
        const mover = (cp: number) => (solverColor === 'w' ? winProb(cp) : 1 - winProb(cp));
        const ok = r.lines[0] && before.lines[0] && mover(lineToWhiteCp(before.lines[0], solverColor)) - mover(lineToWhiteCp(r.lines[0], c.turn())) < 0.05;
        if (ok) { setStatus('done'); play('good'); } else { setStatus('ko'); setFailed(true); play('bad'); }
      }).catch(() => { if (run === attempt.current) setStatus('ko'); });
      return true;
    }
    setFen(c.fen());
    setLastMove([m.from, m.to]);
    playMoveSound(m);
    if (!correct) {
      setStatus('ko');
      setFailed(true);
      record(false);
      play('bad');
      if (mode === 'rush') later(() => load(next()), 900);
      return true;
    }
    const nextStep = step + 1;
    if (nextStep >= puzzle.moves.length || c.isCheckmate()) {
      setStatus('done');
      if (!failed) record(true);
      play('good');
      if (mode === 'rush') later(() => load(next()), 600);
      return true;
    }
    setStatus('ok');
    // risposta dell'avversario
    later(() => {
      const reply = puzzle.moves[nextStep];
      const m2 = c.move(parseUci(reply));
      setFen(c.fen());
      setLastMove([m2.from, m2.to]);
      playMoveSound(m2);
      setStep(nextStep + 1);
      setStatus('play');
      setHintLevel(0);
    }, 450);
    return true;
  };

  const retry = () => {
    // torna alla posizione prima dell'errore
    const c = new Chess(puzzle.fen);
    for (let i = 0; i < step; i++) c.move(parseUci(puzzle.moves[i]));
    setFen(c.fen());
    setLastMove(step > 0 ? [puzzle.moves[step - 1].slice(0, 2), puzzle.moves[step - 1].slice(2, 4)] : null);
    setStatus('play');
  };

  const solution = () => {
    clearPending();
    record(false);
    setFailed(true);
    setShowSolution(true);
    setStatus('done');
    // anima la soluzione dal punto corrente
    const c2 = new Chess(puzzle.fen);
    for (let i = 0; i < step; i++) c2.move(parseUci(puzzle.moves[i]));
    const rest = puzzle.moves.slice(step);
    setFen(c2.fen());
    rest.forEach((u, i) => {
      later(() => {
        const m = c2.move(parseUci(u));
        setFen(c2.fen());
        setLastMove([m.from, m.to]);
        playMoveSound(m);
      }, 500 + i * 700);
    });
  };

  const hintArrows: Arrow[] = [];
  const expected = puzzle.moves[step];
  if (status === 'play' && hintLevel >= 2 && expected) hintArrows.push({ from: expected.slice(0, 2), to: expected.slice(2, 4), color: '#7fbf3f' });

  const solutionText = useMemo(() => {
    const c = new Chess(puzzle.fen);
    return puzzle.moves.map((u) => {
      const san = uciToSan(c.fen(), u);
      c.move(parseUci(u));
      return sanIt(san, settings.italianNotation);
    }).join(' ');
  }, [puzzle, settings.italianNotation]);

  const title = mode === 'rush' ? 'Puzzle Rush' : mode === 'theme' ? PUZZLE_THEMES[theme!] ?? 'Tema' : mode === 'mistakes' ? 'I tuoi errori' : 'Puzzle valutati';

  return (
    <div className="game-layout">
      <div className="board-stack" style={{ paddingTop: 52 }}>
        <Board fen={fen} orientation={orientation} movable={status === 'play' && !rushOver ? solverColor : 'none'} onMove={onMove} lastMove={lastMove} arrows={hintArrows} hintSquare={status === 'play' && hintLevel === 1 ? expected?.slice(0, 2) : null} />
      </div>
      <div className="side-panel">
        <div className="side-head">
          <Icon name={mode === 'rush' ? 'bolt' : 'puzzle'} />
          <div className="grow">
            <h3>{title}</h3>
            <div className="muted small">{mode === 'rush' ? `Punteggio ${rush?.score ?? 0} · record ${profile.rushBest}` : `Rating ${profile.puzzleRating}`}</div>
          </div>
          <button className="btn ghost" onClick={onExit}>Esci</button>
        </div>
        <div className="side-body">
          {rush && (
            <div className="col">
              <div className="row">
                <div className="clock running" style={{ fontSize: 28 }}>{Math.floor(rushLeft / 60000)}:{String(Math.floor((rushLeft % 60000) / 1000)).padStart(2, '0')}</div>
                <div className="grow center"><div className="stat-value">{rush.score}</div><div className="muted small">risolti</div></div>
                <div className="row" style={{ gap: 4 }}>{[0, 1, 2].map((i) => <span key={i} style={{ width: 16, height: 16, background: i < rush.strikes ? 'var(--bad)' : 'var(--line2)' }} />)}</div>
              </div>
              <div className="rush-list">{rush.results.map((r, i) => <span key={i} style={{ background: r ? 'var(--good)' : 'var(--bad)', color: '#111' }}>{r ? '✓' : '✕'}</span>)}</div>
            </div>
          )}
          {rushOver ? (
            <div className="col center" style={{ alignItems: 'center', marginTop: 20 }}>
              <Icon name="trophy" size={44} className="accent" />
              <h2>Fine! Punteggio: {rush!.score}</h2>
              {newBest && <div className="good">Nuovo record!</div>}
              <button className="btn primary" onClick={() => { seen.current.clear(); setRush({ score: 0, strikes: 0, endAt: Date.now() + 180000, results: [], level: 400 }); load(pickRated(400, [], new Set())); }}>Gioca ancora</button>
            </div>
          ) : (
            <>
              <div className={'status-box ' + (status === 'done' ? 'ok' : status === 'ko' ? 'ko' : '')}>
                <span className="status-dot" style={{ background: solverColor === 'w' ? '#eef0f4' : '#22252c', border: '1px solid var(--line2)' }} />
                <div className="grow">
                  {status === 'play' && <><b>Tocca al {solverColor === 'w' ? 'Bianco' : 'Nero'}</b><div className="muted small">{step === 0 ? 'Trova la mossa migliore.' : 'Continua: trova la prossima mossa.'}</div></>}
                  {status === 'ok' && <b className="good">Giusto! Continua…</b>}
                  {status === 'checking' && <span className="row"><span className="spinner" /> Controllo…</span>}
                  {status === 'ko' && <><b className="bad">Mossa sbagliata.</b><div className="muted small">Riprova o guarda la soluzione.</div></>}
                  {status === 'done' && <><b className="good">{failed ? 'Soluzione' : 'Risolto!'}</b>{delta !== null && <span className={delta >= 0 ? 'good' : 'bad'}> {delta >= 0 ? '+' : ''}{delta}</span>}</>}
                </div>
              </div>
              <div className="row small muted">
                {mode !== 'mistakes' && <span>Difficoltà <b style={{ color: 'var(--text)' }}>{status === 'done' || status === 'ko' || mode === 'rush' ? puzzle.rating : '?'}</b></span>}
                {puzzle.title && (status === 'done' || mode === 'mistakes') && <span>· {puzzle.title}</span>}
              </div>
              {(status === 'done' || showSolution) && (
                <>
                  <div className="row wrap" style={{ gap: 4 }}>{puzzle.themes.filter((t) => PUZZLE_THEMES[t]).map((t) => <span key={t} className="tag">{PUZZLE_THEMES[t]}</span>)}</div>
                  <div className="small"><span className="muted">Soluzione:</span> <b>{solutionText}</b></div>
                </>
              )}
            </>
          )}
        </div>
        {!rushOver && (
          <div className="side-foot">
            {status === 'play' && mode !== 'rush' && <button className="btn" onClick={() => { setHintLevel((h) => h + 1); if (!failed) { setFailed(true); record(false); } }}><Icon name="hint" /> {hintLevel === 0 ? 'Suggerimento' : 'Mostra mossa'}</button>}
            {status === 'ko' && mode !== 'rush' && <button className="btn" onClick={retry}><Icon name="retry" /> Riprova</button>}
            {(status === 'ko' || status === 'play') && mode !== 'rush' && <button className="btn" onClick={solution}>Soluzione</button>}
            {mode !== 'rush' && <button className={'btn' + (status === 'done' ? ' primary' : '')} style={{ marginLeft: 'auto' }} onClick={() => load(next())}>Prossimo <Icon name="play" size={14} /></button>}
          </div>
        )}
      </div>
    </div>
  );
}
