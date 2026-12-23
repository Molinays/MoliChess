import { useEffect, useMemo, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import { Board, type Arrow } from '../components/Board';
import { Icon } from '../components/Icon';
import { Rich } from '../components/Widgets';
import { CURRICULUM } from '../data/curriculum';
import type { Block, Exercise, Lesson, Stage } from '../data/types';
import { START_FEN, formatLine, parseUci, sanIt, uciToSan } from '../lib/chess';
import { play, playMoveSound } from '../lib/sound';
import { markActivity, profileStore, useProfile, useSettings } from '../lib/storage';
import { getBotEngine } from '../engine/stockfish';
import { BOTS } from '../engine/bots';
import { useNav } from '../App';

export function Learn({ stageId, lessonId }: { stageId?: string; lessonId?: string }) {
  const [open, setOpen] = useState<{ stage: Stage; lesson: Lesson } | null>(() => {
    if (!lessonId) return null;
    for (const s of CURRICULUM) for (const l of s.lessons) if (l.id === lessonId) return { stage: s, lesson: l };
    return null;
  });
  if (open) return <LessonView stage={open.stage} lesson={open.lesson} onClose={() => setOpen(null)} onOpen={(s, l) => setOpen({ stage: s, lesson: l })} />;
  return <Path focus={stageId} onOpen={(s, l) => setOpen({ stage: s, lesson: l })} />;
}

export function currentStage(rating: number): Stage {
  return CURRICULUM.find((s) => rating >= s.eloFrom && rating < s.eloTo) ?? (rating < CURRICULUM[0].eloFrom ? CURRICULUM[0] : CURRICULUM[CURRICULUM.length - 1]);
}

function Path({ focus, onOpen }: { focus?: string; onOpen: (s: Stage, l: Lesson) => void }) {
  const p = useProfile();
  const nav = useNav();
  const cur = currentStage(p.rating);
  const total = CURRICULUM.reduce((a, s) => a + s.lessons.length, 0);
  const done = p.lessonsDone.length;
  const refs = useRef<Record<string, HTMLDivElement | null>>({});
  useEffect(() => {
    // scorre solo se si arriva da un collegamento a un livello preciso: altrimenti la pagina parte dall'inizio
    if (focus) refs.current[focus]?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }, [focus, cur.id]);

  return (
    <div className="page">
      <div className="page-head">
        <div className="grow">
          <h1>Percorso da 100 a 2500</h1>
          <p>Un piano completo, livello per livello: lezioni, esercizi interattivi, finali da giocare e abitudini di allenamento.</p>
        </div>
        <div style={{ minWidth: 240 }}>
          <div className="row small"><span className="muted grow">Lezioni completate</span><b>{done}/{total}</b></div>
          <div className="progress" style={{ marginTop: 6 }}><div style={{ width: `${(done / Math.max(1, total)) * 100}%` }} /></div>
        </div>
      </div>
      <div className="card" style={{ borderLeft: '3px solid var(--accent)' }}>
        <div className="row">
          <div className="grow">
            <div className="muted small">IL TUO LIVELLO ATTUALE · rating {p.rating}</div>
            <h2 style={{ marginTop: 4 }}>{cur.title}</h2>
            <div className="muted" style={{ marginTop: 4 }}>{cur.summary}</div>
          </div>
          <button className="btn primary" onClick={() => {
            const next = cur.lessons.find((l) => !p.lessonsDone.includes(l.id)) ?? cur.lessons[0];
            onOpen(cur, next);
          }}>Continua il percorso</button>
        </div>
      </div>
      {CURRICULUM.map((s) => {
        const sd = s.lessons.filter((l) => p.lessonsDone.includes(l.id)).length;
        const bot = BOTS.reduce((a, b) => (Math.abs(b.elo - s.recommendedBotElo) < Math.abs(a.elo - s.recommendedBotElo) ? b : a));
        return (
          <div key={s.id} ref={(el) => { refs.current[s.id] = el; }} className={'stage' + (s.id === cur.id ? ' current' : '')}>
            <div className="elo">
              Elo<b>{s.eloFrom}</b>→ {s.eloTo}
              <div className="progress" style={{ marginTop: 10 }}><div style={{ width: `${(sd / s.lessons.length) * 100}%` }} /></div>
              <div className="small" style={{ marginTop: 4 }}>{sd}/{s.lessons.length}</div>
            </div>
            <div>
              <div className="row">
                <h2 className="grow">{s.title}</h2>
                {s.id === cur.id && <span className="tag accent">Sei qui</span>}
              </div>
              <div className="muted" style={{ marginTop: 4 }}>{s.summary}</div>
              <div className="grid c2" style={{ marginTop: 12, gap: 16 }}>
                <div>
                  <div className="muted small" style={{ marginBottom: 4 }}>OBIETTIVI</div>
                  <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, lineHeight: 1.6 }}>{s.goals.map((g, i) => <li key={i}>{g}</li>)}</ul>
                </div>
                <div>
                  <div className="muted small" style={{ marginBottom: 4 }}>ROUTINE DI ALLENAMENTO</div>
                  <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, lineHeight: 1.6 }}>{s.habits.map((g, i) => <li key={i}>{g}</li>)}</ul>
                </div>
              </div>
              <div className="lesson-list">
                {s.lessons.map((l) => (
                  <button key={l.id} className={'lesson-item' + (p.lessonsDone.includes(l.id) ? ' done' : '')} onClick={() => onOpen(s, l)}>
                    <span className="ck">{p.lessonsDone.includes(l.id) ? '✓' : ''}</span>
                    <span className="grow">{l.title}</span>
                    <span className="muted small">{l.minutes}′</span>
                  </button>
                ))}
              </div>
              <div className="row" style={{ marginTop: 12 }}>
                <span className="muted small grow">Avversario consigliato: <b style={{ color: 'var(--text)' }}>{bot.name} ({bot.elo})</b></span>
                <button className="btn" onClick={() => nav({ page: 'play', botId: bot.id })}><Icon name="play" size={16} /> Gioca</button>
                <button className="btn" onClick={() => nav({ page: 'puzzles', mode: 'rated' })}><Icon name="puzzle" size={16} /> Puzzle</button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function LessonView({ stage, lesson, onClose, onOpen }: { stage: Stage; lesson: Lesson; onClose: () => void; onOpen: (s: Stage, l: Lesson) => void }) {
  const p = useProfile();
  const done = p.lessonsDone.includes(lesson.id);
  const idx = stage.lessons.findIndex((l) => l.id === lesson.id);
  const nextLesson = stage.lessons[idx + 1] ?? (() => {
    const si = CURRICULUM.findIndex((s) => s.id === stage.id);
    const ns = CURRICULUM[si + 1];
    return ns ? ns.lessons[0] : null;
  })();
  const nextStage = stage.lessons[idx + 1] ? stage : CURRICULUM[CURRICULUM.findIndex((s) => s.id === stage.id) + 1];
  const mainRef = useRef<HTMLDivElement>(null);
  useEffect(() => { mainRef.current?.scrollIntoView(); }, [lesson.id]);

  const complete = () => {
    markActivity();
    if (!done) profileStore.set((pr) => ({ ...pr, lessonsDone: [...pr.lessonsDone, lesson.id] }));
    play('good');
    if (nextLesson && nextStage) onOpen(nextStage, nextLesson);
    else onClose();
  };

  return (
    <div className="page" ref={mainRef}>
      <div className="lesson">
        <div className="row">
          <button className="btn ghost" onClick={onClose}>← Percorso</button>
          <span className="muted small">{stage.title} · lezione {idx + 1} di {stage.lessons.length}</span>
        </div>
        <h1>{lesson.title}</h1>
        <div className="muted small">{lesson.minutes} minuti {done && <span className="good">· completata ✓</span>}</div>
        {lesson.content.map((b, i) => <BlockView key={lesson.id + i} b={b} id={lesson.id + '-' + i} />)}
        <div className="row" style={{ marginTop: 20, borderTop: '1px solid var(--line)', paddingTop: 20 }}>
          <button className="btn primary big" onClick={complete}><Icon name="check" /> {done ? 'Avanti' : 'Segna come completata'}{nextLesson ? ' → ' + nextLesson.title : ''}</button>
        </div>
      </div>
    </div>
  );
}

function BlockView({ b, id }: { b: Block; id: string }) {
  switch (b.type) {
    case 'h': return <h2>{b.text}</h2>;
    case 'p': return <p><Rich text={b.text} /></p>;
    case 'list': return <ul>{b.items.map((t, i) => <li key={i}><Rich text={t} /></li>)}</ul>;
    case 'tip': return <div className="tip"><Rich text={b.text} /></div>;
    case 'warn': return <div className="warn"><Rich text={b.text} /></div>;
    case 'board': return <StaticBoard fen={b.fen} caption={b.caption} arrows={b.arrows} highlights={b.highlights} orientation={b.orientation} />;
    case 'line': return <LineViewer fen={b.fen ?? START_FEN} moves={b.moves} caption={b.caption} />;
    case 'exercise': return <ExerciseView ex={b.exercise} id={id} />;
    case 'drill': return <DrillView fen={b.fen} goal={b.goal} caption={b.caption} />;
  }
}

function StaticBoard({ fen, caption, arrows, highlights, orientation }: { fen: string; caption: string; arrows?: string[]; highlights?: string[]; orientation?: 'white' | 'black' }) {
  const ar: Arrow[] = (arrows ?? []).map((a) => ({ from: a.slice(0, 2), to: a.slice(2, 4), color: '#5b8def' }));
  return (
    <div className="lesson-board">
      <Board fen={fen} arrows={ar} orientation={orientation} marks={(highlights ?? []).map((s) => ({ square: s, color: 'rgba(91,141,239,.5)' }))} />
      <div className="col"><Rich text={caption} /></div>
    </div>
  );
}

function LineViewer({ fen, moves, caption }: { fen: string; moves: string; caption: string }) {
  const settings = useSettings();
  const states = useMemo(() => {
    const c = new Chess(fen);
    const out = [{ fen: c.fen(), last: null as [string, string] | null, san: '' }];
    for (const s of moves.split(' ').filter(Boolean)) {
      try {
        const m = c.move(s);
        out.push({ fen: c.fen(), last: [m.from, m.to], san: m.san });
      } catch { break; }
    }
    return out;
  }, [fen, moves]);
  const [i, setI] = useState(0);
  const sans = states.slice(1).map((s) => s.san);
  return (
    <div className="lesson-board">
      <Board fen={states[i].fen} lastMove={states[i].last} orientation={fen.split(' ')[1] === 'b' ? 'black' : 'white'} />
      <div className="col">
        <Rich text={caption} />
        <div className="mono small muted">{formatLine(fen, sans, settings.italianNotation)}</div>
        <div className="row">
          <button className="btn" onClick={() => setI(0)} disabled={i === 0}>⏮</button>
          <button className="btn" onClick={() => setI(Math.max(0, i - 1))} disabled={i === 0}>◀</button>
          <button className="btn primary" onClick={() => { const n = Math.min(states.length - 1, i + 1); setI(n); play('move-self'); }} disabled={i >= states.length - 1}>▶ Avanti</button>
          <span className="muted small">{i}/{states.length - 1}</span>
        </div>
      </div>
    </div>
  );
}

export function ExerciseView({ ex, id }: { ex: Exercise; id: string }) {
  const p = useProfile();
  const settings = useSettings();
  const [fen, setFen] = useState(ex.fen);
  const [step, setStep] = useState(0);
  const [status, setStatus] = useState<'play' | 'ok' | 'ko' | 'done'>('play');
  const [last, setLast] = useState<[string, string] | null>(null);
  const [hint, setHint] = useState(false);
  const solver = ex.fen.split(' ')[1] as 'w' | 'b';
  const wasDone = p.exercisesDone.includes(id);
  const [gaveUp, setGaveUp] = useState(false);
  const reply = useRef(0); // risposta in arrivo, da fermare se si chiede la soluzione o si esce
  useEffect(() => () => clearTimeout(reply.current), []);

  const reset = () => { setFen(ex.fen); setStep(0); setStatus('play'); setLast(null); setHint(false); setGaveUp(false); };

  const onMove = (uci: string) => {
    if (status !== 'play') return false;
    const c = new Chess(fen);
    let m;
    try { m = c.move(parseUci(uci)); } catch { return false; }
    setFen(c.fen());
    setLast([m.from, m.to]);
    playMoveSound(m);
    if (uci !== ex.solution[step] && !c.isCheckmate()) {
      setStatus('ko');
      play('bad');
      return true;
    }
    if (step + 1 >= ex.solution.length || c.isCheckmate()) {
      setStatus('done');
      play('good');
      if (!wasDone) profileStore.set((pr) => ({ ...pr, exercisesDone: [...pr.exercisesDone, id] }));
      return true;
    }
    setStatus('ok');
    reply.current = window.setTimeout(() => {
      const m2 = c.move(parseUci(ex.solution[step + 1]));
      setFen(c.fen());
      setLast([m2.from, m2.to]);
      playMoveSound(m2);
      setStep(step + 2);
      setStatus('play');
    }, 450);
    return true;
  };

  const retry = () => {
    const c = new Chess(ex.fen);
    for (let i = 0; i < step; i++) c.move(parseUci(ex.solution[i]));
    setFen(c.fen());
    setStatus('play');
  };

  const solText = useMemo(() => {
    const c = new Chess(ex.fen);
    return ex.solution.map((u) => { const s = uciToSan(c.fen(), u); c.move(parseUci(u)); return sanIt(s, settings.italianNotation); }).join(' ');
  }, [ex, settings.italianNotation]);

  const exp = ex.solution[step];
  return (
    <div className="lesson-board" style={{ borderLeft: '3px solid var(--accent)' }}>
      <Board fen={fen} orientation={solver === 'w' ? 'white' : 'black'} movable={status === 'play' ? solver : 'none'} onMove={onMove} lastMove={last} hintSquare={hint && status === 'play' ? exp?.slice(0, 2) : null} />
      <div className="col">
        <div className="row"><span className="tag accent">Esercizio</span>{wasDone && <span className="good small">✓ risolto</span>}</div>
        <b><Rich text={ex.prompt} /></b>
        <div className="muted small">Muove il {solver === 'w' ? 'Bianco' : 'Nero'}.</div>
        {status === 'ok' && <div className="good">Giusto! Continua…</div>}
        {status === 'ko' && <div className="bad">Non è la mossa migliore. Riprova!</div>}
        {status === 'done' && (
          <div className="col" style={{ gap: 6 }}>
            {gaveUp ? <b>Soluzione</b> : <div className="good"><b>Esatto!</b></div>}
            <div className="small"><Rich text={ex.explanation} /></div>
          </div>
        )}
        {hint && ex.hint && status !== 'done' && <div className="tip small"><Rich text={ex.hint} /></div>}
        <div className="row wrap">
          {status === 'ko' && <button className="btn" onClick={retry}><Icon name="retry" size={16} /> Riprova</button>}
          {status !== 'done' && !hint && <button className="btn" onClick={() => setHint(true)}><Icon name="hint" size={16} /> Aiuto</button>}
          {status !== 'done' && <button className="btn ghost" onClick={() => { clearTimeout(reply.current); setGaveUp(true); setStatus('done'); }}>Soluzione</button>}
          {status === 'done' && <button className="btn" onClick={reset}>Rifai</button>}
        </div>
        {status === 'done' && <div className="mono small muted">{solText}</div>}
      </div>
    </div>
  );
}

function DrillView({ fen: startFen, goal, caption }: { fen: string; goal: 'win' | 'draw'; caption: string }) {
  const [fen, setFen] = useState(startFen);
  const [last, setLast] = useState<[string, string] | null>(null);
  const [plies, setPlies] = useState(0);
  const [result, setResult] = useState<'' | 'win' | 'fail' | 'draw-ok'>('');
  const [thinking, setThinking] = useState(false);
  const user = startFen.split(' ')[1] as 'w' | 'b';
  const turn = fen.split(' ')[1] as 'w' | 'b';
  const token = useRef(0);

  const end = (c: Chess) => {
    if (c.isCheckmate()) {
      const userWon = c.turn() !== user;
      setResult(userWon ? 'win' : 'fail');
      play(userWon ? 'good' : 'bad');
      return true;
    }
    if (c.isDraw() || c.isStalemate()) {
      setResult(goal === 'draw' ? 'draw-ok' : 'fail');
      play(goal === 'draw' ? 'good' : 'bad');
      return true;
    }
    return false;
  };

  useEffect(() => {
    if (turn === user || result) return;
    const t = ++token.current;
    setThinking(true);
    getBotEngine().setOption('UCI_LimitStrength', false);
    getBotEngine().analyze(fen, { movetime: 400, depth: 18 }).then((r) => {
      if (t !== token.current) return;
      const c = new Chess(fen);
      const m = c.move(parseUci(r.bestmove));
      setThinking(false);
      setFen(c.fen());
      setLast([m.from, m.to]);
      playMoveSound(m);
      setPlies((x) => x + 1);
      end(c);
    }).catch(() => setThinking(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fen]);

  useEffect(() => () => { token.current++; }, []);

  const onMove = (uci: string) => {
    if (result || turn !== user) return false;
    const c = new Chess(fen);
    let m;
    try { m = c.move(parseUci(uci)); } catch { return false; }
    setFen(c.fen());
    setLast([m.from, m.to]);
    playMoveSound(m);
    const n = plies + 1;
    setPlies(n);
    if (!end(c) && goal === 'draw' && n >= 40) { setResult('draw-ok'); play('good'); }
    return true;
  };

  return (
    <div className="lesson-board" style={{ borderLeft: '3px solid var(--good)' }}>
      <Board fen={fen} orientation={user === 'w' ? 'white' : 'black'} movable={!result && !thinking ? user : 'none'} onMove={onMove} lastMove={last} />
      <div className="col">
        <div className="row"><span className="tag" style={{ borderColor: 'var(--good)', color: 'var(--good)' }}>Allenamento contro il motore</span></div>
        <b>{goal === 'win' ? 'Obiettivo: vinci (dai scacco matto).' : 'Obiettivo: ottieni la patta (resisti 20 mosse o pareggia).'}</b>
        <Rich text={caption} />
        <div className="muted small">Giochi col {user === 'w' ? 'Bianco' : 'Nero'} · mosse giocate: {Math.ceil(plies / 2)}</div>
        {thinking && <div className="row muted small"><span className="spinner" /> Il motore pensa…</div>}
        {result === 'win' && <div className="good"><b>Scacco matto! Obiettivo raggiunto.</b></div>}
        {result === 'draw-ok' && <div className="good"><b>Patta ottenuta! Ottima difesa.</b></div>}
        {result === 'fail' && <div className="bad"><b>Obiettivo mancato.</b> Riprova: la tecnica si impara ripetendo.</div>}
        <div className="row"><button className="btn" onClick={() => { token.current++; setFen(startFen); setLast(null); setPlies(0); setResult(''); setThinking(false); }}><Icon name="retry" size={16} /> Ricomincia</button></div>
      </div>
    </div>
  );
}
