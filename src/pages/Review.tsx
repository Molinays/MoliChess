import { useEffect, useMemo, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import { Board, type Arrow } from '../components/Board';
import { ClassIcon } from '../components/ClassIcon';
import { EvalBar, EvalGraph, MoveList, NavButtons, PlayerBar } from '../components/Widgets';
import { Icon } from '../components/Icon';
import { CLASS_INFO, CLASS_ORDER, moveNumber, REVIEW_VERSION, type MoveClass, type ReviewData } from '../engine/review';
import { BOTS, botAvatar } from '../engine/bots';
import { COACH_AVATAR } from '../components/art/avatars';
import { svgSrc } from '../components/art/svg';
import { profileAvatarSrc } from '../lib/avatar';
import { cancelReview, getReviewJob, startReview } from '../lib/bgReview';
import type { SavedGame } from '../lib/storage';
import { getAnalysisEngine } from '../engine/stockfish';
import { formatLine, lineToWhiteCp, parseUci, sanIt, START_FEN, winProb } from '../lib/chess';
import { play, playMoveSound } from '../lib/sound';
import { updateGame, useGames, useSettings, markActivity } from '../lib/storage';
import { useNav } from '../App';

export function Review({ gameId }: { gameId: string }) {
  const games = useGames();
  const game = games.find((g) => g.id === gameId);
  const settings = useSettings();
  const nav = useNav();
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [error, setError] = useState('');
  const retryRun = useRef(0); // il controllo di una mossa vale solo finché non se ne prova un'altra
  const [ply, setPly] = useState(0);
  const [view, setView] = useState<'summary' | 'moves'>('summary');
  const [showBest, setShowBest] = useState(true);
  const [orientation, setOrientation] = useState<'white' | 'black'>(game?.playerColor === 'b' ? 'black' : 'white');
  const [retry, setRetry] = useState<{ ply: number; status: 'try' | 'ok' | 'ko' | 'checking'; fen: string; tried?: string } | null>(null);
  const cancelled = useRef(false);

  // senza dettaglio (tolto per fare spazio) o fatte con i criteri vecchi: si rifanno
  const review = game?.review?.moves.length && game.review.v === REVIEW_VERSION ? game.review : undefined;
  const startFen = game?.startFen ?? START_FEN;
  const line = useMemo(() => {
    if (!game) return [START_FEN];
    const c = new Chess(startFen);
    const out = [c.fen()];
    try {
      for (const s of game.moves) {
        c.move(s);
        out.push(c.fen());
      }
    } catch {
      return null; // mosse illegali nei dati salvati
    }
    return out;
  }, [game, startFen]);
  const fens = line ?? [startFen];

  // la revisione può essere già partita a fine partita: si riusa lo stesso lavoro
  const follow = (job: NonNullable<ReturnType<typeof getReviewJob>>) => {
    setProgress({ ...job.progress });
    const l = () => setProgress({ ...job.progress });
    job.listeners.add(l);
    job.promise.then((r) => {
      job.listeners.delete(l);
      if (cancelled.current || job.cancelled) return;
      setProgress(null);
      if (r) {
        markActivity();
        play('good');
      } else setError('Analisi non riuscita. Riprova.');
    });
  };
  const run = (depth = settings.reviewDepth) => {
    if (!game) return;
    cancelled.current = false;
    setError('');
    follow(startReview(game.id, startFen, game.moves, depth));
  };

  useEffect(() => {
    cancelled.current = false;
    if (game && line && !review && game.moves.length) {
      const job = getReviewJob(game.id);
      if (job) follow(job);
      else run();
    }
    return () => {
      cancelled.current = true;
      if (game && getReviewJob(game.id)) cancelReview(game.id);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameId]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!review) return;
      if (e.key === 'ArrowLeft') { setRetry(null); setPly((p) => Math.max(0, p - 1)); setView('moves'); }
      if (e.key === 'ArrowRight') { setRetry(null); setPly((p) => Math.min(fens.length - 1, p + 1)); setView('moves'); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [review, fens.length]);

  useEffect(() => {
    if (!retry) retryRun.current++;
  }, [retry]);

  // suono quando si avanza
  const prevPly = useRef(0);
  useEffect(() => {
    if (ply === prevPly.current + 1 && game && ply > 0) {
      const c = new Chess(fens[ply - 1]);
      try { playMoveSound(c.move(game.moves[ply - 1])); } catch { /* */ }
    }
    prevPly.current = ply;
  }, [ply, fens, game]);

  if (!game) return <div className="page"><div className="empty-state">Partita non trovata.</div></div>;
  if (!line) return <div className="page"><div className="empty-state">Questa partita contiene mosse non valide e non si può aprire.</div></div>;

  const mv = review && ply > 0 ? review.moves[ply - 1] : null;
  const classes = review?.moves.map((m) => m.cls);
  const cur = review ? review.evals[ply] ?? 0 : 0;

  const arrows: Arrow[] = [];
  if (mv && showBest && !retry && mv.bestUci && mv.uci !== mv.bestUci && !['book', 'forced', 'best', 'brilliant', 'great'].includes(mv.cls)) {
    const b = parseUci(mv.bestUci);
    arrows.push({ from: b.from, to: b.to, color: '#7fbf3f', opacity: 0.85 });
  }

  const keyMoments = review?.moves.filter((m) => ['blunder', 'mistake', 'miss', 'brilliant', 'great'].includes(m.cls)) ?? [];
  const nextKey = () => {
    const n = keyMoments.find((m) => m.ply > ply) ?? keyMoments[0];
    if (n) { setRetry(null); setView('moves'); setPly(n.ply); }
  };

  const myColor = game.playerColor;
  const myMistakes = review?.moves.filter((m) => (!myColor || m.color === myColor) && ['blunder', 'mistake', 'miss'].includes(m.cls)) ?? [];

  const startRetry = (p: number) => {
    const m = review!.moves[p - 1];
    retryRun.current++;
    setView('moves');
    setPly(p - 1);
    setRetry({ ply: p, status: 'try', fen: m.fenBefore });
    setOrientation(m.color === 'w' ? 'white' : 'black');
  };

  const onRetryMove = async (uci: string) => {
    if (!retry || retry.status !== 'try') return false;
    const m = review!.moves[retry.ply - 1];
    const c = new Chess(m.fenBefore);
    const res = c.move(parseUci(uci));
    playMoveSound(res);
    setRetry({ ...retry, status: 'checking', fen: c.fen(), tried: uci });
    const run = ++retryRun.current;
    let ok = uci === m.bestUci || c.isCheckmate();
    if (!ok) {
      const r = await getAnalysisEngine().analyze(c.fen(), { depth: Math.min(14, settings.reviewDepth) }).catch(() => null);
      if (run !== retryRun.current) return true;
      // nelle posizioni finite (stallo, patta) il motore non dà linee
      if (r?.lines[0] || c.isGameOver()) {
        const cp = r?.lines[0] ? lineToWhiteCp(r.lines[0], c.turn()) : 0;
        const mover = (x: number) => (m.color === 'w' ? winProb(x) : 1 - winProb(x));
        ok = mover(m.evalBefore) - mover(cp) < 0.05;
      } else {
        // controllo interrotto: non è un errore di chi gioca, si riprova
        setRetry((rt) => (rt ? { ...rt, status: 'try', fen: m.fenBefore, tried: undefined } : rt));
        return true;
      }
    }
    setRetry((rt) => (rt && rt.ply === retry.ply ? { ...rt, status: ok ? 'ok' : 'ko' } : rt));
    play(ok ? 'good' : 'bad');
    return true;
  };

  const boardFen = retry ? retry.fen : fens[ply];
  const lastMove = retry
    ? retry.tried ? ([retry.tried.slice(0, 2), retry.tried.slice(2, 4)] as [string, string]) : null
    : ply > 0 && mv ? ([mv.uci.slice(0, 2), mv.uci.slice(2, 4)] as [string, string]) : null;
  const top = orientation === 'white' ? 'b' : 'w';
  const bottom = top === 'w' ? 'b' : 'w';
  const nameOf = (c: 'w' | 'b') => (c === 'w' ? game.white : game.black);
  const eloOf = (c: 'w' | 'b') => (c === 'w' ? game.whiteElo : game.blackElo);
  const avOf = (c: 'w' | 'b') => avatarFor(game, c, settings.avatar);

  return (
    <div className="game-layout">
      <div className="board-col">
        <EvalBar cp={cur} orientation={orientation} label={review ? evalLabel(cur) : '…'} />
        <div className="board-stack">
          <PlayerBar name={nameOf(top)} elo={eloOf(top)} color={top} fen={boardFen} startFen={startFen} avatar={avOf(top)} />
          <Board
            fen={boardFen}
            orientation={orientation}
            movable={retry?.status === 'try' ? (retry.fen.split(' ')[1] as 'w' | 'b') : 'none'}
            onMove={(u) => { onRetryMove(u); return true; }}
            lastMove={lastMove}
            arrows={arrows}
            badge={!retry && mv ? { square: mv.uci.slice(2, 4), cls: mv.cls } : null}
          />
          <PlayerBar name={nameOf(bottom)} elo={eloOf(bottom)} color={bottom} fen={boardFen} startFen={startFen} avatar={avOf(bottom)} />
        </div>
      </div>

      <div className="side-panel">
        <div className="side-head review-head">
          <span className="review-star"><Icon name="star" /></span>
          <div className="grow">
            <h3>Revisione partita</h3>
            <div className="muted small">{game.termination ? `${game.result} · ${game.termination}` : game.result}</div>
          </div>
          <button className="btn icon ghost" title="Gira" onClick={() => setOrientation((o) => (o === 'white' ? 'black' : 'white'))}><Icon name="flip" /></button>
        </div>

        {!review ? (
          <div className="side-body">
            {progress ? (
              <div className="col" style={{ marginTop: 30, alignItems: 'center', gap: 16 }}>
                <div className="spinner" style={{ width: 40, height: 40, borderWidth: 3 }} />
                <h3>Il coach sta analizzando la partita…</h3>
                <div className="progress" style={{ width: '100%' }}><div style={{ width: `${(progress.done / progress.total) * 100}%` }} /></div>
                <div className="muted small">{progress.done < 60 ? 'Prima lettura della partita' : 'Controllo più a fondo dei momenti critici'} · {progress.done}%</div>
              </div>
            ) : (
              <div className="col" style={{ marginTop: 20 }}>
                {error && <div className="bad">{error}</div>}
                {!game.moves.length ? <div className="muted">La partita non ha mosse da analizzare.</div> : <button className="btn primary big" onClick={() => run()}>Analizza la partita</button>}
              </div>
            )}
          </div>
        ) : view === 'summary' ? (
          <SummaryView review={review} game={game} avOf={avOf} onStart={() => { setView('moves'); setPly(1); }} onRetry={startRetry} mistakes={myMistakes.map((m) => m.ply)} onReanalyze={(d) => { updateGame(game.id, { review: undefined }); setTimeout(() => run(d), 0); }} setPly={(p) => { setView('moves'); setPly(p); }} classes={classes!} ply={ply} />
        ) : (
          <>
            <div className="side-body">
              {retry ? (
                <RetryBox retry={retry} review={review} onNext={() => {
                  const idx = myMistakes.findIndex((m) => m.ply === retry.ply);
                  const n = myMistakes[idx + 1];
                  if (n) startRetry(n.ply);
                  else { setRetry(null); setPly(retry.ply); }
                }} onShow={() => { setRetry(null); setPly(retry.ply); }} onAgain={() => startRetry(retry.ply)} />
              ) : mv ? (
                <div className="coach" key={ply}>
                  <img className="coach-av" src={svgSrc(COACH_AVATAR)} alt="" />
                  <ClassIcon cls={mv.cls} size={30} />
                  <div className="col" style={{ gap: 6 }}>
                    <div className="ttl" style={{ color: CLASS_INFO[mv.cls].color }}>
                      {sanIt(mv.san, settings.italianNotation)} · {CLASS_INFO[mv.cls].label}
                    </div>
                    <div style={{ fontSize: 13, lineHeight: 1.5 }}>{mv.comment}</div>
                    <div className="row small muted">
                      <span>Valutazione: <b className="mono" style={{ color: 'var(--text)' }}>{evalLabel(mv.evalAfter, true)}</b></span>
                      {['inaccuracy', 'mistake', 'blunder', 'miss'].includes(mv.cls) && (!myColor || mv.color === myColor) && (
                        <button className="btn" style={{ padding: '4px 10px', marginLeft: 'auto' }} onClick={() => startRetry(mv.ply)}><Icon name="retry" size={14} /> Riprova</button>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="coach">
                  <Icon name="learn" size={28} className="accent" />
                  <div>Posizione iniziale. Usa le frecce o clicca le mosse per seguire la revisione. {review.opening && <div className="muted small">Apertura: {review.opening}</div>}</div>
                </div>
              )}

              {mv && !retry && mv.bestLine.length > 0 && mv.uci !== mv.bestUci && (
                <div className="engine-line" onClick={() => nav({ page: 'analysis', fen: mv.fenBefore })} title="Apri nella scheda Analisi">
                  <span className="ev good">Migliore</span>
                  <span className="ln">{formatLine(mv.fenBefore, mv.bestLine.slice(0, 8), settings.italianNotation)}</span>
                </div>
              )}

              <EvalGraph evals={review.evals} current={ply} onSelect={(p) => { setRetry(null); setPly(p); }} classes={classes} />
              <MoveList moves={game.moves} current={ply} onSelect={(p) => { setRetry(null); setPly(p); }} classes={classes} startPly={startFen.split(' ')[1] === 'b' ? 1 : 0} />
            </div>
            <div style={{ padding: '10px 16px 0' }}>
              <NavButtons ply={ply} max={fens.length - 1} setPly={(p) => { setRetry(null); setPly(p); }} />
            </div>
            <div className="side-foot">
              <button className="btn" onClick={() => setView('summary')}>Riepilogo</button>
              <button className="btn" onClick={nextKey} disabled={!keyMoments.length}><Icon name="target" /> Momento chiave</button>
              <label className="row small" style={{ marginLeft: 'auto' }}><input type="checkbox" checked={showBest} onChange={(e) => setShowBest(e.target.checked)} /> Freccia migliore</label>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function SummaryView({ review, game, avOf, onStart, onRetry, mistakes, onReanalyze, setPly, classes, ply }: {
  review: ReviewData; game: SavedGame; avOf: (c: 'w' | 'b') => string | undefined; onStart: () => void; onRetry: (ply: number) => void; mistakes: number[]; onReanalyze: (d: number) => void; setPly: (p: number) => void; classes: (MoveClass | undefined)[]; ply: number;
}) {
  const shown: MoveClass[] = [...CLASS_ORDER];
  const player = (c: 'w' | 'b') => {
    const av = avOf(c);
    const name = c === 'w' ? game.white : game.black;
    return (
      <div className="rv-player">
        <div className={'rv-av' + (c === 'b' ? ' dark' : '')}>{av ? <img src={av} alt="" /> : <span>{name[0]}</span>}</div>
        <div className="rv-pname" title={name}>{name}</div>
      </div>
    );
  };
  return (
    <>
      <div className="side-body rv-summary">
        <div className="rv-coach">
          <img src={svgSrc(COACH_AVATAR)} alt="" />
          <div className="end-bubble">{review.summary}</div>
        </div>
        <EvalGraph evals={review.evals} current={ply} onSelect={setPly} classes={classes} />

        <div className="rv-grid">
          <span className="rv-label">Giocatori</span>
          {player('w')}
          <span className="rv-score">{game.result === '1/2-1/2' ? '½-½' : game.result}</span>
          {player('b')}

          <span className="rv-label">Precisione</span>
          <span className="rv-acc light">{review.accuracy.w.toFixed(1)}</span>
          <span />
          <span className="rv-acc dark">{review.accuracy.b.toFixed(1)}</span>
        </div>

        <div className="rv-table">
          {shown.map((c) => (
            <div key={c} className="rv-row">
              <span className="rv-label">{CLASS_INFO[c].label}</span>
              <span className="rv-n" style={{ color: CLASS_INFO[c].color }}>{review.counts.w[c]}</span>
              <ClassIcon cls={c} size={22} />
              <span className="rv-n" style={{ color: CLASS_INFO[c].color }}>{review.counts.b[c]}</span>
            </div>
          ))}
        </div>

        <div className="rv-table">
          <div className="rv-row">
            <span className="rv-label">Prestazione</span>
            <span className="rv-elo">{review.estElo.w}</span>
            <span />
            <span className="rv-elo">{review.estElo.b}</span>
          </div>
          {(['apertura', 'mediogioco', 'finale'] as const).map((p) => (
            <PhaseRow key={p} label={p} w={review.phases.w[p]} b={review.phases.b[p]} />
          ))}
        </div>
        {review.opening && <div className="small"><span className="muted">Apertura:</span> {review.opening}</div>}
        <div className="row small muted">
          Profondità {review.depth}
          <button className="btn ghost" style={{ padding: '2px 8px', marginLeft: 'auto' }} onClick={() => onReanalyze(Math.min(22, review.depth + 4))}>Rianalizza più a fondo</button>
        </div>
      </div>
      <div className="side-foot">
        <button className="btn primary big grow" onClick={onStart}>Inizia revisione</button>
        {mistakes.length > 0 && <button className="btn" onClick={() => onRetry(mistakes[0])}><Icon name="retry" /> Impara dagli errori ({mistakes.length})</button>}
      </div>
    </>
  );
}

function avatarFor(game: SavedGame, c: 'w' | 'b', myAvatar: string): string | undefined {
  if (game.playerColor === c) return profileAvatarSrc(myAvatar);
  if (game.mode === 'online' && game.oppAvatar) return profileAvatarSrc(game.oppAvatar);
  if (game.mode === 'bot' && game.botId) {
    const b = BOTS.find((x) => x.id === game.botId) ?? BOTS.find((x) => game.botId!.startsWith('custom') && x.id === 'nucleo');
    return svgSrc(botAvatar(b ?? { ...BOTS[0], id: 'custom' }));
  }
  return undefined;
}

function PhaseRow({ label, w, b }: { label: string; w: number | null; b: number | null }) {
  const col = (v: number | null) => (v === null ? 'var(--muted)' : v >= 85 ? 'var(--good)' : v >= 65 ? 'var(--warn)' : 'var(--bad)');
  return (
    <div className="rv-row">
      <span className="rv-label" style={{ textTransform: 'capitalize' }}>{label}</span>
      <span className="rv-n" style={{ color: col(w) }}>{w ?? '–'}</span>
      <span />
      <span className="rv-n" style={{ color: col(b) }}>{b ?? '–'}</span>
    </div>
  );
}

function RetryBox({ retry, review, onNext, onShow, onAgain }: { retry: { ply: number; status: string }; review: ReviewData; onNext: () => void; onShow: () => void; onAgain: () => void }) {
  const m = review.moves[retry.ply - 1];
  return (
    <div className={'status-box ' + (retry.status === 'ok' ? 'ok' : retry.status === 'ko' ? 'ko' : '')} style={{ flexDirection: 'column', alignItems: 'stretch' }}>
      <div className="row">
        <Icon name="retry" className="accent" />
        <b>Impara dagli errori · mossa {moveNumber(m)}</b>
      </div>
      {retry.status === 'try' && <div>Nella partita hai giocato <b>{sanIt(m.san)}</b> ({CLASS_INFO[m.cls].label.toLowerCase()}). Trova una mossa migliore per {m.color === 'w' ? 'il Bianco' : 'il Nero'}.</div>}
      {retry.status === 'checking' && <div className="row"><span className="spinner" /> Controllo…</div>}
      {retry.status === 'ok' && <div className="good"><b>Esatto!</b> Questa mossa mantiene la posizione. Il motore suggeriva {sanIt(m.bestSan)}.</div>}
      {retry.status === 'ko' && <div className="bad"><b>Non ancora.</b> Questa mossa non è abbastanza buona.</div>}
      <div className="row wrap">
        {retry.status === 'ko' && <button className="btn" onClick={onAgain}>Riprova</button>}
        {retry.status !== 'checking' && <button className="btn" onClick={onShow}>Mostra soluzione</button>}
        {(retry.status === 'ok' || retry.status === 'ko') && <button className="btn primary" onClick={onNext}>Prossimo errore</button>}
      </div>
    </div>
  );
}

function evalLabel(cp: number, sign = false) {
  if (Math.abs(cp) >= 10000) return '#';
  if (Math.abs(cp) >= 9000) return (cp > 0 ? (sign ? '+' : '') : '-') + 'M' + Math.max(1, Math.round((10000 - Math.abs(cp)) / 10));
  const v = (cp / 100).toFixed(1);
  return sign && cp > 0 ? '+' + v : cp < 0 && !sign ? v.slice(1) : v;
}
