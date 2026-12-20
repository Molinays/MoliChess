import { useEffect, useState, useSyncExternalStore } from 'react';
import { Chess } from 'chess.js';
import { Modal } from './Widgets';
import { Icon } from './Icon';
import { ClassIcon } from './ClassIcon';
import { COACH_AVATAR } from './art/avatars';
import { svgSrc } from './art/svg';
import type { KingBadgeKind } from './Board';
import type { ReviewData } from '../engine/review';
import { getReviewJob } from '../lib/bgReview';
import { gamesStore } from '../lib/storage';

export type Termination = 'scacco matto' | 'abbandono' | 'tempo scaduto' | 'stallo' | 'materiale insufficiente' | 'triplice ripetizione' | 'regola delle 50 mosse' | 'accordo' | 'disconnessione' | 'mossa illegale' | string;

/** "per scacco matto", "per abbandono"... come nelle schermate di fine partita. */
export function reasonText(reason: Termination): string {
  switch (reason) {
    case 'scacco matto': return 'per scacco matto';
    case 'abbandono': return 'per abbandono';
    case 'tempo scaduto': return 'per tempo';
    case 'stallo': return 'per stallo';
    case 'materiale insufficiente': return 'per materiale insufficiente';
    case 'triplice ripetizione': return 'per ripetizione';
    case 'regola delle 50 mosse': return 'per la regola delle 50 mosse';
    case 'accordo': return 'per accordo';
    case 'disconnessione': return "per abbandono della connessione";
    case 'mossa illegale': return 'per mossa non valida dell\'avversario';
    default: return reason;
  }
}

/** Badge da mostrare sui re a fine partita. */
export function kingBadgesFor(fen: string, result: '1-0' | '0-1' | '1/2-1/2' | '*', reason: Termination) {
  const c = new Chess(fen, { skipValidation: true });
  const kings: Record<'w' | 'b', string> = { w: '', b: '' };
  for (const row of c.board()) for (const p of row) if (p?.type === 'k') kings[p.color] = p.square;
  if (!kings.w || !kings.b || result === '*') return [];
  if (result === '1/2-1/2') return [{ square: kings.w, kind: 'draw' as KingBadgeKind }, { square: kings.b, kind: 'draw' as KingBadgeKind }];
  const winner = result === '1-0' ? 'w' : 'b';
  const loser = winner === 'w' ? 'b' : 'w';
  const loserKind: KingBadgeKind = reason === 'scacco matto' ? 'checkmated' : reason === 'tempo scaduto' ? 'timeout' : 'resign';
  return [{ square: kings[winner], kind: 'win' as KingBadgeKind }, { square: kings[loser], kind: loserKind }];
}

function useReview(gameId: string | undefined): { review?: ReviewData; progress?: { done: number; total: number } } {
  const [, force] = useState(0);
  const games = useSyncExternalStore(gamesStore.subscribe, () => gamesStore.value);
  const job = gameId ? getReviewJob(gameId) : undefined;
  useEffect(() => {
    if (!job) return;
    const l = () => force((x) => x + 1);
    job.listeners.add(l);
    return () => void job.listeners.delete(l);
  }, [job]);
  const review = games.find((g) => g.id === gameId)?.review;
  return { review, progress: job?.progress };
}

function coachLine(win: boolean | null, review: ReviewData | undefined, color: 'w' | 'b' | null, reason: Termination): string {
  if (!review || !color) {
    if (win === null) return 'Patta! Vediamo insieme dove potevi spingere di più.';
    return win ? 'Bella vittoria! Guardiamo i momenti chiave della partita.' : 'Non è andata, ma ogni sconfitta insegna qualcosa. Rivediamola insieme.';
  }
  const acc = color === 'w' ? review.accuracy.w : review.accuracy.b;
  const c = color === 'w' ? review.counts.w : review.counts.b;
  const big = c.blunder + c.miss;
  if (c.brilliant > 0) return `Hai trovato una mossa brillante! Precisione ${acc.toFixed(1)}%. Vediamola di nuovo.`;
  if (win && acc >= 85) return `Partita giocata alla grande: ${acc.toFixed(1)}% di precisione.`;
  if (win && big > 0) return `Hai vinto, ma con ${big} ${big === 1 ? 'errore grave' : 'errori gravi'}. Vediamo cosa potevi fare meglio.`;
  if (win) return `Vittoria ${reasonText(reason)}. Precisione ${acc.toFixed(1)}%.`;
  if (win === false && big > 0) return `${big === 1 ? "Un errore grave" : big + ' errori gravi'} ti ${big === 1 ? 'è costato' : 'sono costati'} la partita. Impariamo da ${big === 1 ? 'questo' : 'questi'}.`;
  if (win === false) return `Hai giocato al ${acc.toFixed(1)}% di precisione: l'avversario è stato più preciso. Rivediamola.`;
  return `Patta con ${acc.toFixed(1)}% di precisione.`;
}

export interface EndPlayer {
  name: string;
  avatar?: string;
  elo?: number | string;
  color: 'w' | 'b';
}

export function GameEndModal({
  result, reason, players, myColor, ratingAfter, ratingDelta, gameId, unrated, onReview, onRematch, onNew, newLabel, onClose, rematchLabel, rematchDisabled,
}: {
  result: '1-0' | '0-1' | '1/2-1/2';
  reason: Termination;
  players: [EndPlayer, EndPlayer]; // [bianco, nero]
  myColor: 'w' | 'b' | null;
  ratingAfter?: number;
  ratingDelta?: number;
  gameId?: string;
  unrated?: string;
  onReview?: () => void;
  onRematch?: () => void;
  onNew?: () => void;
  newLabel?: string;
  onClose: () => void;
  rematchLabel?: string;
  rematchDisabled?: boolean;
}) {
  const { review, progress } = useReview(gameId);
  const draw = result === '1/2-1/2';
  const winColor = draw ? null : result === '1-0' ? 'w' : 'b';
  const iWon = myColor && winColor ? myColor === winColor : null;
  const title = draw ? 'Patta' : myColor ? (iWon ? 'Hai vinto!' : winColor === 'w' ? 'Il Bianco ha vinto' : 'Il Nero ha vinto') : winColor === 'w' ? 'Il Bianco ha vinto' : 'Il Nero ha vinto';
  const counts = review && myColor ? (myColor === 'w' ? review.counts.w : review.counts.b) : null;
  const acc = review && myColor ? (myColor === 'w' ? review.accuracy.w : review.accuracy.b) : null;

  return (
    <Modal onClose={onClose}>
      <div className="end-modal">
        <button className="end-close" onClick={onClose} title="Chiudi">✕</button>
        <div className={'end-head ' + (draw ? 'draw' : iWon === false ? 'lose' : 'win')}>
          <div className="end-trophy">{draw ? "½" : <Icon name="trophy" />}</div>
          <h2>{title}</h2>
          <div className="end-sub">{reasonText(reason)}</div>
        </div>

        <div className="end-players">
          {players.map((p, i) => (
            <div key={i} className={'end-player' + (winColor === p.color ? ' winner' : '')}>
              <div className="end-av">
                {p.avatar ? <img src={p.avatar} alt="" /> : <div className="avatar">{p.name[0]}</div>}
              </div>
              <div className="end-pname">{p.name}</div>
              {p.elo !== undefined && <div className="muted small">{p.elo}</div>}
            </div>
          ))}
          <div className="end-vs">{draw ? '½-½' : result}</div>
        </div>

        {ratingAfter !== undefined && ratingDelta !== undefined ? (
          <div className="end-rating">
            <span className="muted">Rating</span> <b>{ratingAfter}</b>{' '}
            <span className={ratingDelta >= 0 ? 'good' : 'bad'}>{ratingDelta >= 0 ? '+' : ''}{ratingDelta}</span>
          </div>
        ) : unrated ? (
          <div className="end-rating muted small">{unrated}</div>
        ) : null}

        <div className="end-coach">
          <img className="end-coach-av" src={svgSrc(COACH_AVATAR)} alt="" />
          <div className="end-bubble">{coachLine(iWon, review, myColor, reason)}</div>
        </div>

        {myColor && (counts || progress) && (
          <div className="end-counts">
            {counts ? (
              <>
                <div className="end-count"><ClassIcon cls="best" size={22} /><b>{counts.best + counts.brilliant + counts.great}</b><span>Migliori</span></div>
                <div className="end-count"><ClassIcon cls="excellent" size={22} /><b>{counts.excellent + counts.good}</b><span>Ottime</span></div>
                <div className="end-count"><ClassIcon cls="blunder" size={22} /><b>{counts.blunder + counts.miss}</b><span>Errori gravi</span></div>
                <div className="end-count"><span className="end-acc">{acc!.toFixed(1)}</span><span>Precisione</span></div>
              </>
            ) : progress ? (
              <div className="end-progress">
                <div className="muted small">Analisi della partita… {Math.round((progress.done / Math.max(1, progress.total)) * 100)}%</div>
                <div className="progress"><div style={{ width: (progress.done / Math.max(1, progress.total)) * 100 + '%' }} /></div>
              </div>
            ) : null}
          </div>
        )}

        {onReview && (
          <button className="btn primary big full" onClick={onReview}>
            <Icon name="star" /> Revisione partita
          </button>
        )}
        <div className="row">
          {onNew && <button className="btn grow" onClick={onNew}>{newLabel ?? 'Nuova partita'}</button>}
          {onRematch && <button className="btn grow" onClick={onRematch} disabled={rematchDisabled}><Icon name="retry" /> {rematchLabel ?? 'Rivincita'}</button>}
        </div>
      </div>
    </Modal>
  );
}
