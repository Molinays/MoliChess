import { useEffect, useRef, useState } from 'react';
import { getAnalysisEngine, getFxEngine } from '../engine/stockfish';
import { isBrilliantLive } from '../engine/review';
import { triggerBrilliant } from '../components/BrilliantFx';
import { addPremove, premoveStillValid, type Premove } from '../lib/premoves';
import { Chess } from 'chess.js';
import { Board, type Arrow } from '../components/Board';
import { MoveList, NavButtons, PlayerBar } from '../components/Widgets';
import { GameEndModal, kingBadgesFor, reasonText, type Termination } from '../components/GameEnd';
import { Icon } from '../components/Icon';
import { Flag } from '../components/Flag';
import { START_FEN, formatEval, parseUci, sanIt } from '../lib/chess';
import { recordOnline, settleExpired, tcParse } from '../online/record';
import { play, playMoveSound } from '../lib/sound';
import { gamesStore, markActivity, profileStore, settingsStore, uid, useProfile, useSettings } from '../lib/storage';
import { avatarThumb, profileAvatarSrc, safeRemoteAvatar } from '../lib/avatar';
import { findOpening } from '../lib/openings';
import { Matchmaker, startReconnect, type MatchFound, type SearchStatus } from '../online/matchmaker';
import { NetHub, PROTOCOL, cleanName, type SeekInfo } from '../online/net';
import { REJOIN_MS, clearActive, fromHex, loadActive, saveActive, toHex, type ActiveGame } from '../online/active';
import { Session, type GameMsg } from '../online/session';
import { useNav } from '../App';

const TCS = [
  { id: '1+0', label: '1 min', cat: 'Bullet' },
  { id: '2+1', label: '2 | 1', cat: 'Bullet' },
  { id: '3+0', label: '3 min', cat: 'Blitz' },
  { id: '3+2', label: '3 | 2', cat: 'Blitz' },
  { id: '5+0', label: '5 min', cat: 'Blitz' },
  { id: '10+0', label: '10 min', cat: 'Rapid' },
  { id: '15+10', label: '15 | 10', cat: 'Rapid' },
  { id: '30+0', label: '30 min', cat: 'Classica' },
];
const tcLabel = (id: string) => TCS.find((t) => t.id === id)?.label ?? id;

type Phase = 'lobby' | 'searching' | 'found' | 'playing' | 'over';

interface Opp {
  name: string;
  elo: number;
  avatar?: string;
  thumb?: string; // miniatura arrivata con l'annuncio: si vede subito, finché non arriva la foto intera
  country?: string;
}

/** Foto dell'avversario da mostrare: quella intera se è arrivata, altrimenti la miniatura. */
const oppPicture = (o: Opp) => profileAvatarSrc(o.avatar?.startsWith('data:') ? o.avatar : o.thumb ?? o.avatar);
const AVATAR_CHUNK = 12000;
const HELLO_AVATAR_MAX = 40000; // oltre questa lunghezza l'immagine va a pezzi (GIF)

interface Game {
  id: string;
  myColor: 'w' | 'b';
  tc: string;
  fens: string[];
  sans: string[];
  ucis: string[];
}

export function Online() {
  const settings = useSettings();
  const profile = useProfile();
  const nav = useNav();
  const [phase, setPhase] = useState<Phase>('lobby');
  const [tc, setTc] = useState('5+0');
  const [useNet, setUseNet] = useState(true);
  const [useLan, setUseLan] = useState(true);
  const [code, setCode] = useState('');
  const [status, setStatus] = useState<SearchStatus | null>(null);
  const [opp, setOpp] = useState<Opp | null>(null);
  const [ping, setPing] = useState<number | null>(null);
  const [g, setG] = useState<Game | null>(null);
  const [viewPly, setViewPly] = useState(0);
  const [clocks, setClocks] = useState<{ w: number; b: number } | null>(null);
  const [premoves, setPremoves] = useState<Premove[]>([]);
  const [result, setResult] = useState<{ result: '1-0' | '0-1' | '1/2-1/2'; reason: Termination; gameId: string; delta?: number } | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [drawOffer, setDrawOffer] = useState<'none' | 'sent' | 'received'>('none');
  const [rematch, setRematch] = useState<'none' | 'sent' | 'received' | 'declined'>('none');
  const [disconnected, setDisconnected] = useState<number | null>(null); // istante della disconnessione
  const [countdown, setCountdown] = useState(0);
  const [confirmResign, setConfirmResign] = useState(false);
  const [now, setNow] = useState(Date.now());

  const mm = useRef<Matchmaker | null>(null);
  const match = useRef<MatchFound | null>(null);
  const sess = useRef<Session | null>(null);
  const gRef = useRef(g);
  gRef.current = g;
  const clocksRef = useRef(clocks);
  clocksRef.current = clocks;
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const lastTick = useRef(performance.now());
  const stopReconnect = useRef<(() => void) | null>(null);
  const oppRef = useRef(opp);
  oppRef.current = opp;
  const finishedId = useRef('');
  /** stretta di mano dopo l'abbinamento: si entra in partita solo se entrambi hanno confermato */
  const handshake = useRef<{ hello: boolean; timer: number; startTimer?: number } | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  /** modalità nascosta (Ctrl+Alt+Shift): suggerimenti del motore durante la partita */
  const [assist, setAssist] = useState(false);
  const assisted = useRef(false); // la partita ha avuto aiuti: non vale per il rating
  const [tips, setTips] = useState<{ san: string; ev: string; arrows: Arrow[] } | null>(null);
  /** stai rientrando in una partita dopo aver chiuso l'app */
  const rejoining = useRef(false);
  const [rejoinUi, setRejoinUi] = useState(false);
  const flags = useRef({ net: useNet, lan: useLan });
  const alive = useRef(true); // false dopo l'uscita dalla pagina: nessun timer deve far ripartire una ricerca
  const preparing = useRef(false);
  /** orologi all'inizio del turno in corso: chi muove non può averne di più di così (più l'incremento) */
  const turnStart = useRef({ w: 0, b: 0 });
  /** semimossa in cui ho offerto la patta (null = nessuna offerta valida) */
  const drawSentAt = useRef<number | null>(null);
  const rematchSent = useRef(false);
  /** ultima parola detta a fine partita: se la connessione era caduta si ripete quando torna */
  const lastWord = useRef<GameMsg | null>(null);
  flags.current = { net: useNet, lan: useLan };

  // ---------- ricerca ----------
  const search = async () => {
    if (preparing.current) return; // doppio clic: due ricerche insieme si troverebbero a vicenda
    preparing.current = true;
    const s = settingsStore.value;
    const thumb = await avatarThumb(s.avatar);
    preparing.current = false;
    if (!alive.current) return;
    const me: SeekInfo = {
      name: s.playerName.trim() || 'Giocatore',
      elo: profileStore.value.onlineRating,
      avatar: s.avatar.startsWith('data:') ? 'default' : s.avatar,
      thumb,
      country: s.country,
      tc,
      code: code.trim() ? code.trim().toUpperCase() : undefined,
      started: Date.now(),
      v: PROTOCOL,
    };
    const relays = s.relays.split(/\s+/).map((r) => r.trim()).filter((r) => /^wss:\/\//.test(r));
    if (!flags.current.net && !flags.current.lan) return;
    setPhase('searching');
    setStatus(null);
    match.current = null;
    const m = new Matchmaker(me, relays, {
      net: flags.current.net,
      lan: flags.current.lan,
      onStatus: setStatus,
      onMatch: (f) => onMatched(f),
    });
    mm.current = m;
    void m.start();
  };

  const cancelSearch = () => {
    mm.current?.cancel();
    mm.current = null;
    setNotice(null);
    setPhase('lobby');
  };

  /** L'abbinamento non è stato confermato da entrambi: chiude tutto e torna subito in ricerca. */
  const abortMatch = (why: string) => {
    const h = handshake.current;
    if (h) {
      clearTimeout(h.timer);
      if (h.startTimer) clearTimeout(h.startTimer);
    }
    handshake.current = null;
    sess.current?.close();
    sess.current = null;
    const f = match.current;
    match.current = null;
    if (f) setTimeout(() => f.hub.close(), 800);
    if (!alive.current) return;
    setOpp(null);
    setPing(null);
    setNotice(why + ' Torno in ricerca…');
    searchRef.current();
  };
  const searchRef = useRef(search);
  searchRef.current = search;

  /** Immagine grande (GIF): si manda a pezzi subito dopo il saluto, senza bloccare niente. */
  const sendAvatar = (se: Session) => {
    const av = settingsStore.value.avatar;
    if (se.relayed || av.length < HELLO_AVATAR_MAX || !av.startsWith('data:image/')) return; // dai relay resta la miniatura
    const n = Math.ceil(av.length / AVATAR_CHUNK);
    for (let i = 0; i < n; i++) se.send({ t: 'avatar', n, i, d: av.slice(i * AVATAR_CHUNK, (i + 1) * AVATAR_CHUNK) });
  };
  const avatarParts = useRef<{ n: number; parts: string[]; got: number } | null>(null);

  const wireSession = (se: Session) => {
    sess.current = se;
    se.onPing = (p) => setPing(p);
    se.onMsg = (m) => onMsgRef.current(m);
    se.onDrop = () => onDropRef.current();
  };

  const onMatched = (f: MatchFound) => {
    match.current = f;
    mm.current = null;
    const se = new Session(f.pc, f.channel);
    wireSession(se);
    setOpp({ name: f.peer.seek.name, elo: f.peer.seek.elo, avatar: f.peer.seek.avatar, thumb: f.peer.seek.thumb, country: f.peer.seek.country });
    setPhase('found');
    play('notify');
    const s = settingsStore.value;
    se.send({ t: 'hello', name: s.playerName.trim() || 'Giocatore', elo: profileStore.value.onlineRating, avatar: s.avatar.length < HELLO_AVATAR_MAX ? s.avatar : 'default', country: s.country, v: PROTOCOL });
    sendAvatar(se);
    // chi ha fatto l'offerta avvia la partita solo dopo il saluto dell'altro; chi ha risposto
    // aspetta l'avvio. Se qualcosa manca entro il limite, entrambi tornano in ricerca.
    handshake.current = {
      hello: false,
      timer: window.setTimeout(() => {
        if (phaseRef.current === 'found') abortMatch("L'avversario non ha confermato.");
      }, f.role === 'offerer' ? 9000 : 14000),
    };
  };

  const onPeerHello = () => {
    const h = handshake.current;
    const f = match.current;
    if (!h || h.hello || !f) return;
    h.hello = true;
    if (f.role !== 'offerer') return;
    const gameId = uid();
    const offererWhite = Math.random() < 0.5;
    h.startTimer = window.setTimeout(() => {
      if (phaseRef.current !== 'found' || match.current !== f) return;
      clearTimeout(h.timer);
      handshake.current = null;
      sess.current?.send({ t: 'start', gameId, offererWhite, tc: f.peer.seek.tc });
      beginGame(gameId, offererWhite ? 'w' : 'b', f.peer.seek.tc);
    }, 1800);
  };

  const beginGame = (gameId: string, myColor: 'w' | 'b', tcId: string) => {
    const t = tcParse(tcId);
    setG({ id: gameId, myColor, tc: tcId, fens: [START_FEN], sans: [], ucis: [] });
    setViewPly(0);
    clocksRef.current = turnStart.current = { w: t.base, b: t.base };
    setClocks(clocksRef.current);
    drawSentAt.current = null;
    rematchSent.current = false;
    lastWord.current = null;
    setDisconnected(null);
    setPremoves([]);
    setResult(null);
    setShowResult(false);
    setDrawOffer('none');
    setRematch('none');
    assisted.current = false;
    setPhase('playing');
    setNotice(null);
    lastTick.current = performance.now();
    play('game-start');
    markActivity();
  };

  // ---------- fine partita ----------
  const finish = (res: '1-0' | '0-1' | '1/2-1/2', reason: Termination, state: Game) => {
    if (finishedId.current === state.id) return;
    finishedId.current = state.id;
    clearActive();
    setPhase('over');
    setPremoves([]);
    setDrawOffer('none');
    play('game-end');
    const delta = recordOnline({ id: state.id, myColor: state.myColor, tc: state.tc, sans: state.sans, opp: oppRef.current!, result: res, reason, assisted: assisted.current });
    setResult({ result: res, reason, gameId: state.id, delta });
    setTimeout(() => {
      if (finishedId.current === state.id) setShowResult(true);
    }, 1300);
  };

  const checkEnd = (st: Game) => {
    const c = new Chess(st.fens[st.fens.length - 1]);
    if (c.isCheckmate()) return finish(c.turn() === 'w' ? '0-1' : '1-0', 'scacco matto', st), true;
    if (c.isStalemate()) return finish('1/2-1/2', 'stallo', st), true;
    if (c.isInsufficientMaterial()) return finish('1/2-1/2', 'materiale insufficiente', st), true;
    const key = (f: string) => f.split(' ').slice(0, 4).join(' ');
    const last = key(st.fens[st.fens.length - 1]);
    if (st.fens.filter((f) => key(f) === last).length >= 3) return finish('1/2-1/2', 'triplice ripetizione', st), true;
    if (c.isDrawByFiftyMoves()) return finish('1/2-1/2', 'regola delle 50 mosse', st), true;
    return false;
  };

  /** Applica una mossa (mia o ricevuta). Restituisce il nuovo stato o null se illegale. */
  const apply = (st: Game, uci: string): { next: Game; m: ReturnType<Chess['move']> } | null => {
    const c = new Chess(st.fens[st.fens.length - 1]);
    let m;
    try {
      m = c.move(parseUci(uci));
    } catch {
      return null;
    }
    return { next: { ...st, fens: [...st.fens, c.fen()], sans: [...st.sans, m.san], ucis: [...st.ucis, uci] }, m };
  };

  const myMove = (uci: string) => {
    const st = gRef.current;
    if (!st || phaseRef.current !== 'playing') return false;
    const turn = st.fens[st.fens.length - 1].split(' ')[1];
    if (turn !== st.myColor) return false;
    const fenBefore = st.fens[st.fens.length - 1];
    const r = apply(st, uci);
    if (!r) return false;
    if (settingsStore.value.brilliantFx) {
      const gid = st.id;
      isBrilliantLive(getFxEngine(), fenBefore, uci)
        .then((b) => { if (b && gRef.current?.id === gid) triggerBrilliant(uci.slice(2, 4), st.myColor === 'w' ? 'white' : 'black'); })
        .catch(() => {});
    }
    const inc = tcParse(st.tc).inc;
    const cl = clocksRef.current!;
    const mine = cl[st.myColor] + inc;
    const nc = { ...cl, [st.myColor]: mine };
    clocksRef.current = turnStart.current = nc;
    setClocks(nc);
    lastTick.current = performance.now();
    gRef.current = r.next;
    setG(r.next);
    setViewPly(r.next.sans.length);
    setDrawOffer((d) => (d === 'received' ? 'none' : d));
    playMoveSound(r.m, true);
    sess.current?.send({ t: 'move', uci, ply: st.sans.length, clock: Math.round(mine) });
    checkEnd(r.next);
    return true;
  };

  // ---------- messaggi in arrivo ----------
  const onMsg = (m: GameMsg) => {
    const st = gRef.current;
    switch (m.t) {
      case 'hello':
        // solo prima di cominciare: a partita iniziata nome ed Elo non cambiano più
        if (phaseRef.current === 'playing' || phaseRef.current === 'over') return;
        setOpp((o) => ({
          name: typeof m.name === 'string' ? cleanName(m.name) : o?.name ?? 'Avversario',
          elo: typeof m.elo === 'number' ? Math.max(100, Math.min(3500, Math.round(m.elo))) : o?.elo ?? 1200,
          avatar: safeRemoteAvatar(m.avatar) ?? o?.avatar,
          thumb: o?.thumb,
          country: typeof m.country === 'string' && /^[A-Z]{0,2}$/.test(m.country) ? m.country : o?.country,
        }));
        onPeerHello();
        break;
      case 'avatar': {
        if (typeof m.d !== 'string' || m.d.length > AVATAR_CHUNK + 10 || !Number.isInteger(m.n) || !Number.isInteger(m.i) || m.n < 1 || m.n > 80 || m.i < 0 || m.i >= m.n) return;
        let b = avatarParts.current;
        if (!b || b.n !== m.n) b = avatarParts.current = { n: m.n, parts: new Array(m.n).fill(''), got: 0 };
        if (!b.parts[m.i]) b.got++;
        b.parts[m.i] = m.d;
        if (b.got === b.n) {
          avatarParts.current = null;
          const img = safeRemoteAvatar(b.parts.join(''));
          if (img) setOpp((o) => (o ? { ...o, avatar: img } : o));
        }
        break;
      }
      case 'start':
        if (match.current?.role === 'answerer' && typeof m.gameId === 'string' && /^[\w-]{1,40}$/.test(m.gameId) && !gamesStore.value.some((x) => x.id === m.gameId) && phaseRef.current === 'found') {
          const h = handshake.current;
          if (h) clearTimeout(h.timer);
          handshake.current = null;
          beginGame(m.gameId, m.offererWhite ? 'b' : 'w', match.current.peer.seek.tc);
        }
        break;
      case 'move': {
        if (!st || phaseRef.current !== 'playing') return;
        if (m.ply !== st.sans.length) {
          if (m.ply < st.sans.length) return; // duplicato dopo riconnessione
          sess.current?.send({ t: 'sync', gameId: st.id, ucis: st.ucis });
          return;
        }
        const turn = st.fens[st.fens.length - 1].split(' ')[1];
        const r = turn !== st.myColor ? apply(st, String(m.uci)) : null;
        if (!r) {
          sess.current?.send({ t: 'illegal' });
          finish(st.myColor === 'w' ? '1-0' : '0-1', 'mossa illegale', st);
          return;
        }
        const oc = st.myColor === 'w' ? 'b' : 'w';
        const cl = clocksRef.current!;
        const inc = tcParse(st.tc).inc;
        const nc = { ...cl, [oc]: typeof m.clock === 'number' && m.clock >= 0 ? Math.min(m.clock, cl[oc] + inc + 1000, turnStart.current[oc] + inc) : cl[oc] };
        clocksRef.current = turnStart.current = nc;
        setClocks(nc);
        lastTick.current = performance.now();
        gRef.current = r.next;
        setG(r.next);
        setViewPly(r.next.sans.length);
        setDrawOffer((d) => (d === 'sent' ? 'none' : d));
        playMoveSound(r.m, false);
        checkEnd(r.next);
        break;
      }
      case 'sync': {
        if (!st || m.gameId !== st.id || !Array.isArray(m.ucis)) return;
        const back = rejoinClocks.current;
        const inc = tcParse(st.tc).inc;
        // l'avversario è appena rientrato: gli mando mosse e orologi come li vedo io
        if (m.ask) sess.current?.send({ t: 'sync', gameId: st.id, ucis: st.ucis, clocks: clocksRef.current ?? undefined });
        // sono io che rientro: prendo gli orologi dell'avversario, che ha continuato a contarli (entro limiti plausibili)
        else if (m.clocks && back && Number.isFinite(m.clocks.w) && Number.isFinite(m.clocks.b)) {
          rejoinClocks.current = false;
          const cl = clocksRef.current!;
          const his = m.clocks;
          const fit = (c: 'w' | 'b') => Math.min(Math.max(his[c], c === st.myColor ? cl[c] - 10000 : 0), cl[c] + inc);
          clocksRef.current = turnStart.current = { w: fit('w'), b: fit('b') };
          setClocks(clocksRef.current);
          lastTick.current = performance.now();
        }
        // l'avversario ha più mosse di noi (messaggi persi durante una disconnessione). Le mosse già giocate non
        // si riscrivono, e può mancarci solo la sua ultima: qualcuna in più solo se stiamo rientrando noi.
        if (phaseRef.current !== 'playing') return;
        const extra = m.ucis.length - st.ucis.length;
        if (extra < 1 || extra > (back ? 4 : 1) || st.ucis.some((u, i) => m.ucis[i] !== u)) return;
        if (!back && st.fens[st.fens.length - 1].split(' ')[1] === st.myColor) return;
        let cur = st;
        const nc = { ...clocksRef.current! };
        for (const u of m.ucis.slice(st.ucis.length)) {
          const r = apply(cur, String(u));
          if (!r) return;
          nc[r.m.color] += inc;
          cur = r.next;
        }
        clocksRef.current = turnStart.current = nc;
        setClocks(nc);
        lastTick.current = performance.now();
        gRef.current = cur;
        setG(cur);
        setViewPly(cur.sans.length);
        checkEnd(cur);
        break;
      }
      case 'resign':
        if (st && phaseRef.current === 'playing') finish(st.myColor === 'w' ? '1-0' : '0-1', 'abbandono', st);
        break;
      case 'abort':
        if (!st || phaseRef.current !== 'playing') return;
        // si annulla solo all'inizio (3 semimosse di margine per i messaggi che si incrociano): dopo è un abbandono
        if (st.sans.length < 3) abortLocal(st);
        else finish(st.myColor === 'w' ? '1-0' : '0-1', 'abbandono', st);
        break;
      case 'timeout':
      case 'flag':
        if (!st || phaseRef.current !== 'playing') return;
        if (m.t === 'timeout') finishOnTime(st, st.myColor === 'w' ? 'b' : 'w');
        // dice che il mio tempo è finito: vale solo se è quasi finito anche qui (i messaggi ci mettono un po')
        else {
          const moved = st.fens[st.fens.length - 1].split(' ')[1] !== st.myColor;
          const mine = clocksRef.current![st.myColor] - (moved ? tcParse(st.tc).inc : 0);
          if (mine <= (sess.current?.relayed ? 8000 : 3000)) finishOnTime(st, st.myColor);
        }
        break;
      case 'illegal':
        // le mie mosse sono controllate prima di partire: se l'altro le rifiuta è lui che lascia la partita
        if (st && phaseRef.current === 'playing') finish(st.myColor === 'w' ? '1-0' : '0-1', 'abbandono', st);
        break;
      case 'draw-offer':
        if (phaseRef.current === 'playing') {
          setDrawOffer('received');
          play('notify');
        }
        break;
      case 'draw-accept':
        // solo se l'ho offerta davvero, e da poco (un'offerta decade quando l'avversario muove)
        if (st && phaseRef.current === 'playing' && drawSentAt.current !== null && st.sans.length - drawSentAt.current <= 2) finish('1/2-1/2', 'accordo', st);
        break;
      case 'draw-decline':
        drawSentAt.current = null;
        setDrawOffer('none');
        break;
      case 'rematch-offer':
        if (phaseRef.current !== 'over') return;
        setRematch('received');
        play('notify');
        break;
      case 'rematch-accept':
        if (st && phaseRef.current === 'over' && rematchSent.current) startRematch(st);
        break;
      case 'rematch-decline':
        setRematch('declined');
        break;
      case 'bye':
        if (st && phaseRef.current === 'playing') finish(st.myColor === 'w' ? '1-0' : '0-1', 'abbandono', st);
        else setRematch('declined');
        break;
    }
  };
  const rejoinClocks = useRef(false);
  const onMsgRef = useRef(onMsg);
  onMsgRef.current = onMsg;

  const finishOnTime = (st: Game, loser: 'w' | 'b') => {
    const board = new Chess(st.fens[st.fens.length - 1]);
    let canMate = false;
    for (const row of board.board()) for (const p of row) if (p && p.color !== loser && p.type !== 'k') canMate = true;
    const z = { ...clocksRef.current!, [loser]: 0 };
    clocksRef.current = z;
    setClocks(z);
    finish(canMate ? (loser === 'w' ? '0-1' : '1-0') : '1/2-1/2', 'tempo scaduto', st);
  };

  /** Messaggio che chiude la partita. */
  const say = (m: GameMsg) => {
    lastWord.current = m;
    sess.current?.send(m);
  };

  const abortLocal = (st: Game) => {
    finishedId.current = st.id;
    clearActive();
    setPhase('over');
    setResult(null);
    setPremoves([]);
    play('game-end');
  };

  const startRematch = (st: Game) => {
    beginGame(st.id + '-r', st.myColor === 'w' ? 'b' : 'w', st.tc);
  };

  // ---------- disconnessione e riconnessione ----------
  const onDrop = () => {
    const f = match.current;
    const st = gRef.current;
    setPing(null);
    // caduta prima dell'inizio: niente partita da salvare, si torna a cercare
    if (f && phaseRef.current === 'found') return abortMatch('Connessione con l\'avversario persa.');
    if (!f || !st) return;
    if (phaseRef.current !== 'playing') {
      setRematch('declined');
      return;
    }
    setDisconnected(Date.now());
    stopReconnect.current?.();
    stopReconnect.current = startReconnect(f.hub, f.peer.pk, new Set(f.peer.via), f.role, 'match-' + [f.hub.pk, f.peer.pk].sort().map((k) => k.slice(0, 8)).join(''), (pc, ch) => {
      sess.current?.replace(pc, ch);
      setDisconnected(null);
      stopReconnect.current = null;
      const cur = gRef.current;
      if (cur) sess.current?.send({ t: 'sync', gameId: cur.id, ucis: cur.ucis });
      // partita chiusa mentre eravamo scollegati (abbandono, tempo, patta): l'altro non lo sa ancora
      if (phaseRef.current === 'over' && lastWord.current) sess.current?.send(lastWord.current);
      if (sess.current) sendAvatar(sess.current);
    });
  };
  const onDropRef = useRef(onDrop);
  onDropRef.current = onDrop;

  useEffect(() => {
    if (disconnected === null) return;
    const id = setInterval(() => {
      const left = Math.ceil((REJOIN_MS - (Date.now() - disconnected)) / 1000);
      setCountdown(left);
      if (left <= 0) {
        clearInterval(id);
        stopReconnect.current?.();
        stopReconnect.current = null;
        setDisconnected(null);
        const st = gRef.current;
        const wasRejoining = rejoining.current;
        rejoining.current = false;
        setRejoinUi(false);
        if (!st || phaseRef.current !== 'playing') return;
        // nessuno è tornato in 30 secondi: annullata se non è ancora iniziata davvero, altrimenti
        // vince chi è rimasto (e perde chi non è riuscito a rientrare, o è senza rete)
        if (st.sans.length < 2) abortLocal(st);
        else if (wasRejoining || !navigator.onLine) finish(st.myColor === 'w' ? '0-1' : '1-0', 'disconnessione', st);
        else finish(st.myColor === 'w' ? '1-0' : '0-1', 'disconnessione', st);
      }
    }, 250);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [disconnected]);

  // ---------- orologio ----------
  const ply = g?.sans.length ?? 0;
  const turn = (g?.fens[ply].split(' ')[1] ?? 'w') as 'w' | 'b';
  useEffect(() => {
    if (phase !== 'playing' || !g || ply === 0) return;
    let flagSent = false;
    let over = 0; // da quanto è a zero l'orologio dell'avversario
    const id = setInterval(() => {
      const t = performance.now();
      const dt = t - lastTick.current;
      lastTick.current = t;
      const cl = clocksRef.current;
      if (!cl) return;
      // l'orologio dell'avversario si ferma mentre è disconnesso (non è colpa sua)
      if (turn !== g.myColor && disconnected !== null) return;
      const v = cl[turn] - dt;
      if (cl[turn] > 10000 && v <= 10000 && turn === g.myColor) play('low-time');
      if (v <= 0) {
        if (turn === g.myColor) {
          clearInterval(id);
          say({ t: 'timeout' });
          finishOnTime(g, g.myColor);
          return;
        }
        // tempo dell'avversario finito: piccolo margine per la latenza, poi si reclama
        over += Math.min(dt, -v);
        const n = { ...cl, [turn]: 0 };
        clocksRef.current = n;
        setClocks(n);
        if (!flagSent && over > Math.min(sess.current?.relayed ? 6000 : 2000, 300 + (sess.current?.ping ?? 200) * 2)) {
          flagSent = true;
          clearInterval(id);
          say({ t: 'flag' });
          finishOnTime(g, turn);
        }
        return;
      }
      const n = { ...cl, [turn]: v };
      clocksRef.current = n;
      setClocks(n);
    }, 100);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, turn, ply, g?.id, disconnected]);

  // ---------- modalità nascosta: Ctrl+Alt+Shift ----------
  useEffect(() => {
    const dn = (e: KeyboardEvent) => {
      // scatta quando il terzo dei tre tasti viene premuto, in qualunque ordine
      if (e.repeat || !['Control', 'Alt', 'AltGraph', 'Shift'].includes(e.key)) return;
      if (e.ctrlKey && e.altKey && e.shiftKey) {
        e.preventDefault();
        setAssist((v) => !v);
      }
    };
    window.addEventListener('keydown', dn);
    return () => window.removeEventListener('keydown', dn);
  }, []);

  // suggerimenti: la miglior mossa e due alternative, quando tocca a te
  useEffect(() => {
    if (assist && phase === 'playing') assisted.current = true;
    if (!assist || phase !== 'playing' || !g || turn !== g.myColor) {
      setTips(null);
      return;
    }
    let dead = false;
    const fen = g.fens[ply];
    const eng = getAnalysisEngine();
    eng.analyze(fen, { depth: 14, multipv: 3, tag: 'assist' }).then((r) => {
      if (dead || !r.lines.length) return;
      const colors = ['#7fbf3f', '#e6c34a', '#e6a14a'];
      const arrows: Arrow[] = r.lines.slice(0, 3).map((l, i) => ({
        from: l.pv[0].slice(0, 2), to: l.pv[0].slice(2, 4), color: colors[i], opacity: i === 0 ? 0.9 : 0.5, width: i === 0 ? undefined : 0.7,
      }));
      let san = '';
      try { san = sanIt(new Chess(fen).move(parseUci(r.bestmove)).san, settingsStore.value.italianNotation); } catch { /* ignora */ }
      setTips({ san, ev: formatEval(r.lines[0], turn), arrows });
    }).catch(() => {});
    return () => { dead = true; eng.stop('assist'); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assist, phase, ply, g?.id, turn]);

  // ---------- premosse ----------
  useEffect(() => {
    if (phase !== 'playing' || !g || turn !== g.myColor || !premoves.length) return;
    const [pm, ...rest] = premoves;
    const first = pm.u;
    const c = new Chess(g.fens[ply]);
    const legal = c.moves({ verbose: true }).find((m) => m.from + m.to === first.slice(0, 4) && (!m.promotion || m.promotion === (first[4] ?? 'q')));
    // illegale, o il pezzo che volevi prendere non c'è più: salta tutta la catena
    if (!legal || !premoveStillValid(g.fens[ply], pm)) {
      setPremoves([]);
      play('illegal');
      return;
    }
    setPremoves(rest);
    myMove(first.slice(0, 4) + (legal.promotion ?? ''));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ply, phase, premoves]);

  // ---------- ritmo dell'interfaccia ----------
  useEffect(() => {
    if (phase !== 'searching') return;
    const id = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(id);
  }, [phase]);

  // ---------- uscita ----------
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).tagName === 'INPUT') return;
      const st = gRef.current;
      if (!st) return;
      if (e.key === 'ArrowLeft') setViewPly((p) => Math.max(0, p - 1));
      if (e.key === 'ArrowRight') setViewPly((p) => Math.min(st.sans.length, p + 1));
    };
    window.addEventListener('keydown', onKey);
    const onUnload = () => {
      saveNow();
      sess.current?.close(phaseRef.current === 'playing');
    };
    window.addEventListener('beforeunload', onUnload);
    alive.current = true;
    return () => {
      alive.current = false;
      const h = handshake.current;
      if (h) {
        clearTimeout(h.timer);
        if (h.startTimer) clearTimeout(h.startTimer);
        handshake.current = null;
      }
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('beforeunload', onUnload);
      mm.current?.cancel();
      stopReconnect.current?.();
      // a partita in corso niente "bye": l'avversario aspetta 30 secondi che tu rientri
      if (phaseRef.current === 'playing') saveNow();
      sess.current?.close(phaseRef.current === 'playing');
      const f = match.current;
      if (f) setTimeout(() => f.hub.close(), 800);
    };
  }, []);

  // ---------- partita salvata per il rientro ----------
  const saveNow = () => {
    const st = gRef.current, f = match.current, o = oppRef.current, cl = clocksRef.current;
    if (phaseRef.current !== 'playing' || !st || !f || !o || !cl || finishedId.current === st.id) return;
    const s = settingsStore.value;
    saveActive({
      id: st.id, myColor: st.myColor, tc: st.tc, ucis: st.ucis, clocks: cl, savedAt: Date.now(),
      waiting: stopReconnect.current !== null && !rejoining.current && navigator.onLine,
      sk: toHex(f.hub.sk), role: f.role, peer: { ...f.peer, via: new Set() }, via: [...f.peer.via], opp: o.avatar && o.avatar.length > HELLO_AVATAR_MAX ? { ...o, avatar: o.thumb ?? 'default' } : o,
      relays: s.relays.split(/\s+/).map((r) => r.trim()).filter((r) => /^wss:\/\//.test(r)),
      net: flags.current.net, lan: flags.current.lan, assisted: assisted.current,
    });
  };
  const saveRef = useRef(saveNow);
  saveRef.current = saveNow;
  useEffect(() => {
    if (phase !== 'playing') return;
    saveRef.current();
    const id = setInterval(() => saveRef.current(), 2000);
    return () => clearInterval(id);
  }, [phase, g?.id, ply]);

  /** Riapre la partita salvata e si riconnette all'avversario con la stessa identità di prima. */
  const rejoin = async (a: ActiveGame) => {
    rejoining.current = true;
    rejoinClocks.current = true;
    assisted.current = !!a.assisted;
    setRejoinUi(true);
    let cur: Game = { id: a.id, myColor: a.myColor, tc: a.tc, fens: [START_FEN], sans: [], ucis: [] };
    for (const u of a.ucis) {
      const r = apply(cur, u);
      if (!r) break;
      cur = r.next;
    }
    gRef.current = cur;
    setG(cur);
    setViewPly(cur.sans.length);
    clocksRef.current = turnStart.current = a.clocks;
    setClocks(a.clocks);
    drawSentAt.current = null;
    rematchSent.current = false;
    lastWord.current = null;
    oppRef.current = a.opp;
    setOpp(a.opp);
    setUseNet(a.net);
    setUseLan(a.lan);
    setPremoves([]);
    setResult(null);
    setShowResult(false);
    setDrawOffer('none');
    setRematch('none');
    finishedId.current = '';
    phaseRef.current = 'playing';
    setPhase('playing');
    setDisconnected(a.savedAt);
    lastTick.current = performance.now();
    const hub = new NetHub(a.relays, a.net, a.lan, fromHex(a.sk));
    const peer = { ...a.peer, via: new Set(a.via) };
    match.current = { hub, pc: null as unknown as RTCPeerConnection, channel: null as unknown as RTCDataChannel, role: a.role, peer };
    await hub.start();
    if (match.current?.hub !== hub || phaseRef.current !== 'playing') return hub.close();
    stopReconnect.current?.();
    stopReconnect.current = startReconnect(hub, peer.pk, new Set(a.via), a.role, 'match-' + [hub.pk, peer.pk].sort().map((k) => k.slice(0, 8)).join(''), (pc, ch) => {
      const se = new Session(pc, ch);
      wireSession(se);
      stopReconnect.current = null;
      rejoining.current = false;
      setRejoinUi(false);
      setDisconnected(null);
      play('notify');
      const c = gRef.current;
      if (c) se.send({ t: 'sync', gameId: c.id, ucis: c.ucis, ask: true });
      sendAvatar(se);
    });
  };
  useEffect(() => {
    // breve attesa: in sviluppo React monta la pagina due volte
    const t = setTimeout(() => {
      settleExpired();
      const a = loadActive();
      if (a && phaseRef.current === 'lobby') void rejoin(a);
    }, 60);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const leave = () => {
    sess.current?.close();
    sess.current = null;
    stopReconnect.current?.();
    stopReconnect.current = null;
    // il conto alla rovescia della partita vecchia non deve finire dentro la prossima
    setDisconnected(null);
    clearActive();
    const f = match.current;
    match.current = null;
    if (f) setTimeout(() => f.hub.close(), 800);
    setG(null);
    setOpp(null);
    setPing(null);
    setResult(null);
    setShowResult(false);
    setPhase('lobby');
  };

  // ---------- azioni ----------
  const resign = () => {
    setConfirmResign(false);
    const st = gRef.current;
    if (!st) return;
    say({ t: 'resign' });
    finish(st.myColor === 'w' ? '0-1' : '1-0', 'abbandono', st);
  };
  const abort = () => {
    const st = gRef.current;
    if (!st) return;
    say({ t: 'abort' });
    abortLocal(st);
  };
  const offerDraw = () => {
    if (drawOffer === 'received') {
      say({ t: 'draw-accept' });
      finish('1/2-1/2', 'accordo', gRef.current!);
      return;
    }
    setDrawOffer('sent');
    drawSentAt.current = gRef.current?.sans.length ?? null;
    sess.current?.send({ t: 'draw-offer' });
  };
  const askRematch = () => {
    if (rematch === 'received') {
      sess.current?.send({ t: 'rematch-accept' });
      startRematch(gRef.current!);
      return;
    }
    setRematch('sent');
    rematchSent.current = true;
    sess.current?.send({ t: 'rematch-offer' });
  };

  // ---------- rendering ----------
  const myAvatar = profileAvatarSrc(settings.avatar);
  const oppAvatar = opp ? oppPicture(opp) : undefined;
  const myName = settings.playerName || 'Giocatore';

  if (phase === 'lobby' || phase === 'searching' || phase === 'found') {
    return (
      <div className="page online-page">
        <div className="page-head">
          <div className="grow">
            <h1>Gioca online</h1>
            <p>Partite dirette tra il tuo PC e quello dell'avversario. I relay pubblici servono solo a trovarvi.</p>
          </div>
        </div>
        <div className="online-grid">
          <div className="card online-me">
            <img className="online-av" src={myAvatar} alt="" />
            <div className="grow">
              <div className="online-name">{myName} <Flag code={settings.country} /></div>
              <div className="muted">Elo online <b className="accent-text">{profile.onlineRating}</b> · {profile.onlineHistory.length} partite</div>
            </div>
            <button className="btn ghost" onClick={() => nav({ page: 'settings' })}>Modifica profilo</button>
          </div>

          {phase === 'lobby' && (
            <div className="card col">
              <div className="field">
                <label>Cadenza</label>
                <div className="grid c4" style={{ gap: 6 }}>
                  {TCS.map((t) => (
                    <button key={t.id} className={'btn' + (tc === t.id ? ' sel' : '')} onClick={() => setTc(t.id)}>
                      <span>{t.label}</span>
                      <span className="muted small" style={{ marginLeft: 6 }}>{t.cat}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="row" style={{ gap: 18 }}>
                <label className="switch"><span>Internet (relay pubblici)</span><input type="checkbox" checked={useNet} onChange={(e) => setUseNet(e.target.checked)} /></label>
                <label className="switch"><span>Rete locale (LAN)</span><input type="checkbox" checked={useLan} onChange={(e) => setUseLan(e.target.checked)} /></label>
              </div>
              <div className="field">
                <label>Codice partita privata (facoltativo)</label>
                <div className="row">
                  <input className="grow" value={code} maxLength={12} placeholder="lascia vuoto per cercare chiunque" onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))} />
                  <button className="btn" onClick={() => setCode(Math.random().toString(36).slice(2, 8).toUpperCase())}>Genera</button>
                </div>
                <span className="muted small">Con un codice giochi solo con chi inserisce lo stesso codice e la stessa cadenza.</span>
              </div>
              <button className="btn primary big full" onClick={search} disabled={!useNet && !useLan}>
                <Icon name="search" /> Cerca partita · {tcLabel(tc)}
              </button>
              <div className="muted small">
                Senza un server centrale l'Elo è dichiarato da ciascun giocatore. Con la connessione diretta l'avversario vede il tuo indirizzo IP, come in ogni gioco peer-to-peer.
              </div>
            </div>
          )}

          {phase === 'searching' && (
            <div className="card col search-card">
              <div className="search-anim"><span /><span /><span /></div>
              <h2>{status?.phase === 'connecting' ? 'Avversario trovato, connessione…' : 'Ricerca avversario…'}</h2>
              <div className="muted">
                {tcLabel(tc)} · {code ? `codice ${code}` : `Elo ${profile.onlineRating} ± ${status?.tolerance ?? 150}`} · {fmtElapsed(status ? status.elapsed : (now - now))}
              </div>
              <div className="search-meta">
                {useNet && <span className={status && status.hub.relaysOk > 0 ? 'good' : 'muted'}>Relay {status?.hub.relaysOk ?? 0}/{status?.hub.relaysTotal ?? 0}</span>}
                {useLan && <span className={status?.hub.lan === 'on' ? 'good' : status?.hub.lan === 'error' ? 'bad' : 'muted'}>LAN {status?.hub.lan === 'on' ? 'attiva' : status?.hub.lan === 'error' ? 'non disponibile' : '…'}</span>}
                <span className="muted">{status?.seekers ?? 0} in ricerca con questa cadenza</span>
              </div>
              {notice && status?.phase !== 'connecting' && <div className="warn small">{notice}</div>}
              {status?.message && <div className="bad small">{status.message}</div>}
              <button className="btn" onClick={cancelSearch}>Annulla</button>
            </div>
          )}

          {phase === 'found' && opp && (
            <div className="card col match-card">
              <h2>Avversario trovato!</h2>
              <div className="match-vs">
                <div className="match-p">
                  <img src={myAvatar} alt="" />
                  <b>{myName}</b>
                  <span className="muted">{profile.onlineRating} <Flag code={settings.country} /></span>
                </div>
                <div className="match-x">VS</div>
                <div className="match-p">
                  <img src={oppAvatar} alt="" />
                  <b>{opp.name}</b>
                  <span className="muted">{opp.elo} <Flag code={opp.country} /></span>
                </div>
              </div>
              <div className="muted">
                {tcLabel(match.current?.peer.seek.tc ?? tc)} · Ping {ping !== null ? <b className={ping < 80 ? 'good' : ping < 200 ? '' : 'bad'}>{ping} ms</b> : '…'} · {sess.current?.relayed ? 'tramite relay' : match.current?.peer.via.has('lan') ? 'rete locale' : 'internet'}
              </div>
              <div className="muted small">La partita sta per iniziare…</div>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (!g || !opp) return null;
  const shownFen = g.fens[viewPly];
  const orientation = g.myColor === 'w' ? 'white' : 'black';
  const oppColor = g.myColor === 'w' ? 'b' : 'w';
  const viewing = viewPly !== ply;
  const lastMove = viewPly > 0 ? ([g.ucis[viewPly - 1].slice(0, 2), g.ucis[viewPly - 1].slice(2, 4)] as [string, string]) : null;
  const kingBadges = phase === 'over' && result && viewPly === ply ? kingBadgesFor(g.fens[ply], result.result, result.reason) : [];
  const resultLine = phase === 'over'
    ? result
      ? { score: result.result === '1/2-1/2' ? '½-½' : result.result, text: (result.result === '1/2-1/2' ? 'Patta ' : result.result === '1-0' ? 'Il Bianco vince ' : 'Il Nero vince ') + reasonText(result.reason) }
      : { score: '—', text: 'Partita annullata' }
    : null;

  return (
    <div className="game-layout">
      <div className="board-col">
        <div className="board-stack">
          <PlayerBar name={opp.name} elo={opp.elo} color={oppColor} fen={shownFen} clock={clocks?.[oppColor]} active={phase === 'playing' && turn === oppColor} avatar={oppAvatar} country={opp.country} ping={ping} />
          <div style={{ position: 'relative' }}>
            <Board
              fen={shownFen}
              orientation={orientation}
              movable={phase === 'playing' && !viewing ? g.myColor : 'none'}
              onMove={(u) => myMove(u)}
              lastMove={lastMove}
              premoves={phase === 'playing' ? premoves.map((p) => p.u) : []}
              onPremove={settings.premoves ? (u) => { setPremoves((p) => addPremove(g.fens[g.fens.length - 1], p, u)); play('premove'); } : undefined}
              onClearPremoves={() => setPremoves([])}
              kingBadges={kingBadges}
              arrows={assist && phase === 'playing' && !viewing && tips ? tips.arrows : []}
            />
            {disconnected !== null && phase === 'playing' && (
              <div className="board-toast">
                {rejoinUi ? `Rientro in partita… ${Math.max(0, countdown)} s` : `Avversario disconnesso: attendo ${Math.max(0, countdown)} s…`}
              </div>
            )}
          </div>
          <PlayerBar name={myName} elo={profile.onlineRating} color={g.myColor} fen={shownFen} clock={clocks?.[g.myColor]} active={phase === 'playing' && turn === g.myColor} avatar={myAvatar} country={settings.country} />
        </div>
      </div>
      <div className="side-panel">
        <div className="side-head">
          <div className="grow">
            <h3>Online · {tcLabel(g.tc)}</h3>
            <div className="muted small">{findOpening(g.sans)?.name ?? (ply ? 'Partita' : 'In attesa della prima mossa')}</div>
          </div>
          {assist && <span className="assist-dot" />}
          <span className={'conn-dot ' + (disconnected !== null ? 'bad' : 'good')} title={disconnected !== null ? 'Disconnesso' : 'Connesso'} />
        </div>
        {assist && phase === 'playing' && tips && <div className="assist-tip">Suggerimento: <b>{tips.san}</b> <span>{tips.ev}</span></div>}
        {drawOffer === 'received' && phase === 'playing' && (
          <div className="offer-bar">
            <span>{opp.name} propone la patta</span>
            <button className="btn primary" onClick={offerDraw}>Accetta</button>
            <button className="btn" onClick={() => { setDrawOffer('none'); sess.current?.send({ t: 'draw-decline' }); }}>Rifiuta</button>
          </div>
        )}
        {phase === 'over' && rematch === 'received' && (
          <div className="offer-bar">
            <span>{opp.name} vuole la rivincita</span>
            <button className="btn primary" onClick={askRematch}>Accetta</button>
          </div>
        )}
        <div className="side-body" style={{ padding: '8px 8px' }}>
          <MoveList moves={g.sans} current={viewPly} onSelect={setViewPly} result={resultLine} />
        </div>
        <div style={{ padding: '0 16px 10px' }}>
          <NavButtons ply={viewPly} max={ply} setPly={setViewPly} />
        </div>
        <div className="side-foot">
          {phase === 'playing' ? (
            <>
              {ply < 2 ? (
                <button className="btn" onClick={abort}><Icon name="x" /> Annulla partita</button>
              ) : (
                <button className="btn" onClick={offerDraw} disabled={drawOffer === 'sent'}><Icon name="draw" /> {drawOffer === 'sent' ? 'Patta proposta' : drawOffer === 'received' ? 'Accetta patta' : 'Patta'}</button>
              )}
              <button className="btn danger" onClick={() => (settings.confirmResign ? setConfirmResign(true) : resign())} disabled={ply < 2}><Icon name="flag" /> Abbandona</button>
            </>
          ) : (
            <>
              {result && <button className="btn primary" onClick={() => nav({ page: 'review', gameId: result.gameId })}><Icon name="star" /> Revisione</button>}
              <button className="btn" onClick={askRematch} disabled={rematch === 'sent' || rematch === 'declined' || !sess.current?.connected}>
                <Icon name="retry" /> {rematch === 'sent' ? 'Rivincita proposta…' : rematch === 'received' ? 'Accetta rivincita' : rematch === 'declined' ? 'Avversario uscito' : 'Rivincita'}
              </button>
              <button className="btn" onClick={leave}>Nuova ricerca</button>
            </>
          )}
        </div>
      </div>

      {confirmResign && (
        <div className="modal-bg" onMouseDown={(e) => e.target === e.currentTarget && setConfirmResign(false)}>
          <div className="modal">
            <h2>Abbandonare la partita?</h2>
            <div className="row">
              <button className="btn danger" onClick={resign}>Sì, abbandono</button>
              <button className="btn" onClick={() => setConfirmResign(false)}>Continua a giocare</button>
            </div>
          </div>
        </div>
      )}

      {showResult && result && (
        <GameEndModal
          result={result.result}
          reason={result.reason}
          players={[
            g.myColor === 'w' ? { name: myName, avatar: myAvatar, elo: profile.onlineRating, color: 'w' } : { name: opp.name, avatar: oppAvatar, elo: opp.elo, color: 'w' },
            g.myColor === 'b' ? { name: myName, avatar: myAvatar, elo: profile.onlineRating, color: 'b' } : { name: opp.name, avatar: oppAvatar, elo: opp.elo, color: 'b' },
          ]}
          myColor={g.myColor}
          ratingAfter={result.delta !== undefined ? profile.onlineRating : undefined}
          ratingDelta={result.delta}
          gameId={result.gameId}
          onReview={() => nav({ page: 'review', gameId: result.gameId })}
          onRematch={askRematch}
          rematchLabel={rematch === 'sent' ? 'Proposta…' : rematch === 'received' ? 'Accetta rivincita' : rematch === 'declined' ? 'Avversario uscito' : 'Rivincita'}
          rematchDisabled={rematch === 'sent' || rematch === 'declined'}
          onNew={leave}
          newLabel={`Nuova ${tcLabel(g.tc)}`}
          onClose={() => setShowResult(false)}
        />
      )}
    </div>
  );
}

function fmtElapsed(s: number) {
  s = Math.max(0, Math.floor(s));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
