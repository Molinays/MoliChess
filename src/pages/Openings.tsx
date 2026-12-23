import { useEffect, useMemo, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import { Board } from '../components/Board';
import { Icon } from '../components/Icon';
import { NavButtons } from '../components/Widgets';
import { OPENINGS } from '../lib/openings';
import type { Opening } from '../data/types';
import { formatLine, sanIt } from '../lib/chess';
import { play, playMoveSound } from '../lib/sound';
import { markActivity, profileStore, useProfile, useSettings } from '../lib/storage';
import { useNav } from '../App';

export function Openings({ name }: { name?: string }) {
  const [sel, setSel] = useState<Opening | null>(() => OPENINGS.find((o) => o.name === name) ?? null);
  // key: ogni linea riparte da capo (la mossa mostrata di quella prima può non esistere in questa)
  if (sel) return <OpeningDetail key={sel.name} o={sel} onBack={() => setSel(null)} onPick={setSel} />;
  return <OpeningList onPick={setSel} />;
}

function OpeningList({ onPick }: { onPick: (o: Opening) => void }) {
  const [q, setQ] = useState('');
  const [side, setSide] = useState<'all' | 'white' | 'black'>('all');
  const [level, setLevel] = useState<'all' | Opening['level']>('all');
  const p = useProfile();
  const families = useMemo(() => {
    const f = new Map<string, Opening[]>();
    const ql = q.toLowerCase();
    for (const o of OPENINGS) {
      if (ql && !(o.name.toLowerCase().includes(ql) || o.eco.toLowerCase().includes(ql) || o.family.toLowerCase().includes(ql))) continue;
      if (side !== 'all' && o.side !== side && o.side !== 'both') continue;
      if (level !== 'all' && o.level !== level) continue;
      if (!f.has(o.family)) f.set(o.family, []);
      f.get(o.family)!.push(o);
    }
    return [...f.entries()];
  }, [q, side, level]);

  return (
    <div className="page">
      <div className="page-head">
        <div className="grow">
          <h1>Aperture</h1>
          <p>{OPENINGS.length} linee con idee e piani, da studiare e da allenare mossa per mossa.</p>
        </div>
      </div>
      <div className="row wrap">
        <div className="row" style={{ flex: 1, minWidth: 260, position: 'relative' }}>
          <input style={{ width: '100%', paddingLeft: 34 }} placeholder="Cerca per nome o codice ECO…" value={q} onChange={(e) => setQ(e.target.value)} />
          <span style={{ position: 'absolute', left: 10, top: 9 }} className="muted"><Icon name="search" size={16} /></span>
        </div>
        <div className="seg" style={{ width: 280 }}>
          <button className={side === 'all' ? 'on' : ''} onClick={() => setSide('all')}>Tutte</button>
          <button className={side === 'white' ? 'on' : ''} onClick={() => setSide('white')}>Col Bianco</button>
          <button className={side === 'black' ? 'on' : ''} onClick={() => setSide('black')}>Col Nero</button>
        </div>
        <select value={level} onChange={(e) => setLevel(e.target.value as typeof level)}>
          <option value="all">Tutti i livelli</option>
          <option value="principiante">Principiante</option>
          <option value="intermedio">Intermedio</option>
          <option value="avanzato">Avanzato</option>
        </select>
      </div>
      {families.map(([fam, list]) => (
        <div key={fam}>
          <h2 style={{ marginBottom: 10 }}>{fam} <span className="muted small">{list.length}</span></h2>
          <div className="grid auto">
            {list.map((o) => (
              <div key={o.name} className="card click" style={{ padding: 14 }} onClick={() => onPick(o)}>
                <div className="row"><span className="tag">{o.eco}</span><span className="muted small">{o.level}</span>{p.openingsPracticed[o.name] ? <span className="good small" style={{ marginLeft: 'auto' }}>✓ {p.openingsPracticed[o.name]}</span> : null}</div>
                <h3 style={{ marginTop: 8 }}>{o.name.replace(fam + ': ', '')}</h3>
                <div className="mono small muted" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{formatLine('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', o.moves.split(' '))}</div>
              </div>
            ))}
          </div>
        </div>
      ))}
      {!families.length && <div className="empty-state">Nessuna apertura trovata.</div>}
    </div>
  );
}

function OpeningDetail({ o, onBack, onPick }: { o: Opening; onBack: () => void; onPick: (o: Opening) => void }) {
  const settings = useSettings();
  const nav = useNav();
  const moves = o.moves.split(' ');
  const states = useMemo(() => {
    const c = new Chess();
    const out = [{ fen: c.fen(), last: null as [string, string] | null }];
    for (const s of moves) { const m = c.move(s); out.push({ fen: c.fen(), last: [m.from, m.to] }); }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [o]);
  const [ply, setPly] = useState(states.length - 1);
  const [trainer, setTrainer] = useState<null | { color: 'w' | 'b'; ply: number; fen: string; errors: number; msg: string; done: boolean }>(null);
  const related = OPENINGS.filter((x) => x.family === o.family && x.name !== o.name).slice(0, 12);

  const reply = useRef(0); // risposta in arrivo: va fermata se l'allenamento riparte o si chiude
  useEffect(() => () => clearTimeout(reply.current), []);

  const startTrainer = (color: 'w' | 'b') => {
    clearTimeout(reply.current);
    const t = { color, ply: 0, fen: states[0].fen, errors: 0, msg: 'Gioca la prima mossa della linea.', done: false };
    if (color === 'b') {
      // il bianco muove per primo
      t.ply = 1;
      t.fen = states[1].fen;
      t.msg = 'Il Bianco ha giocato. Tocca a te.';
    }
    setTrainer(t);
  };

  const onTrainerMove = (uci: string) => {
    if (!trainer || trainer.done) return false;
    const c = new Chess(trainer.fen);
    let m;
    try { m = c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || undefined }); } catch { return false; }
    if (m.san !== moves[trainer.ply]) {
      play('bad');
      setTrainer({ ...trainer, errors: trainer.errors + 1, msg: `No: in questa linea si gioca ${sanIt(moves[trainer.ply], settings.italianNotation)}. Riprova.` });
      return false;
    }
    playMoveSound(m);
    let p = trainer.ply + 1;
    const complete = () => {
      play('good');
      markActivity();
      profileStore.set((pr) => ({ ...pr, openingsPracticed: { ...pr.openingsPracticed, [o.name]: (pr.openingsPracticed[o.name] ?? 0) + 1 } }));
      const n = trainer.errors;
      setTrainer({ ...trainer, ply: p, fen: c.fen(), done: true, msg: n ? `Linea completata con ${n === 1 ? 'un errore' : n + ' errori'}. Ripetila finché è perfetta!` : 'Perfetto! Linea completata senza errori.' });
    };
    if (p >= moves.length) {
      complete();
      return true;
    }
    setTrainer({ ...trainer, ply: p, fen: c.fen(), msg: 'Bene!' });
    reply.current = window.setTimeout(() => {
      const m2 = c.move(moves[p]);
      playMoveSound(m2);
      p++;
      if (p >= moves.length) complete();
      else setTrainer((t) => t && { ...t, ply: p, fen: c.fen(), msg: 'Continua la linea.' });
    }, 400);
    return true;
  };

  const trainerLast = trainer && trainer.ply > 0 ? states[trainer.ply]?.last : null;

  return (
    <div className="game-layout">
      <div className="board-stack" style={{ paddingTop: 52 }}>
        {trainer ? (
          <Board fen={trainer.fen} orientation={trainer.color === 'w' ? 'white' : 'black'} movable={trainer.done || trainer.fen.split(' ')[1] !== trainer.color ? 'none' : trainer.color} onMove={onTrainerMove} lastMove={trainerLast ?? null} />
        ) : (
          <Board fen={states[ply].fen} lastMove={states[ply].last} orientation={o.side === 'black' ? 'black' : 'white'} />
        )}
      </div>
      <div className="side-panel">
        <div className="side-head">
          <button className="btn ghost icon" onClick={onBack}>←</button>
          <div className="grow">
            <h3>{o.name}</h3>
            <div className="muted small">{o.eco} · {o.level} · per {o.side === 'white' ? 'il Bianco' : o.side === 'black' ? 'il Nero' : 'entrambi'}</div>
          </div>
        </div>
        <div className="side-body">
          {trainer ? (
            <>
              <div className={'status-box ' + (trainer.done ? 'ok' : trainer.msg.startsWith('No') ? 'ko' : '')}>
                <div className="grow">
                  <b>Allenamento: giochi col {trainer.color === 'w' ? 'Bianco' : 'Nero'}</b>
                  <div className="small" style={{ marginTop: 4 }}>{trainer.msg}</div>
                </div>
              </div>
              <div className="progress"><div style={{ width: `${(trainer.ply / moves.length) * 100}%` }} /></div>
              <div className="mono small muted">{formatLine(states[0].fen, moves.slice(0, trainer.ply), settings.italianNotation)}</div>
            </>
          ) : (
            <>
              <p style={{ margin: 0, lineHeight: 1.6 }}>{o.description}</p>
              <div>
                <div className="muted small" style={{ marginBottom: 6 }}>IDEE CHIAVE</div>
                <ul style={{ margin: 0, paddingLeft: 18, lineHeight: 1.7, fontSize: 13 }}>{o.ideas.map((i, k) => <li key={k}>{i}</li>)}</ul>
              </div>
              <div className="movelist" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 2, minHeight: 0, flexShrink: 0 }}>
                {moves.map((m, i) => (
                  <button key={i} className={'mv' + (ply === i + 1 ? ' cur' : '')} onClick={() => setPly(i + 1)}>
                    {i % 2 === 0 && <span className="muted">{i / 2 + 1}.</span>}{sanIt(m, settings.italianNotation)}
                  </button>
                ))}
              </div>
              <NavButtons ply={ply} max={moves.length} setPly={setPly} />
              {related.length > 0 && (
                <div>
                  <div className="muted small" style={{ marginBottom: 6 }}>ALTRE VARIANTI</div>
                  <div className="col" style={{ gap: 4 }}>
                    {related.map((r) => <button key={r.name} className="lesson-item" onClick={() => onPick(r)}><span className="tag">{r.eco}</span><span className="grow">{r.name.replace(o.family + ': ', '')}</span></button>)}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
        <div className="side-foot">
          {trainer ? (
            <>
              <button className="btn primary" onClick={() => startTrainer(trainer.color)}><Icon name="retry" /> Ripeti</button>
              <button className="btn" onClick={() => { clearTimeout(reply.current); setTrainer(null); }}>Chiudi allenamento</button>
            </>
          ) : (
            <>
              <button className="btn primary" onClick={() => startTrainer(o.side === 'black' ? 'b' : 'w')}><Icon name="target" /> Allenati</button>
              <button className="btn" onClick={() => startTrainer(o.side === 'black' ? 'w' : 'b')}>Allenati con l'altro colore</button>
              <button className="btn" onClick={() => nav({ page: 'analysis', pgn: o.moves })}><Icon name="analysis" /> Analizza</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
