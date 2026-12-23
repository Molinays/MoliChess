// Registrazione di una partita online finita: archivio, rating e revisione in sottofondo.
import { Chess } from 'chess.js';
import type { Termination } from '../components/GameEnd';
import { startReview } from '../lib/bgReview';
import { START_FEN, parseUci, pgnName } from '../lib/chess';
import { findOpening } from '../lib/openings';
import { dayKey, eloUpdate, gamesStore, profileStore, saveGame, settingsStore } from '../lib/storage';
import { takeExpired } from './active';

export const tcParse = (id: string) => {
  const [b, i] = id.split('+').map(Number);
  return { base: b * 60 * 1000, inc: (i || 0) * 1000 };
};

export interface OnlineResult {
  id: string;
  myColor: 'w' | 'b';
  tc: string;
  sans: string[];
  opp: { name: string; elo: number; avatar?: string; thumb?: string };
  result: '1-0' | '0-1' | '1/2-1/2';
  reason: Termination;
  assisted: boolean;
}

/** Salva la partita e aggiorna il rating. Restituisce la variazione (undefined se non vale). */
export function recordOnline(g: OnlineResult): number | undefined {
  const s = settingsStore.value;
  const myName = s.playerName || 'Giocatore';
  const myElo = profileStore.value.onlineRating;
  const { opp, sans, myColor } = g;
  const chess = new Chess();
  for (const san of sans) chess.move(san);
  const white = myColor === 'w' ? myName : opp.name;
  const black = myColor === 'b' ? myName : opp.name;
  chess.setHeader('Event', g.assisted ? 'Partita online (con aiuti)' : 'Partita online');
  chess.setHeader('Site', 'MoliChess P2P');
  chess.setHeader('Date', dayKey().replace(/-/g, '.'));
  chess.setHeader('White', pgnName(white));
  chess.setHeader('Black', pgnName(black));
  chess.setHeader('WhiteElo', String(myColor === 'w' ? myElo : opp.elo));
  chess.setHeader('BlackElo', String(myColor === 'b' ? myElo : opp.elo));
  chess.setHeader('Result', g.result);
  const t = tcParse(g.tc);
  chess.setHeader('TimeControl', `${t.base / 1000}+${t.inc / 1000}`);
  let delta: number | undefined;
  if (sans.length >= 2 && g.reason !== 'annullata' && !g.assisted) {
    const score = g.result === '1/2-1/2' ? 0.5 : (g.result === '1-0') === (myColor === 'w') ? 1 : 0;
    const nr = eloUpdate(myElo, opp.elo, score, profileStore.value.onlineHistory.length);
    delta = nr - myElo;
    profileStore.set((p) => ({ ...p, onlineRating: nr, onlineHistory: [...p.onlineHistory, { t: Date.now(), r: nr }] }));
  }
  if (sans.length) {
    saveGame({
      id: g.id,
      date: Date.now(),
      white,
      black,
      whiteElo: myColor === 'w' ? myElo : opp.elo,
      blackElo: myColor === 'b' ? myElo : opp.elo,
      result: g.result,
      termination: g.reason,
      pgn: chess.pgn(),
      moves: sans,
      mode: 'online',
      playerColor: myColor,
      timeControl: g.tc,
      opening: findOpening(sans)?.name,
      // nell'archivio basta la miniatura: 500 foto intere non ci starebbero
      oppAvatar: opp.avatar && opp.avatar.length > 5000 ? opp.thumb ?? 'default' : opp.avatar,
      assisted: g.assisted || undefined,
    });
    if (sans.length >= 2) startReview(g.id, START_FEN, sans, s.reviewDepth);
  }
  return delta;
}

/** Partita lasciata a metà e mai ripresa in tempo: per l'avversario è vinta, quindi per noi è persa. */
export function settleExpired() {
  const a = takeExpired();
  if (!a || a.waiting || a.ucis.length < 2 || gamesStore.value.some((g) => g.id === a.id)) return;
  try {
    const c = new Chess();
    for (const u of a.ucis) c.move(parseUci(u));
    if (c.isGameOver()) return;
    recordOnline({
      id: a.id, myColor: a.myColor, tc: a.tc, sans: c.history(), opp: a.opp,
      result: a.myColor === 'w' ? '0-1' : '1-0', reason: 'disconnessione', assisted: !!a.assisted,
    });
  } catch {
    /* dati rovinati: niente da registrare */
  }
}
