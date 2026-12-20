// Ripiego quando i due PC non riescono a collegarsi direttamente (router, CGNAT, reti mobili):
// le mosse passano dai relay Nostr, cifrate. Stessa forma di un DataChannel, con conferme e
// ritrasmissioni perché i relay non garantiscono la consegna né l'ordine.

import type { NetHub } from './net';

interface Frame {
  c: string; // id del canale: cambia a ogni riconnessione
  a: number; // ultimo messaggio ricevuto in ordine
  s?: number; // numero progressivo (assente per ping, pong e conferme)
  d?: string;
}

export class RelayChannel {
  readonly relayed = true;
  readyState: 'open' | 'closed' = 'open';
  onclose: (() => void) | null = null;
  private handler: ((e: { data: string }) => void) | null = null;
  private inbox: string[] = [];
  private out = new Map<number, { d: string; sent: number }>();
  private early = new Map<number, string>();
  private nextOut = 1;
  private got = 0;
  private ackTimer: number | null = null;
  private timer: number;

  constructor(private hub: NetHub, private peer: string, private cid: string) {
    hub.liveHandlers.set(peer + cid, (f) => this.receive(f as Frame));
    this.timer = window.setInterval(() => {
      const now = Date.now();
      for (const [s, m] of this.out) if (now - m.sent > 3000) this.post(s, m.d);
    }, 1000);
  }

  set onmessage(h: ((e: { data: string }) => void) | null) {
    this.handler = h;
    if (h) this.inbox.splice(0).forEach((d) => h({ data: d }));
  }

  send(d: string) {
    if (this.readyState !== 'open') return;
    if (/^\{"t":"p[io]ng"/.test(d)) return this.post(undefined, d);
    const s = this.nextOut++;
    this.out.set(s, { d, sent: 0 });
    this.post(s, d);
  }

  private post(s?: number, d?: string) {
    if (s !== undefined) {
      const m = this.out.get(s);
      if (m) m.sent = Date.now();
    }
    void this.hub.sendLive(this.peer, { c: this.cid, a: this.got, s, d } satisfies Frame);
  }

  private deliver(d: string) {
    if (this.handler) this.handler({ data: d });
    else this.inbox.push(d);
  }

  private receive(f: Frame) {
    if (this.readyState !== 'open') return;
    for (const s of this.out.keys()) if (s <= f.a) this.out.delete(s);
    if (typeof f.d !== 'string') return;
    if (typeof f.s !== 'number') return this.deliver(f.d);
    if (f.s > this.got && f.s <= this.got + 200) this.early.set(f.s, f.d);
    for (let d = this.early.get(this.got + 1); d !== undefined; d = this.early.get(this.got + 1)) {
      this.early.delete(++this.got);
      this.deliver(d);
    }
    // conferma, anche per i doppioni (la conferma precedente può essersi persa)
    this.ackTimer ??= window.setTimeout(() => {
      this.ackTimer = null;
      this.post();
    }, 500);
  }

  close() {
    if (this.readyState === 'closed') return;
    this.readyState = 'closed';
    clearInterval(this.timer);
    if (this.ackTimer) clearTimeout(this.ackTimer);
    this.hub.liveHandlers.delete(this.peer + this.cid);
  }
}

/** La coppia "connessione + canale" che si aspetta la sessione di gioco. */
export function relayLink(hub: NetHub, peer: string, cid: string): { pc: RTCPeerConnection; channel: RTCDataChannel } {
  const channel = new RelayChannel(hub, peer, cid);
  const pc = { connectionState: 'connected', onconnectionstatechange: null, close: () => channel.close() };
  return { pc: pc as unknown as RTCPeerConnection, channel: channel as unknown as RTCDataChannel };
}
