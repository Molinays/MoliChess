import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { Chess, type PieceSymbol } from 'chess.js';
import { PIECE_IMG } from './pieces';
import { FILES } from '../lib/chess';
import { useSettings } from '../lib/storage';
import { ClassIcon } from './ClassIcon';
import type { MoveClass } from '../engine/review';
import { RESULT_BADGE_SVG } from './art/classIcons';
import { WOOD_DARK, WOOD_LIGHT } from './art/textures';
import { svgSrc, svgUrl } from './art/svg';

export interface Arrow {
  from: string;
  to: string;
  color?: string;
  opacity?: number;
  width?: number;
}

export type KingBadgeKind = 'win' | 'checkmated' | 'resign' | 'timeout' | 'draw';

export interface BoardProps {
  fen: string;
  orientation?: 'white' | 'black';
  /** chi può muovere: 'w','b','both' (lato al tratto) o 'none' */
  movable?: 'w' | 'b' | 'both' | 'none';
  onMove?: (uci: string) => boolean | void;
  lastMove?: [string, string] | null;
  arrows?: Arrow[];
  marks?: { square: string; color: string }[];
  badge?: { square: string; cls: MoveClass } | null;
  hintSquare?: string | null;
  allowUserArrows?: boolean;
  /** premosse in coda (UCI). Attive solo se movable è un colore e non è il suo turno. */
  premoves?: string[];
  onPremove?: (uci: string) => void;
  onClearPremoves?: () => void;
  kingBadges?: { square: string; kind: KingBadgeKind }[];
  /** l'utente ha provato a muovere ma la scacchiera è bloccata */
  onBlockedInteract?: () => void;
  className?: string;
  style?: CSSProperties;
}

interface PieceItem {
  id: number;
  p: string; // es. "wn"
  sq: string;
}

let pieceIdSeq = 1;

/** Pezzo su una casa ("wn", "bp"...) o null se vuota. */
export function pieceAt(fen: string, sq: string): string | null {
  return fenToPieces(fen).find((x) => x.sq === sq)?.p ?? null;
}

function fenToPieces(fen: string): { p: string; sq: string }[] {
  const out: { p: string; sq: string }[] = [];
  fen.split(' ')[0].split('/').forEach((row, ri) => {
    let f = 0;
    for (const ch of row) {
      if (/\d/.test(ch)) f += +ch;
      else {
        out.push({ p: (ch === ch.toUpperCase() ? 'w' : 'b') + ch.toLowerCase(), sq: FILES[f] + (8 - ri) });
        f++;
      }
    }
  });
  return out;
}

/** Abbina i pezzi del nuovo FEN a quelli vecchi per animare gli spostamenti. */
function matchPieces(prev: PieceItem[], fen: string): { next: PieceItem[]; removed: PieceItem[] } {
  const target = fenToPieces(fen);
  const used = new Set<number>();
  const result: (PieceItem | null)[] = target.map(() => null);
  target.forEach((n, i) => {
    const same = prev.find((o) => !used.has(o.id) && o.sq === n.sq && o.p === n.p);
    if (same) {
      used.add(same.id);
      result[i] = same;
    }
  });
  target.forEach((n, i) => {
    if (result[i]) return;
    let best: PieceItem | null = null;
    let bestD = 99;
    for (const o of prev) {
      if (used.has(o.id) || o.p !== n.p) continue;
      const d = Math.abs(o.sq.charCodeAt(0) - n.sq.charCodeAt(0)) + Math.abs(+o.sq[1] - +n.sq[1]);
      if (d < bestD) {
        bestD = d;
        best = o;
      }
    }
    if (best) {
      used.add(best.id);
      result[i] = { ...best, sq: n.sq };
    } else result[i] = { id: pieceIdSeq++, p: n.p, sq: n.sq };
  });
  return { next: result as PieceItem[], removed: prev.filter((o) => !used.has(o.id)) };
}

/** Applica le premosse alla posizione per mostrarle (senza controllo di legalità). */
export function applyPremoves(fen: string, premoves: string[]): string {
  if (!premoves.length) return fen;
  const board: Record<string, string> = {};
  for (const { p, sq } of fenToPieces(fen)) board[sq] = p;
  for (const u of premoves) {
    const from = u.slice(0, 2), to = u.slice(2, 4);
    const pc = board[from];
    if (!pc) continue;
    delete board[from];
    board[to] = u[4] ? pc[0] + u[4] : pc;
    // arrocco: sposta anche la torre
    if (pc[1] === 'k' && Math.abs(from.charCodeAt(0) - to.charCodeAt(0)) === 2) {
      const rank = from[1];
      const kingSide = to[0] === 'g';
      const rf = (kingSide ? 'h' : 'a') + rank, rt = (kingSide ? 'f' : 'd') + rank;
      if (board[rf]) {
        board[rt] = board[rf];
        delete board[rf];
      }
    }
  }
  const rows: string[] = [];
  for (let r = 8; r >= 1; r--) {
    let row = '', empty = 0;
    for (let f = 0; f < 8; f++) {
      const p = board[FILES[f] + r];
      if (!p) empty++;
      else {
        if (empty) row += empty;
        empty = 0;
        row += p[0] === 'w' ? p[1].toUpperCase() : p[1];
      }
    }
    if (empty) row += empty;
    rows.push(row);
  }
  const parts = fen.split(' ');
  return [rows.join('/'), ...parts.slice(1)].join(' ');
}

/** Caselle raggiungibili come premossa: mosse del colore dato sulla posizione virtuale. */
function premoveTargets(virtualFen: string, color: 'w' | 'b'): Map<string, { to: string; promotion?: string }[]> {
  const map = new Map<string, { to: string; promotion?: string }[]>();
  const parts = virtualFen.split(' ');
  parts[1] = color;
  parts[3] = '-';
  try {
    const c = new Chess(parts.join(' '), { skipValidation: true });
    for (const m of c.moves({ verbose: true })) {
      const arr = map.get(m.from) ?? [];
      arr.push({ to: m.to, promotion: m.promotion });
      map.set(m.from, arr);
    }
    // anche catture "speculative" di pedone sulle diagonali (il pezzo potrebbe arrivare lì)
    for (const { p, sq } of fenToPieces(parts.join(' '))) {
      if (p !== color + 'p') continue;
      const dir = color === 'w' ? 1 : -1;
      const r = +sq[1] + dir;
      if (r < 1 || r > 8) continue;
      for (const df of [-1, 1]) {
        const f = sq.charCodeAt(0) + df;
        if (f < 97 || f > 104) continue;
        const to = String.fromCharCode(f) + r;
        const arr = map.get(sq) ?? [];
        if (!arr.some((x) => x.to === to)) arr.push({ to, promotion: r === 1 || r === 8 ? 'q' : undefined });
        map.set(sq, arr);
      }
    }
  } catch {
    /* posizione non valida per la generazione */
  }
  return map;
}

const TRANSLATE = (x: number, y: number) => `translate(${x * 100}%, ${y * 100}%)`;

export function Board({
  fen,
  orientation = 'white',
  movable = 'none',
  onMove,
  lastMove,
  arrows = [],
  marks = [],
  badge,
  hintSquare,
  allowUserArrows = true,
  premoves = [],
  onPremove,
  onClearPremoves,
  kingBadges = [],
  onBlockedInteract,
  className,
  style,
}: BoardProps) {
  const settings = useSettings();
  const ref = useRef<HTMLDivElement>(null);
  const piecesRef = useRef<PieceItem[]>([]);
  const elRefs = useRef(new Map<number, HTMLDivElement>());
  const prevSq = useRef(new Map<number, string>());
  const skipAnim = useRef<number | null>(null);
  const [ghosts, setGhosts] = useState<PieceItem[]>([]);

  const displayFen = useMemo(() => applyPremoves(fen, premoves), [fen, premoves]);
  const { pieces, removed } = useMemo(() => {
    const m = matchPieces(piecesRef.current, displayFen);
    piecesRef.current = m.next;
    return { pieces: m.next, removed: m.removed };
  }, [displayFen]);

  const [selected, setSelected] = useState<string | null>(null);
  const [promo, setPromo] = useState<{ from: string; to: string; pre: boolean } | null>(null);
  const [userArrows, setUserArrows] = useState<Arrow[]>([]);
  const [userMarks, setUserMarks] = useState<{ sq: string; c: string }[]>([]);
  const [rightDrag, setRightDrag] = useState<{ from: string; to: string } | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [draggingId, setDraggingId] = useState<number | null>(null);
  const dragRef = useRef<{ id: number; from: string; x: number; y: number; active: boolean; wasSelected: boolean } | null>(null);

  const realTurn = fen.split(' ')[1] as 'w' | 'b';
  const canMove = movable !== 'none' && (movable === 'both' || movable === realTurn);
  const canPremove = !!onPremove && (movable === 'w' || movable === 'b') && movable !== realTurn;
  const myColor: 'w' | 'b' = movable === 'w' || movable === 'b' ? movable : realTurn;

  const chess = useMemo(() => {
    try {
      return new Chess(fen, { skipValidation: true });
    } catch {
      return null;
    }
  }, [fen]);

  useEffect(() => {
    setSelected(null);
    setPromo(null);
    setUserArrows([]);
    setUserMarks([]);
  }, [fen]);

  const legalByFrom = useMemo(() => {
    const map = new Map<string, { to: string; promotion?: string }[]>();
    if (canPremove) return premoveTargets(displayFen, myColor);
    if (!chess || !canMove) return map;
    try {
      for (const m of chess.moves({ verbose: true })) {
        const arr = map.get(m.from) ?? [];
        arr.push({ to: m.to, promotion: m.promotion });
        map.set(m.from, arr);
      }
    } catch {
      /* posizione non valida */
    }
    return map;
  }, [chess, canMove, canPremove, displayFen, myColor]);

  const flipped = orientation === 'black';
  const sqToXY = (sq: string) => {
    const f = sq.charCodeAt(0) - 97;
    const r = +sq[1] - 1;
    return flipped ? { x: 7 - f, y: r } : { x: f, y: 7 - r };
  };
  const pointToSq = (cx: number, cy: number): string | null => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return null;
    const x = Math.floor(((cx - rect.left) / rect.width) * 8);
    const y = Math.floor(((cy - rect.top) / rect.height) * 8);
    if (x < 0 || x > 7 || y < 0 || y > 7) return null;
    return flipped ? FILES[7 - x] + (y + 1) : FILES[x] + (8 - y);
  };
  const pieceAt = (sq: string) => pieces.find((p) => p.sq === sq);
  const ownPiece = (sq: string) => {
    const p = pieceAt(sq);
    if (!p) return false;
    if (canMove) return p.p[0] === realTurn;
    if (canPremove) return p.p[0] === myColor;
    return false;
  };

  // ---------- animazioni JS (indipendenti da CSS e dalle impostazioni di Windows) ----------
  useLayoutEffect(() => {
    const dur = settings.animation;
    for (const pc of pieces) {
      const el = elRefs.current.get(pc.id);
      const before = prevSq.current.get(pc.id);
      if (el && before && before !== pc.sq && dur > 0 && skipAnim.current !== pc.id) {
        const a = sqToXY(before);
        const b = sqToXY(pc.sq);
        el.getAnimations().forEach((x) => x.cancel());
        el.animate([{ transform: TRANSLATE(a.x, a.y) }, { transform: TRANSLATE(b.x, b.y) }], {
          duration: dur,
          easing: 'cubic-bezier(.25,.8,.35,1)',
        });
      }
    }
    skipAnim.current = null;
    prevSq.current = new Map(pieces.map((p) => [p.id, p.sq]));
    if (removed.length && dur > 0) {
      setGhosts((g) => [...g, ...removed]);
      const ids = new Set(removed.map((r) => r.id));
      // niente clearTimeout: con mosse ravvicinate i pezzi mangiati resterebbero in lista per sempre
      setTimeout(() => setGhosts((g) => g.filter((x) => !ids.has(x.id))), dur + 40);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pieces]);

  // posizioni corrette quando si gira la scacchiera (niente animazione)
  useLayoutEffect(() => {
    elRefs.current.forEach((el) => el.getAnimations().forEach((a) => a.cancel()));
  }, [flipped]);

  // ---------- mosse ----------
  const attempt = (from: string, to: string, pre: boolean) => {
    const opts = legalByFrom.get(from)?.filter((m) => m.to === to) ?? [];
    if (!opts.length) return false;
    if (opts.some((o) => o.promotion)) {
      if (settings.autoQueen || pre) {
        if (pre) onPremove?.(from + to + 'q');
        else onMove?.(from + to + 'q');
      } else setPromo({ from, to, pre });
      return true;
    }
    if (pre) onPremove?.(from + to);
    else onMove?.(from + to);
    return true;
  };

  const endDrag = (cx: number, cy: number) => {
    const d = dragRef.current;
    dragRef.current = null;
    window.removeEventListener('pointermove', onWinMove);
    window.removeEventListener('pointerup', onWinUp);
    window.removeEventListener('pointercancel', onWinUp);
    setDraggingId(null);
    setHover(null);
    if (!d) return;
    const el = elRefs.current.get(d.id);
    if (!d.active) {
      // clic semplice: un secondo clic sullo stesso pezzo lo deseleziona
      if (d.wasSelected) setSelected(null);
      return;
    }
    const sq = pointToSq(cx, cy);
    if (sq && sq !== d.from && legalByFrom.get(d.from)?.some((m) => m.to === sq)) {
      skipAnim.current = d.id;
      if (el) el.style.zIndex = '';
      attempt(d.from, sq, canPremove); // l'avversario può aver mosso durante il trascinamento: non è più una premossa
      setSelected(null);
    } else if (el) {
      // torna alla casa di partenza con un'animazione
      const r = el.style.transform;
      const xy = sqToXY(d.from);
      el.style.transform = TRANSLATE(xy.x, xy.y);
      el.style.zIndex = '';
      if (settings.animation > 0) el.animate([{ transform: r }, { transform: TRANSLATE(xy.x, xy.y) }], { duration: settings.animation, easing: 'ease-out' });
    }
  };

  const dragPos = useRef('');
  const impl = useRef({ move: (_e: PointerEvent) => {}, up: (_e: PointerEvent) => {} });
  impl.current.move = (e) => onWinMoveImpl(e);
  impl.current.up = (e) => endDrag(e.clientX, e.clientY);
  const stable = useRef({ move: (e: PointerEvent) => impl.current.move(e), up: (e: PointerEvent) => impl.current.up(e) }).current;
  const onWinMove = stable.move;
  const onWinUp = stable.up;

  function onWinMoveImpl(e: PointerEvent) {
    const d = dragRef.current;
    if (!d) return;
    if (!d.active && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 4) return;
    const rect = ref.current?.getBoundingClientRect();
    const el = elRefs.current.get(d.id);
    if (!rect || !el) return;
    if (!d.active) {
      d.active = true;
      setDraggingId(d.id);
      el.getAnimations().forEach((a) => a.cancel());
    }
    el.style.zIndex = '30';
    dragPos.current = `translate(${e.clientX - rect.left - rect.width / 16}px, ${e.clientY - rect.top - rect.height / 16}px)`;
    el.style.transform = dragPos.current;
    const sq = pointToSq(e.clientX, e.clientY);
    setHover((h) => (h === sq ? h : sq));
  }

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button === 2) {
      if (premoves.length) {
        onClearPremoves?.();
        return;
      }
      const sq = pointToSq(e.clientX, e.clientY);
      if (sq && allowUserArrows) setRightDrag({ from: sq, to: sq });
      return;
    }
    if (e.button !== 0) return;
    setUserArrows([]);
    setUserMarks([]);
    if (promo) return;
    const sq = pointToSq(e.clientX, e.clientY);
    if (!sq) return;
    if (movable === 'none') {
      if (pieceAt(sq)) onBlockedInteract?.();
      return;
    }
    const pre = canPremove;
    if (selected && selected !== sq && legalByFrom.get(selected)?.some((m) => m.to === sq)) {
      attempt(selected, sq, pre);
      setSelected(null);
      return;
    }
    if (ownPiece(sq)) {
      e.preventDefault();
      const p = pieceAt(sq)!;
      const wasSelected = selected === sq;
      setSelected(sq);
      dragRef.current = { id: p.id, from: sq, x: e.clientX, y: e.clientY, active: false, wasSelected };
      window.addEventListener('pointermove', onWinMove);
      window.addEventListener('pointerup', onWinUp);
      window.addEventListener('pointercancel', onWinUp);
    } else {
      setSelected(null);
      if (premoves.length) onClearPremoves?.();
    }
  };

  // pulizia listener se il componente sparisce durante un drag
  useEffect(() => () => {
    window.removeEventListener('pointermove', onWinMove);
    window.removeEventListener('pointerup', onWinUp);
    window.removeEventListener('pointercancel', onWinUp);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onPointerMove = (e: React.PointerEvent) => {
    if (!rightDrag) return;
    const sq = pointToSq(e.clientX, e.clientY);
    if (sq && sq !== rightDrag.to) setRightDrag({ ...rightDrag, to: sq });
  };

  const onPointerUp = (e: React.PointerEvent) => {
    if (!(rightDrag && e.button === 2)) return;
    const { from, to } = rightDrag;
    setRightDrag(null);
    // come sui siti di scacchi: clic destro = casa rossa, con Shift/Ctrl/Alt altri colori
    const mk = e.shiftKey ? 'c-green' : e.ctrlKey ? 'c-blue' : e.altKey ? 'c-yellow' : '';
    const color = e.shiftKey ? '#8fc23a' : e.ctrlKey ? '#48a8d8' : e.altKey ? '#f2b630' : '#ffaa00';
    if (from === to)
      setUserMarks((m) => {
        const ex = m.find((x) => x.sq === from);
        if (ex && ex.c === mk) return m.filter((x) => x.sq !== from);
        return [...m.filter((x) => x.sq !== from), { sq: from, c: mk }];
      });
    else
      setUserArrows((a) => {
        const exists = a.find((x) => x.from === from && x.to === to);
        return exists ? a.filter((x) => x !== exists) : [...a, { from, to, color, opacity: 0.8 }];
      });
  };

  // una promozione sono quattro mosse sulla stessa casa: un segno solo
  const legalTargets = selected ? [...new Set((legalByFrom.get(selected) ?? []).map((m) => m.to))] : [];
  const checkSq = useMemo(() => {
    if (!chess) return null;
    try {
      if (!chess.inCheck()) return null;
    } catch {
      return null;
    }
    const k = fenToPieces(fen).find((p) => p.p === realTurn + 'k');
    return k?.sq ?? null;
  }, [chess, fen, realTurn]);

  // i badge sui bordi della scacchiera restano dentro, altrimenti verrebbero tagliati
  const edgeCls = (sq: string) => {
    const { x, y } = sqToXY(sq);
    return (y === 0 ? ' edge-top' : '') + (x === 7 ? ' edge-right' : '');
  };
  const premoveSquares = new Set(premoves.flatMap((u) => [u.slice(0, 2), u.slice(2, 4)]));
  const squareStyle = (sq: string): CSSProperties => {
    const { x, y } = sqToXY(sq);
    return { left: `${x * 12.5}%`, top: `${y * 12.5}%` };
  };
  const allArrows: (Arrow & { key: string })[] = [
    ...arrows.map((a, i) => ({ ...a, key: 'p' + i })),
    ...userArrows.map((a) => ({ ...a, key: 'u' + a.from + a.to })),
    ...(rightDrag && rightDrag.from !== rightDrag.to ? [{ ...rightDrag, color: '#ffaa00', opacity: 0.8, key: 'drag' }] : []),
  ];
  const wood = settings.boardTheme === 'legno';
  const boardStyle: CSSProperties = { ...style };
  if (wood) {
    (boardStyle as Record<string, string>)['--wood-light'] = svgUrl(WOOD_LIGHT);
    (boardStyle as Record<string, string>)['--wood-dark'] = svgUrl(WOOD_DARK);
  }
  const promoColor = promo ? (fenToPieces(displayFen).find((p) => p.sq === promo.from)?.p[0] ?? realTurn) : realTurn;

  return (
    <div
      ref={ref}
      className={'board theme-' + settings.boardTheme + (className ? ' ' + className : '')}
      style={boardStyle}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onContextMenu={(e) => e.preventDefault()}
      onDragStart={(e) => e.preventDefault()}
    >
      {Array.from({ length: 64 }, (_, i) => {
        const x = i % 8;
        const y = Math.floor(i / 8);
        const sq = flipped ? FILES[7 - x] + (y + 1) : FILES[x] + (8 - y);
        const light = (x + y) % 2 === 0;
        const isLast = settings.highlightLast && lastMove && (lastMove[0] === sq || lastMove[1] === sq);
        return (
          <div key={sq} className={'sq ' + (light ? 'light' : 'dark')} style={{ left: `${x * 12.5}%`, top: `${y * 12.5}%`, backgroundPosition: wood ? `${(x * 37) % 100}% ${(y * 53) % 100}%` : undefined }}>
            {isLast && <div className="sq-hl last" />}
            {selected === sq && <div className="sq-hl sel" />}
            {premoveSquares.has(sq) && <div className="sq-hl premove" />}
            {checkSq === sq && <div className="sq-hl check" />}
            {hintSquare === sq && <div className="sq-hl hint" />}
            {draggingId !== null && hover === sq && <div className="sq-hl hover" />}
            {marks.filter((m) => m.square === sq).map((m, k) => (
              <div key={k} className="sq-hl" style={{ background: m.color }} />
            ))}
            {userMarks.filter((m) => m.sq === sq).map((m) => <div key={m.c} className={'sq-mark ' + m.c} />)}
            {settings.showCoords && x === 0 && <span className={'coord rank ' + (light ? 'on-light' : 'on-dark')}>{sq[1]}</span>}
            {settings.showCoords && y === 7 && <span className={'coord file ' + (light ? 'on-light' : 'on-dark')}>{sq[0]}</span>}
          </div>
        );
      })}

      {settings.showLegal &&
        legalTargets.map((to) => (
          <div key={to} className={'legal ' + (pieceAt(to) ? 'capture' : 'dot')} style={squareStyle(to)} />
        ))}

      {ghosts.map((g) => {
        const { x, y } = sqToXY(g.sq);
        return <div key={'g' + g.id} className="piece ghost" style={{ transform: TRANSLATE(x, y), backgroundImage: `url("${PIECE_IMG[g.p]}")`, animationDuration: settings.animation + 'ms' }} />;
      })}

      {pieces.map((pc) => {
        const { x, y } = sqToXY(pc.sq);
        const dragging = draggingId === pc.id;
        return (
          <div
            key={pc.id}
            ref={(el) => {
              if (el) elRefs.current.set(pc.id, el);
              else elRefs.current.delete(pc.id);
            }}
            className={'piece' + (ownPiece(pc.sq) ? ' grab' : '') + (dragging ? ' dragging' : '')}
            style={dragging ? { transform: dragPos.current, zIndex: 30, backgroundImage: `url("${PIECE_IMG[pc.p]}")` } : { transform: TRANSLATE(x, y), backgroundImage: `url("${PIECE_IMG[pc.p]}")` }}
          />
        );
      })}

      {badge && (
        <div className={'badge-wrap' + edgeCls(badge.square)} style={squareStyle(badge.square)} key={badge.square + badge.cls}>
          <ClassIcon cls={badge.cls} size={28} className="board-badge" />
        </div>
      )}

      {kingBadges.map((k) => (
        <div key={k.square + k.kind} className={'badge-wrap' + edgeCls(k.square)} style={squareStyle(k.square)}>
          <img className="board-badge king-badge" src={svgSrc(RESULT_BADGE_SVG[k.kind])} alt="" draggable={false} />
        </div>
      ))}

      <svg className="arrows" viewBox="0 0 800 800">
        {allArrows.map((a) => (
          <ArrowSvg key={a.key} a={a} xy={sqToXY} />
        ))}
      </svg>

      {promo && (
        <div className="promo-overlay" onPointerDown={(e) => e.stopPropagation()}>
          <div
            className="promo-box"
            style={{
              left: `${sqToXY(promo.to).x * 12.5}%`,
              ...(sqToXY(promo.to).y === 0 ? { top: 0 } : { top: 'auto', bottom: 0, flexDirection: 'column-reverse' }),
            }}
          >
            {(['q', 'n', 'r', 'b'] as PieceSymbol[]).map((t) => (
              <button
                key={t}
                className="promo-piece"
                style={{ backgroundImage: `url("${PIECE_IMG[promoColor + t]}")` }}
                onClick={() => {
                  if (promo.pre) onPremove?.(promo.from + promo.to + t);
                  else onMove?.(promo.from + promo.to + t);
                  setPromo(null);
                }}
              />
            ))}
            <button className="promo-cancel" onClick={() => setPromo(null)}>
              ✕
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/** Freccia a forma unica (asta + punta), stile scacchiera online; si sposta in modo fluido. */
function ArrowSvg({ a, xy }: { a: Arrow; xy: (s: string) => { x: number; y: number } }) {
  const f = xy(a.from);
  const t = xy(a.to);
  const color = a.color ?? '#5b8def';
  const w = a.width ?? 15; // larghezza dell'asta (la casa è 100)
  const hw = w * 2.75; // larghezza della punta
  const hl = w * 2.35; // lunghezza della punta
  const dx = Math.abs(t.x - f.x), dy = Math.abs(t.y - f.y);
  const knight = (dx === 1 && dy === 2) || (dx === 2 && dy === 1);
  const c = (p: { x: number; y: number }) => ({ x: p.x * 100 + 50, y: p.y * 100 + 50 });
  const S = c(f), T = c(t);
  const pt = (x: number, y: number) => `${x.toFixed(1)} ${y.toFixed(1)}`;
  /** segmento con punta da A a B (B = punta) */
  const head = (A: { x: number; y: number }, B: { x: number; y: number }, startOff: number) => {
    const L = Math.hypot(B.x - A.x, B.y - A.y);
    const ux = (B.x - A.x) / L, uy = (B.y - A.y) / L;
    const nx = -uy, ny = ux;
    const sx = A.x + ux * startOff, sy = A.y + uy * startOff;
    const bx = B.x - ux * hl, by = B.y - uy * hl;
    return `M${pt(sx + (nx * w) / 2, sy + (ny * w) / 2)} L${pt(bx + (nx * w) / 2, by + (ny * w) / 2)} L${pt(bx + (nx * hw) / 2, by + (ny * hw) / 2)} L${pt(B.x, B.y)} L${pt(bx - (nx * hw) / 2, by - (ny * hw) / 2)} L${pt(bx - (nx * w) / 2, by - (ny * w) / 2)} L${pt(sx - (nx * w) / 2, sy - (ny * w) / 2)} Z`;
  };
  let d: string;
  if (knight) {
    // L del cavallo: prima il tratto lungo, poi quello corto con la punta
    const C = dx === 2 ? { x: T.x, y: S.y } : { x: S.x, y: T.y };
    const L = Math.hypot(C.x - S.x, C.y - S.y);
    const ux = (C.x - S.x) / L, uy = (C.y - S.y) / L;
    const nx = -uy, ny = ux;
    const s0 = { x: S.x + ux * 26, y: S.y + uy * 26 };
    const e0 = { x: C.x + (ux * w) / 2, y: C.y + (uy * w) / 2 };
    const leg = `M${pt(s0.x + (nx * w) / 2, s0.y + (ny * w) / 2)} L${pt(e0.x + (nx * w) / 2, e0.y + (ny * w) / 2)} L${pt(e0.x - (nx * w) / 2, e0.y - (ny * w) / 2)} L${pt(s0.x - (nx * w) / 2, s0.y - (ny * w) / 2)} Z`;
    d = leg + ' ' + head(C, T, 0);
  } else d = head(S, T, 26);
  return (
    <g className="arrow-g" opacity={a.opacity ?? 0.8}>
      <path className="arrow" d={d} fill={color} />
    </g>
  );
}
