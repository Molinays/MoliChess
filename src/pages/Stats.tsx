import { useMemo } from 'react';
import { LineChart, Stat } from '../components/Widgets';
import { ClassIcon } from '../components/ClassIcon';
import { CLASS_INFO, CLASS_ORDER, type MoveClass } from '../engine/review';
import { useGames, useProfile, currentStreak } from '../lib/storage';
import { PUZZLE_THEMES } from '../data/puzzles';
import { BOTS } from '../engine/bots';
import { outcome } from './Home';

export function Stats() {
  const p = useProfile();
  const games = useGames();
  const botGames = games.filter((g) => g.mode === 'bot');
  const res = { win: 0, loss: 0, draw: 0 };
  for (const g of botGames) res[outcome(g).cls as 'win' | 'loss' | 'draw']++;

  const reviewed = games.filter((g) => g.review && g.playerColor);
  const agg = useMemo(() => {
    const counts = Object.fromEntries(CLASS_ORDER.map((c) => [c, 0])) as Record<MoveClass, number>;
    let acc = 0;
    const phase = { apertura: [] as number[], mediogioco: [] as number[], finale: [] as number[] };
    const accHistory: { t: number; r: number }[] = [];
    for (const g of reviewed) {
      const c = g.playerColor!;
      for (const k of CLASS_ORDER) counts[k] += g.review!.counts[c][k] ?? 0;
      acc += g.review!.accuracy[c];
      accHistory.push({ t: g.date, r: g.review!.accuracy[c] });
      for (const ph of ['apertura', 'mediogioco', 'finale'] as const) {
        const v = g.review!.phases[c][ph];
        if (v !== null && v !== undefined) phase[ph].push(v);
      }
    }
    const avg = (a: number[]) => (a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : null);
    return { counts, acc: reviewed.length ? Math.round(acc / reviewed.length) : null, phase: { apertura: avg(phase.apertura), mediogioco: avg(phase.mediogioco), finale: avg(phase.finale) }, accHistory: accHistory.reverse() };
  }, [reviewed]);

  const totalMoves = Object.values(agg.counts).reduce((a, b) => a + b, 0);
  const weakest = Object.entries(agg.phase).filter(([, v]) => v !== null).sort((a, b) => (a[1] as number) - (b[1] as number))[0];
  const weakThemes = Object.entries(p.themeStats).filter(([, s]) => s.ok + s.ko >= 3).map(([t, s]) => ({ t, pct: s.ok / (s.ok + s.ko) })).sort((a, b) => a.pct - b.pct).slice(0, 5);
  const openings = useMemo(() => {
    const m = new Map<string, { n: number; score: number }>();
    for (const g of botGames) {
      if (!g.opening) continue;
      const o = m.get(g.opening) ?? { n: 0, score: 0 };
      const r = outcome(g).cls;
      o.n++;
      o.score += r === 'win' ? 1 : r === 'draw' ? 0.5 : 0;
      m.set(g.opening, o);
    }
    return [...m.entries()].sort((a, b) => b[1].n - a[1].n).slice(0, 10);
  }, [botGames]);

  return (
    <div className="page">
      <div className="page-head"><div><h1>Statistiche</h1><p>I tuoi progressi e i punti su cui lavorare.</p></div></div>
      <div className="grid c4">
        <Stat label="Rating partite" value={p.rating} sub={`${botGames.length} partite contro bot`} />
        <Stat label="V / P / Patte" value={`${res.win} / ${res.loss} / ${res.draw}`} sub={botGames.length ? `${Math.round((res.win / botGames.length) * 100)}% vittorie` : ''} />
        <Stat label="Precisione media" value={agg.acc !== null ? agg.acc + '%' : '–'} sub={`${reviewed.length} partite analizzate`} />
        <Stat label="Serie attuale" value={`${currentStreak(p.streakDays)} gg`} sub={`${p.streakDays.length} giorni di allenamento`} />
      </div>
      <div className="grid c2">
        <div className="card"><h3>Rating partite</h3><LineChart points={p.ratingHistory} /></div>
        <div className="card"><h3>Rating puzzle</h3><LineChart points={p.puzzleHistory.slice(-300)} color="#7fbf3f" /></div>
      </div>
      <div className="grid c2">
        <div className="card">
          <h3 style={{ marginBottom: 12 }}>Qualità delle tue mosse</h3>
          {totalMoves ? (
            <div className="col" style={{ gap: 6 }}>
              {CLASS_ORDER.map((c) => (
                <div key={c} className="row">
                  <ClassIcon cls={c} size={18} />
                  <span style={{ width: 140 }}>{CLASS_INFO[c].label}</span>
                  <div className="progress grow" style={{ height: 8 }}><div style={{ width: `${(agg.counts[c] / totalMoves) * 100}%`, background: CLASS_INFO[c].color }} /></div>
                  <span className="muted small" style={{ width: 70, textAlign: 'right' }}>{agg.counts[c]} · {Math.round((agg.counts[c] / totalMoves) * 100)}%</span>
                </div>
              ))}
            </div>
          ) : <div className="muted small">Analizza qualche partita per vedere le statistiche.</div>}
        </div>
        <div className="card">
          <h3 style={{ marginBottom: 12 }}>Su cosa lavorare</h3>
          <div className="col" style={{ gap: 12, fontSize: 13 }}>
            <div className="grid c3">
              {(['apertura', 'mediogioco', 'finale'] as const).map((ph) => (
                <div key={ph} className="acc-box"><div className="muted small" style={{ textTransform: 'capitalize' }}>{ph}</div><div className="v" style={{ fontSize: 22 }}>{agg.phase[ph] ?? '–'}</div></div>
              ))}
            </div>
            {weakest && <div>La fase più debole è <b>{weakest[0]}</b>: {weakest[0] === 'apertura' ? 'studia i principi e allena le tue aperture nella sezione Aperture.' : weakest[0] === 'finale' ? 'gioca i finali del Percorso contro il motore.' : 'fai più puzzle e calcola le varianti candidate prima di muovere.'}</div>}
            {agg.counts.blunder > 0 && totalMoves > 0 && <div>Errori gravi: <b>{(agg.counts.blunder / Math.max(1, reviewed.length)).toFixed(1)}</b> a partita. Prima di ogni mossa controlla: scacchi, catture, minacce.</div>}
            {weakThemes.length > 0 && (
              <div>
                Temi tattici più difficili per te:
                <div className="row wrap" style={{ marginTop: 6, gap: 6 }}>{weakThemes.map((w) => <span key={w.t} className="tag">{PUZZLE_THEMES[w.t] ?? w.t} · {Math.round(w.pct * 100)}%</span>)}</div>
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="grid c2">
        <div className="card">
          <h3 style={{ marginBottom: 10 }}>Aperture più giocate</h3>
          {openings.length ? (
            <table className="tbl"><tbody>{openings.map(([n, o]) => <tr key={n}><td>{n}</td><td>{o.n}</td><td className="muted">{Math.round((o.score / o.n) * 100)}%</td></tr>)}</tbody></table>
          ) : <div className="muted small">Ancora nessun dato.</div>}
        </div>
        <div className="card">
          <h3 style={{ marginBottom: 10 }}>Bot battuti</h3>
          <div className="row wrap" style={{ gap: 6 }}>
            {BOTS.map((b) => (
              <span key={b.id} className="tag" style={p.botsBeaten.includes(b.id) ? { borderColor: 'var(--good)', color: 'var(--good)' } : undefined}>{b.name} {b.elo}</span>
            ))}
          </div>
          {agg.accHistory.length > 1 && <><h3 style={{ margin: '16px 0 6px' }}>Precisione nelle partite</h3><LineChart points={agg.accHistory} height={110} color="#e8c33a" /></>}
        </div>
      </div>
    </div>
  );
}
