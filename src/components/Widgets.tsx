import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import { PIECE_IMG } from './pieces';
import { capturedPieces, sanIt, winProb } from '../lib/chess';
import { useSettings } from '../lib/storage';
import type { MoveClass } from '../engine/review';
import { ClassIcon } from './ClassIcon';
import { Flag } from './Flag';

// ---------- Barra di valutazione ----------
export function EvalBar({ cp, mate, orientation = 'white', label }: { cp: number; mate?: number; orientation?: 'white' | 'black'; label?: string }) {
  const wp = mate !== undefined ? (mate > 0 ? 1 : mate < 0 ? 0 : cp > 0 ? 1 : 0) : winProb(cp);
  const whitePct = Math.max(2, Math.min(98, wp * 100));
  const txt = label ?? (mate !== undefined && mate !== 0 ? 'M' + Math.abs(mate) : Math.abs(cp / 100).toFixed(1));
  const flipped = orientation === 'black';
  const whiteAhead = mate !== undefined ? mate > 0 : cp >= 0;
  return (
    <div className={'evalbar' + (flipped ? ' flipped' : '')}>
      <div className="evalbar-white" style={{ height: whitePct + '%' }} />
      <span className={'evalbar-txt ' + (whiteAhead !== flipped ? 'bottom' : 'top') + (whiteAhead ? ' dark' : ' light')}>{txt}</span>
    </div>
  );
}

// ---------- Barra giocatore ----------
const PIECE_ORDER = ['p', 'n', 'b', 'r', 'q'] as const;
export function PlayerBar({
  name, elo, color, fen, clock, active, avatar, country, extra, ping, startFen,
}: {
  name: string; elo?: number | string; color: 'w' | 'b'; fen: string; clock?: number | null; active?: boolean;
  /** URL immagine (data:/svg) dell'avatar */
  avatar?: string; country?: string; extra?: ReactNode; ping?: number | null; startFen?: string;
}) {
  const cap = useMemo(() => capturedPieces(fen, startFen), [fen, startFen]);
  const taken = color === 'w' ? cap.byWhite : cap.byBlack;
  const adv = color === 'w' ? cap.diff : -cap.diff;
  const oppColor = color === 'w' ? 'b' : 'w';
  // pezzi presi raggruppati per tipo (pedoni, cavalli, alfieri, torri, donna)
  const groups = PIECE_ORDER.map((t) => ({ t, n: taken.filter((x) => x === t).length })).filter((g) => g.n > 0);
  return (
    <div className={'playerbar' + (active ? ' active' : '')}>
      {avatar ? (
        <img className="avatar img" src={avatar} alt="" draggable={false} />
      ) : (
        <div className="avatar" style={{ background: color === 'w' ? '#d8dbe2' : '#22252c', color: color === 'w' ? '#111' : '#eee' }}>
          {name.slice(0, 1).toUpperCase()}
        </div>
      )}
      <div className="pb-info">
        <div className="pb-name">
          <span className="pb-n">{name}</span>
          {elo !== undefined && <span className="muted">({elo})</span>}
          <Flag code={country} />
          {ping !== undefined && ping !== null && <span className={'ping ' + (ping < 80 ? 'good' : ping < 200 ? 'warn' : 'bad')} title="Ping">{ping} ms</span>}
          {extra}
        </div>
        <div className="pb-captured">
          {groups.map((g) => (
            <span key={g.t} className={'cap-group ' + oppColor} style={{ width: 18 + (g.n - 1) * 7 }}>
              {Array.from({ length: g.n }, (_, i) => (
                <span key={i} className="cap-piece" style={{ left: i * 7, backgroundImage: `url("${PIECE_IMG[oppColor + g.t]}")` }} />
              ))}
            </span>
          ))}
          {adv > 0 && <span className="adv">+{adv}</span>}
        </div>
      </div>
      {clock !== undefined && clock !== null && (
        <div className={'clock' + (active ? ' running' : '') + (clock < 20000 ? ' low' : '')}>{formatClock(clock)}</div>
      )}
    </div>
  );
}

export function formatClock(ms: number) {
  ms = Math.max(0, ms);
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  if (ms < 10000) return `${Math.floor(s)}.${Math.floor((ms % 1000) / 100)}`;
  if (m >= 60) return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  return `${m}:${String(s % 60).padStart(2, '0')}`;
}

// ---------- Lista mosse ----------
export function MoveList({
  moves, current, onSelect, classes, startPly = 0, result,
}: {
  moves: string[]; current: number; onSelect: (ply: number) => void; classes?: (MoveClass | undefined)[]; startPly?: number;
  result?: { score: string; text: string } | null;
}) {
  const s = useSettings();
  const rows: { no: number; w?: number; b?: number }[] = [];
  moves.forEach((_, i) => {
    const absPly = startPly + i;
    const no = Math.floor(absPly / 2) + 1;
    if (absPly % 2 === 0) rows.push({ no, w: i });
    else {
      if (!rows.length || rows[rows.length - 1].no !== no) rows.push({ no });
      rows[rows.length - 1].b = i;
    }
  });
  // si segue la mossa corrente solo quando cambia: gli orologi ridisegnano la lista dieci volte al secondo
  // e altrimenti non si riuscirebbe a scorrerla
  const list = useRef<HTMLDivElement>(null);
  const show = (sel: string) => {
    // scorre solo la lista, non il pannello: il commento del coach deve restare dov'è
    const box = list.current;
    const el = box?.querySelector(sel);
    if (!box || !el) return;
    const b = box.getBoundingClientRect(), r = el.getBoundingClientRect();
    if (r.top < b.top) box.scrollTop -= b.top - r.top;
    else if (r.bottom > b.bottom) box.scrollTop += r.bottom - b.bottom;
  };
  useEffect(() => show('.mv.cur'), [current, moves.length]);
  useEffect(() => {
    if (result) show('.mv-result');
  }, [!!result]);
  const cell = (i?: number) =>
    i === undefined ? (
      <span className="mv empty">…</span>
    ) : (
      <button className={'mv' + (current === i + 1 ? ' cur' : '')} onClick={() => onSelect(i + 1)}>
        {classes?.[i] && <ClassIcon cls={classes[i]!} size={14} />}
        {sanIt(moves[i], s.italianNotation)}
      </button>
    );
  return (
    <div className="movelist" ref={list}>
      {rows.map((r) => (
        <div className="mvrow" key={r.no}>
          <span className="mvno">{r.no}.</span>
          {cell(r.w)}
          {cell(r.b)}
        </div>
      ))}
      {!moves.length && !result && <div className="muted small pad">Nessuna mossa.</div>}
      {result && (
        <div className="mv-result">
          {result.score}
          <span>{result.text}</span>
        </div>
      )}
    </div>
  );
}

// ---------- Navigazione ----------
export function NavButtons({ ply, max, setPly, extra }: { ply: number; max: number; setPly: (n: number) => void; extra?: ReactNode }) {
  return (
    <div className="navbtns">
      <button className="btn icon" onClick={() => setPly(0)} disabled={ply === 0} title="Inizio">⏮</button>
      <button className="btn icon" onClick={() => setPly(Math.max(0, ply - 1))} disabled={ply === 0} title="Indietro (←)">◀</button>
      <button className="btn icon" onClick={() => setPly(Math.min(max, ply + 1))} disabled={ply >= max} title="Avanti (→)">▶</button>
      <button className="btn icon" onClick={() => setPly(max)} disabled={ply >= max} title="Fine">⏭</button>
      {extra}
    </div>
  );
}

// ---------- Grafico valutazione ----------
export function EvalGraph({ evals, current, onSelect, classes }: { evals: number[]; current: number; onSelect: (ply: number) => void; classes?: (MoveClass | undefined)[] }) {
  const W = 600, H = 110;
  const n = Math.max(1, evals.length - 1);
  const pts = evals.map((cp, i) => [(i / n) * W, H - winProb(cp) * H] as const);
  const area = `M0,${H} ` + pts.map(([x, y]) => `L${x.toFixed(1)},${y.toFixed(1)}`).join(' ') + ` L${W},${H} Z`;
  const markColor: Record<string, string> = { blunder: '#e5342b', mistake: '#f08c3c', miss: '#ef6b5b', brilliant: '#1bc3b0', great: '#5b8def' };
  return (
    <svg
      className="evalgraph"
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
      onClick={(e) => {
        const r = (e.currentTarget as SVGElement).getBoundingClientRect();
        onSelect(Math.round(((e.clientX - r.left) / r.width) * n));
      }}
    >
      <rect width={W} height={H} fill="#1a1d24" />
      <path d={area} fill="#e9ecf2" />
      <line x1={0} x2={W} y1={H / 2} y2={H / 2} stroke="#5b8def" strokeOpacity={0.35} strokeWidth={1} />
      {classes?.map((c, i) =>
        c && markColor[c] ? <g key={i} strokeLinecap="round">{([['#050506', 11], [markColor[c], 8]] as const).map(([col, w]) => <path key={w} d={`M${pts[i + 1]?.[0]},${pts[i + 1]?.[1]}h0`} stroke={col} strokeWidth={w} vectorEffect="non-scaling-stroke" />)}</g> : null,
      )}
      {current >= 0 && current < pts.length && <line x1={pts[current][0]} x2={pts[current][0]} y1={0} y2={H} stroke="#5b8def" strokeWidth={2} />}
    </svg>
  );
}

// ---------- Piccoli componenti ----------
export function Stat({ label, value, sub }: { label: string; value: ReactNode; sub?: ReactNode }) {
  return (
    <div className="stat">
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      {sub && <div className="stat-sub">{sub}</div>}
    </div>
  );
}

export function Modal({ children, onClose, wide }: { children: ReactNode; onClose?: () => void; wide?: boolean }) {
  return (
    <div className="modal-bg" onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}>
      <div className={'modal' + (wide ? ' wide' : '')}>{children}</div>
    </div>
  );
}

/** Testo con **grassetto** minimale. */
export function Rich({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((p, i) => (p.startsWith('**') ? <strong key={i}>{p.slice(2, -2)}</strong> : <span key={i}>{p}</span>))}
    </>
  );
}

/** Mini grafico a linea (rating nel tempo). */
export function LineChart({ points, height = 160, color = '#5b8def' }: { points: { t: number; r: number }[]; height?: number; color?: string }) {
  if (points.length < 2) return <div className="muted small pad">Servono almeno due punti per il grafico.</div>;
  const W = 600, H = height;
  const min = Math.min(...points.map((p) => p.r)) - 20;
  const max = Math.max(...points.map((p) => p.r)) + 20;
  const xy = points.map((p, i) => [(i / (points.length - 1)) * W, H - ((p.r - min) / (max - min)) * (H - 20) - 10]);
  const d = xy.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  return (
    <svg className="linechart" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" style={{ height }}>
      <path d={d + ` L${W},${H} L0,${H} Z`} fill={color} opacity={0.12} />
      <path d={d} stroke={color} strokeWidth={2} fill="none" vectorEffect="non-scaling-stroke" />
      <text x={4} y={14} fill="#8a92a3" fontSize={12}>{Math.round(max - 20)}</text>
      <text x={4} y={H - 4} fill="#8a92a3" fontSize={12}>{Math.round(min + 20)}</text>
    </svg>
  );
}
