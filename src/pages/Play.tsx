import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { addPremove, premoveStillValid, type Premove } from '../lib/premoves';
import { Chess } from 'chess.js';
import { Board, type Arrow } from '../components/Board';
import { EvalBar, Modal, MoveList, NavButtons, PlayerBar } from '../components/Widgets';
import { GameEndModal, kingBadgesFor, reasonText } from '../components/GameEnd';
import { svgSrc } from '../components/art/svg';
import { profileAvatarSrc } from '../lib/avatar';
import { startReview } from '../lib/bgReview';
import { Icon } from '../components/Icon';
import { BOTS, botAvatar, botChat, botMove, moveBudget, customBot, thinkDelay, type Bot } from '../engine/bots';
import { getAnalysisEngine, getBotEngine, getFxEngine } from '../engine/stockfish';
import { isBrilliantLive } from '../engine/review';
import { triggerBrilliant } from '../components/BrilliantFx';
import { START_FEN, lineToWhiteCp, parseUci, pgnName, sanIt, validateFen } from '../lib/chess';
import { play, playMoveSound } from '../lib/sound';
import { dayKey, eloUpdate, markActivity, profileStore, saveGame, settingsStore, uid, useProfile, useSettings, type SavedGame } from '../lib/storage';
import { findOpening } from '../lib/openings';
import { useNav } from '../App';

const TIME_CONTROLS = [
  { id: 'none', label: 'Senza tempo', base: 0, inc: 0 },
  { id: '1+0', label: '1 min', base: 60, inc: 0, cat: 'Bullet' },
  { id: '2+1', label: '2 | 1', base: 120, inc: 1, cat: 'Bullet' },
  { id: '3+0', label: '3 min', base: 180, inc: 0, cat: 'Blitz' },
  { id: '3+2', label: '3 | 2', base: 180, inc: 2, cat: 'Blitz' },
  { id: '5+0', label: '5 min', base: 300, inc: 0, cat: 'Blitz' },
  { id: '10+0', label: '10 min', base: 600, inc: 0, cat: 'Rapid' },
  { id: '15+10', label: '15 | 10', base: 900, inc: 10, cat: 'Rapid' },
  { id: '30+0', label: '30 min', base: 1800, inc: 0, cat: 'Classica' },
];

type Phase = 'setup' | 'playing' | 'over';
type Mode = 'bot' | 'locale';

interface GameState {
  startFen: string;
  fens: string[];
  sans: string[];
  ucis: string[];
}

export function Play({ botId }: { botId?: string }) {
  const settings = useSettings();
  const profile = useProfile();
  const nav = useNav();
  const [phase, setPhase] = useState<Phase>('setup');
  const [mode, setMode] = useState<Mode>('bot');
  const [menu, setMenu] = useState(!botId);
  const suggested = useMemo(() => BOTS.reduce((a, b) => (Math.abs(b.elo - profile.rating) < Math.abs(a.elo - profile.rating) ? b : a)), [profile.rating]);
  const [bot, setBot] = useState<Bot>(BOTS.find((b) => b.id === botId) ?? suggested);
  const [customElo, setCustomElo] = useState(1200);
  const [colorChoice, setColorChoice] = useState<'w' | 'b' | 'r'>('w');
  const [tc, setTc] = useState(TIME_CONTROLS[0]);
  const [allowHints, setAllowHints] = useState(true);
  const [allowUndo, setAllowUndo] = useState(true);
  const [showEval, setShowEval] = useState(false);
  const [startFenInput, setStartFenInput] = useState('');
  const [fenError, setFenError] = useState('');

  const [playerColor, setPlayerColor] = useState<'w' | 'b'>('w');
  const [g, setG] = useState<GameState>({ startFen: START_FEN, fens: [START_FEN], sans: [], ucis: [] });
  const [viewPly, setViewPly] = useState(0);
  const [orientation, setOrientation] = useState<'white' | 'black'>('white');
  const orientationRef = useRef(orientation);
  orientationRef.current = orientation;
  const [clocks, setClocks] = useState<{ w: number; b: number } | null>(null);
  const [result, setResult] = useState<{ result: SavedGame['result']; reason: string; gameId: string; ratingDelta?: number } | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [chat, setChat] = useState<string>('');
  const [thinking, setThinking] = useState(false);
  const [hintArrow, setHintArrow] = useState<Arrow | null>(null);
  const [usedHelp, setUsedHelp] = useState(false);
  const [evalCp, setEvalCp] = useState<{ cp: number; mate?: number }>({ cp: 0 });
  const [confirmResign, setConfirmResign] = useState(false);
  const [premoves, setPremoves] = useState<Premove[]>([]);
  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const gameToken = useRef(0);
  const finishedToken = useRef(-1);
  const lastTick = useRef(0);

  const ply = g.sans.length;
  const fen = g.fens[ply];
  const turn = fen.split(' ')[1] as 'w' | 'b';
  const viewing = viewPly !== ply;
  const shownFen = g.fens[viewPly];

  // ---------- avvio ----------
  const start = () => {
    let sf = START_FEN;
    if (startFenInput.trim()) {
      const err = validateFen(startFenInput.trim());
      if (err) {
        setFenError(err);
        return;
      }
      const c = new Chess(startFenInput.trim());
      if (c.isGameOver()) {
        setFenError('in questa posizione la partita è già finita');
        return;
      }
      sf = c.fen();
    }
    const pc = colorChoice === 'r' ? (Math.random() < 0.5 ? 'w' : 'b') : colorChoice;
    gameToken.current++;
    getBotEngine().stop();
    setPlayerColor(pc);
    setOrientation(mode === 'locale' ? 'white' : pc === 'w' ? 'white' : 'black');
    setG({ startFen: sf, fens: [sf], sans: [], ucis: [] });
    setViewPly(0);
    setClocks(tc.base ? { w: tc.base * 1000, b: tc.base * 1000 } : null);
    setResult(null);
    setShowResult(false);
    setHintArrow(null);
    setUsedHelp(false);
    setPremoves([]);
    setEvalCp({ cp: 0 });
    setPhase('playing');
    lastTick.current = performance.now();
    if (mode === 'bot') setChat(botChat(bot, 'start'));
    play('game-start');
    markActivity();
  };

  // ---------- fine partita ----------
  const finish = useCallback(
    (res: SavedGame['result'], reason: string, state: GameState) => {
      if (finishedToken.current === gameToken.current) return;
      setPhase('over');
      setThinking(false);
      setPremoves([]);
      gameToken.current++;
      finishedToken.current = gameToken.current;
      getBotEngine().stop();
      play('game-end');
      const chess = new Chess(state.startFen);
      for (const s of state.sans) chess.move(s);
      const isBot = mode === 'bot';
      const whiteName = isBot ? (playerColor === 'w' ? settings.playerName.trim() || 'Tu' : bot.name) : 'Bianco';
      const blackName = isBot ? (playerColor === 'b' ? settings.playerName.trim() || 'Tu' : bot.name) : 'Nero';
      chess.setHeader('Event', isBot ? 'Partita contro bot' : 'Partita locale');
      chess.setHeader('Site', 'MoliChess');
      chess.setHeader('Date', dayKey().replace(/-/g, '.'));
      chess.setHeader('White', pgnName(whiteName));
      chess.setHeader('Black', pgnName(blackName));
      chess.setHeader('Result', res);
      if (tc.base) chess.setHeader('TimeControl', `${tc.base}+${tc.inc}`);
      const id = uid();
      let delta: number | undefined;
      if (isBot) {
        const score = res === '1/2-1/2' ? 0.5 : (res === '1-0') === (playerColor === 'w') ? 1 : 0;
        if (state.sans.length >= 4 && !usedHelp && state.startFen === START_FEN) {
          const games = profileStore.value.ratingHistory.length;
          const nr = eloUpdate(profileStore.value.rating, bot.elo, score, games);
          delta = nr - profileStore.value.rating;
          profileStore.set((p) => ({
            ...p,
            rating: nr,
            ratingHistory: [...p.ratingHistory, { t: Date.now(), r: nr }],
            botsBeaten: score === 1 && !p.botsBeaten.includes(bot.id) ? [...p.botsBeaten, bot.id] : p.botsBeaten,
          }));
        }
        setChat(botChat(bot, score === 1 ? 'lose' : score === 0 ? 'win' : 'draw'));
      }
      saveGame({
        id,
        date: Date.now(),
        white: whiteName,
        black: blackName,
        whiteElo: isBot ? (playerColor === 'w' ? profileStore.value.rating : bot.elo) : undefined,
        blackElo: isBot ? (playerColor === 'b' ? profileStore.value.rating : bot.elo) : undefined,
        result: res,
        termination: reason,
        pgn: chess.pgn(),
        startFen: state.startFen !== START_FEN ? state.startFen : undefined,
        moves: state.sans,
        mode,
        playerColor: isBot ? playerColor : undefined,
        botId: isBot ? bot.id : undefined,
        timeControl: tc.id,
        opening: state.startFen === START_FEN ? findOpening(state.sans)?.name : undefined,
      });
      setResult({ result: res, reason, gameId: id, ratingDelta: delta });
      if (state.sans.length >= 2) startReview(id, state.startFen, state.sans, settingsRef.current.reviewDepth);
      // prima i badge sui re, poi la finestra del risultato (come sui siti di scacchi)
      const tk = finishedToken.current;
      setTimeout(() => {
        if (finishedToken.current === tk) setShowResult(true);
      }, 1300);
    },
    [mode, playerColor, bot, settings.playerName, tc, usedHelp],
  );

  const checkEnd = (state: GameState): boolean => {
    const c = new Chess(state.fens[state.fens.length - 1]);
    if (c.isCheckmate()) {
      finish(c.turn() === 'w' ? '0-1' : '1-0', 'scacco matto', state);
      return true;
    }
    if (c.isStalemate()) return finish('1/2-1/2', 'stallo', state), true;
    if (c.isInsufficientMaterial()) return finish('1/2-1/2', 'materiale insufficiente', state), true;
    if (c.isThreefoldRepetition() || repetition(state)) return finish('1/2-1/2', 'triplice ripetizione', state), true;
    if (c.isDrawByFiftyMoves()) return finish('1/2-1/2', 'regola delle 50 mosse', state), true;
    return false;
  };

  // ---------- applica mossa ----------
  const applyMove = (uci: string, by: 'human' | 'bot') => {
    const c = new Chess(g.fens[g.fens.length - 1]);
    let m;
    try {
      m = c.move(parseUci(uci));
    } catch {
      return false;
    }
    const next: GameState = { startFen: g.startFen, fens: [...g.fens, c.fen()], sans: [...g.sans, m.san], ucis: [...g.ucis, uci] };
    setG(next);
    setViewPly(next.sans.length);
    setHintArrow(null);
    playMoveSound(m);
    const cl = clocksRef.current;
    if (cl && tc.inc) {
      // si aggiorna anche il riferimento: il prossimo scatto dell'orologio parte da lì e perderebbe l'incremento
      clocksRef.current = { ...cl, [m.color]: cl[m.color] + tc.inc * 1000 };
      setClocks(clocksRef.current);
    }
    lastTick.current = performance.now();
    if (by === 'bot' && m.san.includes('+') && Math.random() < 0.25) setChat(botChat(bot, 'check'));
    // mossa brillante: esplosione e scritta (solo per le tue mosse contro il bot)
    if (by === 'human' && mode === 'bot' && settingsStore.value.brilliantFx) {
      const fenBefore = g.fens[g.fens.length - 1];
      const to = uci.slice(2, 4);
      const token = gameToken.current;
      isBrilliantLive(getFxEngine(), fenBefore, uci)
        .then((b) => { if (b && token === gameToken.current) triggerBrilliant(to, orientationRef.current); })
        .catch(() => {});
    }
    checkEnd(next);
    return true;
  };
  const applyRef = useRef(applyMove);
  applyRef.current = applyMove;

  const onUserMove = (uci: string) => {
    if (phase !== 'playing' || viewing) return false;
    if (mode === 'bot' && turn !== playerColor) return false;
    return applyMove(uci, 'human');
  };

  // ---------- turno del bot ----------
  useEffect(() => {
    if (phase !== 'playing' || mode !== 'bot' || turn === playerColor) return;
    const token = gameToken.current;
    setThinking(true);
    const t0 = performance.now();
    const history = g.startFen === START_FEN ? g.sans : [];
    const b = g.startFen === START_FEN ? bot : { ...bot, bookDepth: 0 };
    const budget = clocks ? moveBudget(clocks[turn], tc.inc * 1000) : undefined;
    botMove(getBotEngine(), fen, b, history, { startFen: g.startFen, ucis: g.ucis, budget })
      .then((uci) => {
        const wait = Math.max(0, thinkDelay(bot, ply) - (performance.now() - t0));
        const clockWait = clocks && clocks[turn] < 15000 ? 0 : wait;
        setTimeout(() => {
          if (token !== gameToken.current) return;
          setThinking(false);
          applyRef.current(uci, 'bot');
        }, clockWait);
      })
      .catch(() => { if (token === gameToken.current) setThinking(false); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, fen, mode, playerColor]);

  // ---------- premosse ----------
  useEffect(() => {
    if (phase !== 'playing' || mode !== 'bot' || turn !== playerColor || !premoves.length) return;
    const t = setTimeout(() => {
      const [pm, ...rest] = premoves;
      const first = pm.u;
      const c = new Chess(fen);
      const legal = c.moves({ verbose: true }).some((m) => m.from + m.to + (m.promotion ?? '') === first || (m.from + m.to === first.slice(0, 4) && m.promotion === (first[4] ?? 'q')));
      // illegale, o il pezzo che volevi prendere non c'è più: salta tutta la catena
      if (!legal || !premoveStillValid(fen, pm)) {
        setPremoves([]);
        play('illegal');
        return;
      }
      setPremoves(rest);
      applyRef.current(first.length === 4 && c.moves({ verbose: true }).some((m) => m.from + m.to === first && m.promotion) ? first + 'q' : first, 'human');
    }, 60);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fen, phase, premoves]);

  // ---------- orologio ----------
  const clocksRef = useRef(clocks);
  clocksRef.current = clocks;
  useEffect(() => {
    if (phase !== 'playing' || !clocksRef.current || ply === 0) return;
    const id = setInterval(() => {
      const now = performance.now();
      const dt = now - lastTick.current;
      lastTick.current = now;
      const cl = clocksRef.current;
      if (!cl) return;
      const v = cl[turn] - dt;
      if (v <= 0) {
        clearInterval(id);
        const zero = { ...cl, [turn]: 0 };
        clocksRef.current = zero;
        setClocks(zero);
        const loser = turn;
        // se chi resta non ha materiale per dare matto è patta
        const board = new Chess(fen);
        let winnerCanMate = false;
        for (const row of board.board()) for (const p of row) if (p && p.color !== loser && p.type !== 'k') winnerCanMate = true;
        finish(winnerCanMate ? (loser === 'w' ? '0-1' : '1-0') : '1/2-1/2', 'tempo scaduto', g);
        return;
      }
      if (cl[turn] > 10000 && v <= 10000 && (mode === 'locale' || turn === playerColor)) play('low-time');
      const n = { ...cl, [turn]: v };
      clocksRef.current = n;
      setClocks(n);
    }, 100);
    return () => clearInterval(id);
  }, [phase, turn, ply, finish, fen, g, mode, playerColor]);

  // ---------- barra di valutazione (facoltativa) ----------
  useEffect(() => {
    if (!showEval || phase === 'setup') return;
    const eng = getAnalysisEngine();
    eng.stop('eval');
    const f = shownFen;
    const stm = f.split(' ')[1] as 'w' | 'b';
    // a partita finita il motore non dà linee: la barra resterebbe sulla posizione di prima
    const c = new Chess(f);
    if (c.isCheckmate()) return setEvalCp(stm === 'w' ? { cp: -10000, mate: -1 } : { cp: 10000, mate: 1 });
    if (c.isGameOver()) return setEvalCp({ cp: 0 });
    eng.analyze(f, { depth: 14, tag: 'eval' }).then((r) => {
      const l = r.lines[0];
      if (l) setEvalCp({ cp: lineToWhiteCp(l, stm), mate: l.mate !== undefined ? (stm === 'w' ? l.mate : -l.mate) : undefined });
    }).catch(() => {});
  }, [shownFen, showEval, phase]);

  // ---------- tastiera ----------
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).tagName === 'INPUT') return;
      if (e.key === 'ArrowLeft') setViewPly((p) => Math.max(0, p - 1));
      if (e.key === 'ArrowRight') setViewPly((p) => Math.min(ply, p + 1));
      if (e.key === 'f') setOrientation((o) => (o === 'white' ? 'black' : 'white'));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [ply]);

  useEffect(() => () => { gameToken.current++; getBotEngine().stop(); }, []);

  // ---------- azioni ----------
  const fenRef = useRef(fen);
  fenRef.current = fen;
  const hint = async () => {
    if (turn !== playerColor && mode === 'bot') return;
    setUsedHelp(true);
    const r = await getAnalysisEngine().analyze(fen, { depth: 15 }).catch(() => null);
    if (!r || fenRef.current !== fen) return; // nel frattempo si è mosso: la freccia sarebbe della posizione di prima
    const { from, to } = parseUci(r.bestmove);
    setHintArrow({ from, to, color: '#7fbf3f', opacity: 0.9 });
  };

  /** Semimossa a cui porta "Annulla", o -1 se non c'è niente da annullare. */
  const undoTarget = () => {
    if (phase !== 'playing' || !g.sans.length) return -1;
    let n = g.sans.length;
    if (mode === 'bot') {
      // torna all'ultima posizione in cui muovevi tu
      n -= 1;
      while (n > 0 && (g.fens[n].split(' ')[1] as 'w' | 'b') !== playerColor) n--;
      if (n < 0) n = 0;
      if ((g.fens[n].split(' ')[1] as 'w' | 'b') !== playerColor) return -1;
    } else n = Math.max(0, n - 1);
    return n;
  };

  const undo = () => {
    const n = undoTarget();
    if (n < 0) return;
    gameToken.current++;
    getBotEngine().stop();
    setThinking(false);
    setUsedHelp(true);
    const next = { startFen: g.startFen, fens: g.fens.slice(0, n + 1), sans: g.sans.slice(0, n), ucis: g.ucis.slice(0, n) };
    setG(next);
    setViewPly(n);
    setHintArrow(null);
    setPremoves([]);
  };

  const resign = () => {
    setConfirmResign(false);
    const loser = mode === 'bot' ? playerColor : turn;
    finish(loser === 'w' ? '0-1' : '1-0', 'abbandono', g);
  };

  const offerDraw = async () => {
    if (mode === 'locale') return finish('1/2-1/2', 'accordo', g);
    const token = gameToken.current;
    const r = await getAnalysisEngine().analyze(fen, { depth: 12 }).catch(() => null);
    const stm = fen.split(' ')[1] as 'w' | 'b';
    if (!r?.lines[0] || fenRef.current !== fen || gameToken.current !== token) return;
    const cp = lineToWhiteCp(r.lines[0], stm);
    const botCp = playerColor === 'w' ? -cp : cp;
    if (ply >= 30 && botCp < 60) {
      setChat('Accetto la patta.');
      finish('1/2-1/2', 'accordo', g);
    } else setChat(ply < 30 ? 'È ancora presto per la patta, giochiamo!' : 'No grazie, preferisco continuare.');
  };

  const activeBot = bot;
  const isWhiteBottom = orientation === 'white';
  const topColor = isWhiteBottom ? 'b' : 'w';
  const botColor = playerColor === 'w' ? 'b' : 'w';
  const nameOf = (c: 'w' | 'b') => (phase === 'setup' && menu ? (c === botColor ? 'Avversario' : settings.playerName.trim() || 'Tu') : mode === 'locale' ? (c === 'w' ? 'Bianco' : 'Nero') : c === botColor ? activeBot.name : settings.playerName.trim() || 'Tu');
  const eloOf = (c: 'w' | 'b') => (phase === 'setup' && menu && c === botColor ? undefined : mode === 'locale' ? undefined : c === botColor ? activeBot.elo : profile.rating);
  const lastMove = viewPly > 0 ? ([g.ucis[viewPly - 1].slice(0, 2), g.ucis[viewPly - 1].slice(2, 4)] as [string, string]) : null;

  const movable = phase !== 'playing' || viewing ? 'none' : mode === 'locale' ? 'both' : playerColor;
  const myAvatar = profileAvatarSrc(settings.avatar);
  const botAv = svgSrc(botAvatar(activeBot));
  const avatarOf = (c: 'w' | 'b') => (phase === 'setup' && menu ? (c === botColor ? undefined : myAvatar) : mode === 'locale' ? undefined : c === botColor ? botAv : myAvatar);
  const countryOf = (c: 'w' | 'b') => (mode === 'bot' && c !== botColor ? settings.country : undefined);
  const kingBadges = phase === 'over' && result && viewPly === ply ? kingBadgesFor(fen, result.result, result.reason) : [];
  const resultLine = phase === 'over' && result ? { score: result.result === '1/2-1/2' ? '½-½' : result.result, text: (result.result === '1/2-1/2' ? 'Patta ' : result.result === '1-0' ? 'Il Bianco vince ' : 'Il Nero vince ') + reasonText(result.reason) } : null;

  return (
    <div className="game-layout">
      <div className="board-col">
        {showEval && phase !== 'setup' && <EvalBar cp={evalCp.cp} mate={evalCp.mate} orientation={orientation} />}
        <div className="board-stack">
          <PlayerBar
            name={nameOf(topColor)}
            elo={eloOf(topColor)}
            color={topColor}
            fen={shownFen}
            startFen={g.startFen}
            clock={clocks ? clocks[topColor] : null}
            active={phase === 'playing' && turn === topColor}
            avatar={avatarOf(topColor)}
            country={countryOf(topColor)}
            extra={thinking && topColor === botColor ? <span className="spinner" style={{ width: 12, height: 12 }} /> : null}
          />
          <Board
            fen={shownFen}
            orientation={orientation}
            movable={movable}
            onMove={(u) => onUserMove(u)}
            lastMove={lastMove}
            arrows={hintArrow && !viewing ? [hintArrow] : []}
            premoves={mode === 'bot' ? premoves.map((p) => p.u) : []}
            onPremove={mode === 'bot' && settings.premoves ? (u) => { setPremoves((p) => addPremove(fen, p, u)); play('premove'); } : undefined}
            onClearPremoves={() => setPremoves([])}
            kingBadges={kingBadges}
          />
          <PlayerBar
            name={nameOf(topColor === 'w' ? 'b' : 'w')}
            elo={eloOf(topColor === 'w' ? 'b' : 'w')}
            color={topColor === 'w' ? 'b' : 'w'}
            fen={shownFen}
            startFen={g.startFen}
            clock={clocks ? clocks[topColor === 'w' ? 'b' : 'w'] : null}
            active={phase === 'playing' && turn !== topColor}
            avatar={avatarOf(topColor === 'w' ? 'b' : 'w')}
            country={countryOf(topColor === 'w' ? 'b' : 'w')}
          />
        </div>
      </div>

      <div className="side-panel">
        {phase === 'setup' ? (
          <>
            <div className="side-head big-head">
              {!menu && <button className="btn icon ghost" title="Indietro" onClick={() => setMenu(true)}>◀</button>}
              <span className="head-ico"><Icon name="play" /></span>
              <h2>{menu ? 'Gioca a scacchi' : mode === 'bot' ? 'Gioca con un bot' : 'Due giocatori'}</h2>
            </div>
            {menu ? (
              <div className="side-body play-menu">
                <button className="menu-card" onClick={() => nav({ page: 'online' })}>
                  <span className="menu-ico c-online"><Icon name="bolt" size={34} /></span>
                  <span><b>Gioca online</b><small>Trova un avversario del tuo livello, da PC a PC</small></span>
                </button>
                <button className="menu-card" onClick={() => { setMode('bot'); setMenu(false); }}>
                  <img className="menu-img" src={svgSrc(botAvatar(BOTS.find((b) => b.id === 'nucleo')!))} alt="" />
                  <span><b>Gioca con un bot</b><small>Sfida un bot scegliendo la difficoltà, da 100 a 3200</small></span>
                </button>
                <button className="menu-card" onClick={() => { setMode('locale'); setMenu(false); }}>
                  <span className="menu-ico c-friend"><Icon name="flip" size={32} /></span>
                  <span><b>Due giocatori</b><small>Gioca con un amico sulla stessa scacchiera</small></span>
                </button>
                <button className="menu-card" onClick={() => nav({ page: 'puzzles' })}>
                  <span className="menu-ico c-puzzle"><Icon name="puzzle" size={32} /></span>
                  <span><b>Problemi</b><small>Allena la tattica con i puzzle valutati</small></span>
                </button>
                <button className="menu-card" onClick={() => nav({ page: 'archive' })}>
                  <span className="menu-ico c-archive"><Icon name="archive" size={32} /></span>
                  <span><b>Cronologia partite</b><small>Rivedi e analizza le tue partite</small></span>
                </button>
              </div>
            ) : (<>
            <div className="side-body">
              {mode === 'bot' && (
                <>
                  <div className="row">
                    <img className="avatar img" src={botAv} alt="" style={{ width: 64, height: 64 }} draggable={false} />
                    <div className="grow">
                      <div style={{ fontWeight: 700, fontSize: 16 }}>{activeBot.name} <span className="muted">({activeBot.elo})</span></div>
                      <div className="muted small">{activeBot.title} · stile {activeBot.style}</div>
                    </div>
                  </div>
                  <div className="muted small">{activeBot.bio}</div>
                  <div className="bot-grid">
                    {BOTS.map((b) => (
                      <button key={b.id} className={'bot-card' + (bot.id === b.id ? ' on' : '')} onClick={() => setBot(b)}>
                        <img className="avatar img" src={svgSrc(botAvatar(b))} alt="" draggable={false} />
                        <div>
                          <div style={{ fontWeight: 600, fontSize: 13 }}>{b.name}{profile.botsBeaten.includes(b.id) && <span title="Battuto" className="good"> ✓</span>}</div>
                          <div className="muted small">{b.elo}</div>
                        </div>
                      </button>
                    ))}
                    <button className={'bot-card' + (bot.id.startsWith('custom') ? ' on' : '')} onClick={() => setBot(customBot(customElo))}>
                      <img className="avatar img" src={svgSrc(botAvatar(customBot(customElo)))} alt="" draggable={false} />
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 13 }}>Personalizzato</div>
                        <div className="muted small">{customElo}</div>
                      </div>
                    </button>
                  </div>
                  {bot.id.startsWith('custom') && (
                    <div className="field">
                      <label>Elo del bot: {customElo}</label>
                      <input type="range" min={100} max={3200} step={50} value={customElo} onChange={(e) => { setCustomElo(+e.target.value); setBot(customBot(+e.target.value)); }} />
                    </div>
                  )}
                  {suggested.id !== bot.id && <div className="muted small">Consigliato per il tuo livello ({profile.rating}): <a href="#" onClick={(e) => { e.preventDefault(); setBot(suggested); }}>{suggested.name}</a></div>}
                  <div className="field">
                    <label>Colore</label>
                    <div className="seg">
                      <button className={colorChoice === 'w' ? 'on' : ''} onClick={() => setColorChoice('w')}>Bianco</button>
                      <button className={colorChoice === 'r' ? 'on' : ''} onClick={() => setColorChoice('r')}>Casuale</button>
                      <button className={colorChoice === 'b' ? 'on' : ''} onClick={() => setColorChoice('b')}>Nero</button>
                    </div>
                  </div>
                </>
              )}
              <div className="field">
                <label>Cadenza</label>
                <div className="grid c3" style={{ gap: 6 }}>
                  {TIME_CONTROLS.map((t) => (
                    <button key={t.id} className={'btn' + (tc.id === t.id ? ' sel' : '')} onClick={() => setTc(t)} style={{ padding: '8px 6px', fontSize: 13 }}>
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>
              {mode === 'bot' && (
                <div className="col" style={{ gap: 0 }}>
                  <label className="switch"><span>Suggerimenti consentiti</span><input type="checkbox" checked={allowHints} onChange={(e) => setAllowHints(e.target.checked)} /></label>
                  <label className="switch"><span>Annulla mossa consentito</span><input type="checkbox" checked={allowUndo} onChange={(e) => setAllowUndo(e.target.checked)} /></label>
                  <label className="switch"><span>Barra di valutazione</span><input type="checkbox" checked={showEval} onChange={(e) => setShowEval(e.target.checked)} /></label>
                  <div className="muted small" style={{ paddingTop: 8 }}>Le partite in cui usi suggerimenti o annulli non cambiano il tuo rating.</div>
                </div>
              )}
              <div className="field">
                <label>Posizione iniziale (FEN, facoltativo)</label>
                <input value={startFenInput} placeholder="lascia vuoto per la posizione standard" onChange={(e) => { setStartFenInput(e.target.value); setFenError(''); }} />
                {fenError && <span className="bad small">{fenError}</span>}
              </div>
            </div>
            <div className="side-foot">
              <button className="btn primary big full" onClick={start}>
                <Icon name="play" /> Gioca
              </button>
            </div>
            </>)}
          </>
        ) : (
          <>
            <div className="side-head">
              <div className="grow">
                <h3>{mode === 'bot' ? `Contro ${activeBot.name}` : 'Partita a due'}</h3>
                <div className="muted small">{tc.id === 'none' ? 'Senza tempo' : tc.label} · {findOpening(g.sans)?.name ?? (ply ? 'Partita' : 'In attesa della prima mossa')}</div>
              </div>
              <button className="btn icon ghost" title="Gira scacchiera (F)" onClick={() => setOrientation((o) => (o === 'white' ? 'black' : 'white'))}><Icon name="flip" /></button>
            </div>
            {mode === 'bot' && chat && <div className="bot-chat" style={{ margin: '10px 16px 0' }}><b>{activeBot.name}:</b> {chat}</div>}
            <div className="side-body" style={{ padding: '8px 8px' }}>
              <MoveList moves={g.sans} current={viewPly} onSelect={setViewPly} startPly={g.startFen.split(' ')[1] === 'b' ? 1 : 0} result={resultLine} />
            </div>
            <div style={{ padding: '0 16px 10px' }}>
              <NavButtons ply={viewPly} max={ply} setPly={setViewPly} />
            </div>
            <div className="side-foot">
              {phase === 'playing' ? (
                <>
                  {mode === 'bot' && allowHints && <button className="btn" onClick={hint} disabled={turn !== playerColor || viewing}><Icon name="hint" /> Suggerimento</button>}
                  {(mode === 'locale' || allowUndo) && <button className="btn" onClick={undo} disabled={undoTarget() < 0}><Icon name="undo" /> Annulla</button>}
                  <button className="btn" onClick={offerDraw} disabled={ply < 2}><Icon name="draw" /> Patta</button>
                  <button className="btn danger" onClick={() => (settings.confirmResign ? setConfirmResign(true) : resign())}><Icon name="flag" /> Abbandona</button>
                </>
              ) : (
                <>
                  {result && <button className="btn primary" onClick={() => nav({ page: 'review', gameId: result.gameId })}><Icon name="star" /> Revisione</button>}
                  <button className="btn" onClick={start}><Icon name="retry" /> Rivincita</button>
                  <button className="btn" onClick={() => setPhase('setup')}>Nuova</button>
                  {result && <button className="btn" onClick={() => nav({ page: 'analysis', gameId: result.gameId })}><Icon name="analysis" /> Analizza</button>}
                </>
              )}
            </div>
          </>
        )}
      </div>

      {confirmResign && (
        <Modal onClose={() => setConfirmResign(false)}>
          <h2>Abbandonare la partita?</h2>
          <div className="row">
            <button className="btn danger" onClick={resign}>Sì, abbandono</button>
            <button className="btn" onClick={() => setConfirmResign(false)}>Continua a giocare</button>
          </div>
        </Modal>
      )}

      {phase === 'over' && showResult && result && (
        <GameEndModal
          result={result.result as '1-0' | '0-1' | '1/2-1/2'}
          reason={result.reason}
          players={[
            { name: nameOf('w'), avatar: avatarOf('w'), elo: eloOf('w'), color: 'w' },
            { name: nameOf('b'), avatar: avatarOf('b'), elo: eloOf('b'), color: 'b' },
          ]}
          myColor={mode === 'bot' ? playerColor : null}
          ratingAfter={result.ratingDelta !== undefined ? profile.rating : undefined}
          ratingDelta={result.ratingDelta}
          unrated={mode === 'bot' && result.ratingDelta === undefined ? 'Partita non valutata (aiuti usati o troppo corta).' : undefined}
          gameId={result.gameId}
          onReview={() => nav({ page: 'review', gameId: result.gameId })}
          onRematch={start}
          onNew={() => { setShowResult(false); setPhase('setup'); }}
          newLabel={mode === 'bot' ? 'Nuovo avversario' : 'Nuova partita'}
          onClose={() => setShowResult(false)}
        />
      )}
    </div>
  );
}

function repetition(state: GameState): boolean {
  // controllo triplice ripetizione indipendente dalla storia di chess.js
  const key = (f: string) => f.split(' ').slice(0, 4).join(' ');
  const last = key(state.fens[state.fens.length - 1]);
  return state.fens.filter((f) => key(f) === last).length >= 3;
}

export { sanIt };
