import { useMemo } from 'react';
import { Icon } from '../components/Icon';
import { Board } from '../components/Board';
import { Stat } from '../components/Widgets';
import { useNav } from '../App';
import { DEFAULT_PROFILE, dayKey, useGames, useProfile, useSettings, currentStreak } from '../lib/storage';
import { BOTS } from '../engine/bots';
import { currentStage } from './Learn';
import { PUZZLES } from '../data/puzzles';

export function Home() {
  const nav = useNav();
  const p = useProfile();
  const s = useSettings();
  const games = useGames();
  const stage = currentStage(p.rating);
  const nextLesson = stage.lessons.find((l) => !p.lessonsDone.includes(l.id)) ?? stage.lessons[0];
  const suggestedBot = BOTS.reduce((a, b) => (Math.abs(b.elo - (p.rating + 100)) < Math.abs(a.elo - (p.rating + 100)) ? b : a));
  const today = dayKey();
  // rating di inizio giornata: così risolvendo altri puzzle quello del giorno non cambia
  const dailyRating = p.puzzleHistory.filter((h) => dayKey(new Date(h.t)) !== today).pop()?.r ?? (p.puzzleHistory.length ? DEFAULT_PROFILE.puzzleRating : p.puzzleRating);
  const daily = useMemo(() => {
    // puzzle del giorno: deterministico per data, vicino al rating
    let h = 0;
    for (const ch of today) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    const pool = PUZZLES.filter((z) => Math.abs(z.rating - dailyRating) < 300);
    const list = pool.length ? pool : PUZZLES;
    return list[h % list.length];
  }, [today, dailyRating]);
  const dailyDone = p.solvedIds.includes(daily.id);
  const recent = games.slice(0, 5);
  const toReview = games.find((g) => !g.review && g.moves.length > 6);
  const streak = currentStreak(p.streakDays);

  return (
    <div className="page">
      <div className="hero">
        <div className="hero-main">
          <span className="bigpiece">♞</span>
          <div className="muted small">BENTORNATO{s.playerName.trim() && s.playerName !== 'Tu' ? ', ' + s.playerName.trim().toUpperCase() : ''}</div>
          <h1 style={{ fontSize: 32 }}>Da {p.rating} a 2500.<br />Una mossa alla volta.</h1>
          <div className="muted" style={{ maxWidth: 480 }}>Livello attuale: <b style={{ color: 'var(--text)' }}>{stage.title}</b>. Prossima lezione: <b style={{ color: 'var(--text)' }}>{nextLesson.title}</b>.</div>
          <div className="row wrap" style={{ marginTop: 6 }}>
            <button className="btn primary big" onClick={() => nav({ page: 'play', botId: suggestedBot.id })}><Icon name="play" /> Gioca contro {suggestedBot.name} ({suggestedBot.elo})</button>
            <button className="btn big" onClick={() => nav({ page: 'learn', lessonId: nextLesson.id })}><Icon name="learn" /> Continua il percorso</button>
          </div>
        </div>
        <div className="card click" onClick={() => nav({ page: 'puzzles', mode: 'rated', puzzleId: daily.id })} style={{ display: 'flex', gap: 16 }}>
          <div className="thumb" style={{ width: 170, flexShrink: 0 }}>
            <Board fen={daily.fen} orientation={daily.fen.split(' ')[1] === 'b' ? 'black' : 'white'} />
          </div>
          <div className="col">
            <span className="tag accent">Puzzle del giorno</span>
            <h3>Muove il {daily.fen.split(' ')[1] === 'b' ? 'Nero' : 'Bianco'}</h3>
            <div className="muted small">Difficoltà circa {daily.rating}. Allena la tattica ogni giorno: è il modo più rapido per salire di livello.</div>
            <span className="btn" style={{ marginTop: 'auto' }}>{dailyDone ? 'Risolto ✓' : 'Risolvi'} <Icon name="play" size={14} /></span>
          </div>
        </div>
      </div>

      <div className="grid c4">
        <Stat label="Rating partite" value={p.rating} sub={p.ratingHistory.length ? `${p.ratingHistory.length} partite valutate` : 'Gioca per calibrarlo'} />
        <Stat label="Rating puzzle" value={p.puzzleRating} sub={`${p.puzzlesSolved} risolti`} />
        <Stat label="Serie" value={`${streak} ${streak === 1 ? 'giorno' : 'giorni'}`} sub="Allenati ogni giorno" />
        <Stat label="Lezioni" value={p.lessonsDone.length} sub={`${p.exercisesDone.length} esercizi risolti`} />
      </div>

      <div className="grid c3">
        <QuickCard icon="bolt" title="Puzzle Rush" text="3 minuti di tattica a ritmo crescente." onClick={() => nav({ page: 'puzzles', mode: 'rush' })} />
        <QuickCard icon="book" title="Aperture" text="Studia e allena il tuo repertorio mossa per mossa." onClick={() => nav({ page: 'openings' })} />
        <QuickCard icon="analysis" title="Analisi" text="Stockfish 19, importa PGN da chess.com o lichess." onClick={() => nav({ page: 'analysis' })} />
      </div>

      {toReview && (
        <div className="card row" style={{ borderLeft: '3px solid var(--warn)' }}>
          <Icon name="star" className="accent" />
          <div className="grow">
            <b>Hai una partita da rivedere</b>
            <div className="muted small">{toReview.white} – {toReview.black} · {toReview.result}. I giocatori che migliorano più in fretta rivedono ogni partita.</div>
          </div>
          <button className="btn primary" onClick={() => nav({ page: 'review', gameId: toReview.id })}>Revisione</button>
        </div>
      )}

      <div className="grid c2">
        <div className="card">
          <div className="row" style={{ marginBottom: 10 }}><h3 className="grow">Ultime partite</h3><button className="btn ghost" onClick={() => nav({ page: 'archive' })}>Tutte</button></div>
          {recent.length ? (
            <table className="tbl"><tbody>
              {recent.map((g) => {
                const r = outcome(g);
                return (
                  <tr key={g.id} className="click" onClick={() => nav({ page: 'review', gameId: g.id })}>
                    <td><span className={'res ' + r.cls}>{r.txt}</span></td>
                    <td>{g.white} – {g.black}</td>
                    <td className="muted small">{g.opening ?? ''}</td>
                    <td className="muted small">{g.review ? `${g.playerColor === 'b' ? g.review.accuracy.b : g.review.accuracy.w}%` : ''}</td>
                  </tr>
                );
              })}
            </tbody></table>
          ) : <div className="muted small">Nessuna partita ancora. Inizia contro un bot!</div>}
        </div>
        <div className="card">
          <h3 style={{ marginBottom: 10 }}>Consigli del coach</h3>
          <ul style={{ margin: 0, paddingLeft: 18, lineHeight: 1.8, fontSize: 13 }}>
            {stage.habits.slice(0, 5).map((h, i) => <li key={i}>{h}</li>)}
          </ul>
        </div>
      </div>
    </div>
  );
}

function QuickCard({ icon, title, text, onClick }: { icon: Parameters<typeof Icon>[0]['name']; title: string; text: string; onClick: () => void }) {
  return (
    <div className="card click" onClick={onClick}>
      <div className="quick"><div className="qi"><Icon name={icon} /></div><div><h3>{title}</h3><div className="muted small">{text}</div></div></div>
    </div>
  );
}

export function outcome(g: { result: string; playerColor?: 'w' | 'b' }) {
  if (g.result === '1/2-1/2') return { txt: '½', cls: 'draw' };
  if (g.result === '*') return { txt: '*', cls: 'draw' };
  if (!g.playerColor) return { txt: g.result === '1-0' ? '1-0' : '0-1', cls: 'draw' };
  const won = (g.result === '1-0') === (g.playerColor === 'w');
  return { txt: won ? 'V' : 'P', cls: won ? 'win' : 'loss' };
}
