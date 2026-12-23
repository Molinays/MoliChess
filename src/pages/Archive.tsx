import { useState } from 'react';
import { Icon } from '../components/Icon';
import { useNav } from '../App';
import { deleteGame, useGames } from '../lib/storage';
import { outcome } from './Home';

export function Archive() {
  const games = useGames();
  const nav = useNav();
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<'all' | 'win' | 'loss' | 'draw'>('all');
  const list = games.filter((g) => {
    const t = `${g.white} ${g.black} ${g.opening ?? ''}`.toLowerCase();
    if (q && !t.includes(q.toLowerCase())) return false;
    if (filter !== 'all' && outcome(g).cls !== filter) return false;
    return true;
  });
  const exportAll = () => {
    const blob = new Blob([games.map((g) => g.pgn).join('\n\n')], { type: 'application/x-chess-pgn' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'molichess-partite.pgn';
    a.click();
  };
  return (
    <div className="page">
      <div className="page-head">
        <div className="grow">
          <h1>Partite</h1>
          <p>Archivio delle tue partite: rivedile con il coach o analizzale con il motore.</p>
        </div>
        <button className="btn" onClick={() => nav({ page: 'analysis' })}><Icon name="upload" /> Importa PGN</button>
        <button className="btn" onClick={exportAll} disabled={!games.length}><Icon name="download" /> Esporta tutte</button>
      </div>
      <div className="row">
        <input className="grow" placeholder="Cerca giocatore o apertura…" value={q} onChange={(e) => setQ(e.target.value)} />
        <div className="seg" style={{ width: 360 }}>
          {(['all', 'win', 'loss', 'draw'] as const).map((f) => (
            <button key={f} className={filter === f ? 'on' : ''} onClick={() => setFilter(f)}>{{ all: 'Tutte', win: 'Vinte', loss: 'Perse', draw: 'Patte/altro' }[f]}</button>
          ))}
        </div>
      </div>
      {list.length ? (
        <div className="card" style={{ padding: 0 }}>
          <table className="tbl">
            <thead><tr><th></th><th>Giocatori</th><th>Apertura</th><th>Mosse</th><th>Precisione</th><th>Fine</th><th>Data</th><th></th></tr></thead>
            <tbody>
              {list.map((g) => {
                const r = outcome(g);
                return (
                  <tr key={g.id} className="click" onClick={() => nav({ page: 'review', gameId: g.id })}>
                    <td><span className={'res ' + r.cls}>{r.txt}</span></td>
                    <td style={{ overflowWrap: 'anywhere', minWidth: 180 }}><b>{g.white}</b>{g.whiteElo ? <span className="muted"> ({g.whiteElo})</span> : null} – <b>{g.black}</b>{g.blackElo ? <span className="muted"> ({g.blackElo})</span> : null}</td>
                    <td className="muted">{g.opening ?? '–'}</td>
                    <td>{Math.ceil(g.moves.length / 2)}</td>
                    <td>{g.review ? <span>{g.review.accuracy.w} / {g.review.accuracy.b}</span> : <span className="muted small">da analizzare</span>}</td>
                    <td className="muted">{g.termination}</td>
                    <td className="muted">{new Date(g.date).toLocaleDateString('it-IT')}</td>
                    <td onClick={(e) => e.stopPropagation()}>
                      <div className="row" style={{ gap: 4 }}>
                        <button className="btn icon ghost" title="Analizza" onClick={() => nav({ page: 'analysis', gameId: g.id })}><Icon name="analysis" size={16} /></button>
                        <button className="btn icon ghost" title="Copia PGN" onClick={() => navigator.clipboard.writeText(g.pgn)}><Icon name="copy" size={16} /></button>
                        <button className="btn icon ghost danger" title="Elimina" onClick={() => { if (confirm('Eliminare questa partita?')) deleteGame(g.id); }}><Icon name="trash" size={16} /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty-state">
          <Icon name="archive" size={40} />
          <div>Nessuna partita {games.length ? 'con questi filtri' : 'ancora'}.</div>
          <button className="btn primary" onClick={() => nav({ page: 'play' })}>Gioca una partita</button>
        </div>
      )}
    </div>
  );
}
