// Premosse come su chess.com: nessun limite di numero, e ognuna ricorda cosa si aspettava di
// prendere. Se quando tocca a te quel pezzo non è più lì (o ce n'è un altro), si annulla tutta la
// catena: altrimenti "prendo il cavallo" diventerebbe una mossa a vuoto.

import { applyPremoves, pieceAt } from '../components/Board';

export interface Premove {
  /** mossa in UCI (e2e4, e7e8q) */
  u: string;
  /** pezzo avversario che si contava di prendere ("bn"), null se la casa era vuota */
  cap: string | null;
}

/** Aggiunge una premossa in coda, registrando la presa prevista sulla posizione "virtuale". */
export function addPremove(fen: string, queue: Premove[], u: string): Premove[] {
  const virt = applyPremoves(fen, queue.map((p) => p.u));
  const mover = pieceAt(virt, u.slice(0, 2));
  const target = pieceAt(virt, u.slice(2, 4));
  const cap = mover && target && target[0] !== mover[0] ? target : null;
  return [...queue, { u, cap }];
}

/** La premossa fa ancora quello che si voleva? (stessa presa prevista) */
export function premoveStillValid(fen: string, p: Premove): boolean {
  return !p.cap || pieceAt(fen, p.u.slice(2, 4)) === p.cap;
}
