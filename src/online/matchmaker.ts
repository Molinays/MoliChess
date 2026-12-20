// Ricerca avversario: annunci periodici, abbinamento per cadenza ed Elo con tolleranza che si
// allarga col tempo, poi scambio offerta/risposta WebRTC. Il giocatore con la chiave pubblica
// "minore" fa l'offerta, così due persone non si invitano a vicenda nello stesso istante.

import { acceptOffer, cleanSeek, createOffer, NetHub, newNonce, PROTOCOL, waitOpen, type HubStatus, type SeekInfo, type SigBody, type Via } from './net';
import { relayLink } from './relay';

export interface Seeker {
  pk: string;
  seek: SeekInfo;
  via: Set<Via>;
  lastSeen: number;
  firstSeen: number;
}

export interface MatchFound {
  hub: NetHub;
  pc: RTCPeerConnection;
  channel: RTCDataChannel;
  role: 'offerer' | 'answerer';
  peer: Seeker;
}

export interface SearchStatus {
  phase: 'starting' | 'searching' | 'connecting' | 'error';
  elapsed: number;
  tolerance: number;
  seekers: number; // giocatori visti in ricerca (stessa cadenza)
  hub: HubStatus;
  message?: string;
}

export function eloTolerance(elapsedSec: number) {
  return Math.min(1500, 150 + 50 * Math.floor(elapsedSec / 5));
}

// tempi della segnalazione: via relay ogni messaggio può metterci qualche secondo, più ~3 s di raccolta ICE per lato
const INVITE_TIMEOUT = 25000;
const CHANNEL_TIMEOUT = 25000;
const DIRECT_TIMEOUT = 10000; // oltre, la connessione diretta non si aprirà più: si passa dai relay
const RELAY_REPLY_TIMEOUT = 15000;
const RESEND = 3000; // un messaggio perso non deve costare un intero tentativo
const NET_REPUBLISH = 15000; // l'annuncio sui relay scade dopo 45 s

const renewed = (s: Seeker) => s.lastSeen - s.firstSeen > 8000;

export class Matchmaker {
  private hub: NetHub;
  private seekers = new Map<string, Seeker>();
  private tried = new Map<string, number>();
  private busy = false;
  private stopped = false;
  private timers: number[] = [];
  /** invito che abbiamo fatto noi e di cui aspettiamo la risposta */
  private pending: { pk: string; nonce: string; relay?: boolean; resolve: (b: SigBody | null) => void } | null = null;
  /** invito che stiamo accettando: un "cancel" dell'altro lo interrompe */
  private answering: { pk: string; nonce: string; abort: () => void; relay: () => void } | null = null;
  /** inviti già visti: lo stesso invito arriva sia in rete locale sia dai relay */
  private seenInvites = new Set<string>();
  private lastNetPublish = 0;
  /** nostre risposte, da rimandare se l'altro ripete la richiesta perché non le ha ricevute */
  private replies = new Map<string, { body: SigBody; via: Set<Via>; at: number }>();
  private yielded = '';
  private lastFail = '';
  private hubStatus: HubStatus = { relaysOk: 0, relaysTotal: 0, lan: 'off' };

  constructor(
    private me: SeekInfo,
    relays: string[],
    private opts: { net: boolean; lan: boolean; onStatus: (s: SearchStatus) => void; onMatch: (m: MatchFound) => void },
  ) {
    this.hub = new NetHub(relays, opts.net, opts.lan);
    this.hub.onStatus = (s) => {
      this.hubStatus = s;
      this.emit('searching');
    };
    this.hub.onSeek = (pk, seek, via) => this.onSeek(pk, seek, via);
    this.hub.onSig = (pk, body, via) => void this.onSig(pk, body, via);
  }

  private emit(phase: SearchStatus['phase'], message?: string) {
    if (this.stopped) return;
    const elapsed = (Date.now() - this.me.started) / 1000;
    const seekers = [...this.seekers.values()].filter((s) => this.alive(s) && s.seek.tc === this.me.tc && (s.seek.code ?? '') === (this.me.code ?? '')).length;
    this.opts.onStatus({ phase: this.busy && phase === 'searching' ? 'connecting' : phase, elapsed, tolerance: eloTolerance(elapsed), seekers, hub: this.hubStatus, message: message ?? (this.lastFail || undefined) });
  }

  private alive(s: Seeker) {
    // in rete locale l'annuncio arriva ogni 2 s, dai relay ogni 15 s
    const ttl = s.via.has('lan') ? 7000 : 40000;
    return Date.now() - s.lastSeen < ttl;
  }

  async start() {
    this.emit('starting');
    await this.hub.start();
    if (this.stopped) return;
    if (!this.opts.net && this.hubStatus.lan !== 'on') {
      this.emit('error', 'La rete locale non è disponibile: ' + (this.hubStatus.lanError ?? 'avvia l\'app installata.'));
      return;
    }
    this.publish();
    this.timers.push(window.setInterval(() => this.publish(), 2000));
    this.timers.push(window.setInterval(() => this.tick(), 1000));
  }

  private publish() {
    if (this.busy || this.stopped) return;
    const net = Date.now() - this.lastNetPublish > NET_REPUBLISH;
    if (net) this.lastNetPublish = Date.now();
    void this.hub.publishSeek(this.me, net);
  }

  private onSeek(pk: string, seek: SeekInfo | null, via: Via) {
    if (!seek || seek.v !== PROTOCOL) {
      const s = this.seekers.get(pk);
      if (s) s.via.delete(via);
      if (s && !s.via.size) this.seekers.delete(pk);
      return;
    }
    const s = this.seekers.get(pk);
    if (s) {
      s.seek = seek;
      s.via.add(via);
      s.lastSeen = Date.now();
    } else this.seekers.set(pk, { pk, seek, via: new Set([via]), lastSeen: Date.now(), firstSeen: Date.now() });
  }

  private sameRoom(seek: SeekInfo) {
    return seek.tc === this.me.tc && (seek.code ?? '') === (this.me.code ?? '');
  }

  // la tolleranza cresce con la nostra attesa: l'orologio dell'altro non c'entra
  private compatible(s: Seeker) {
    if (!this.alive(s) || !this.sameRoom(s.seek)) return false;
    return !!this.me.code || Math.abs(s.seek.elo - this.me.elo) <= eloTolerance((Date.now() - this.me.started) / 1000);
  }

  private tick() {
    this.emit('searching');
    if (this.busy || this.stopped) return;
    const cands = [...this.seekers.values()]
      .filter((s) => this.compatible(s) && (this.hub.pk < s.pk || Date.now() - s.firstSeen > 10000) && (this.tried.get(s.pk) ?? 0) < Date.now())
      .sort((a, b) => (b.via.has('lan') ? 1 : 0) - (a.via.has('lan') ? 1 : 0) || (renewed(b) ? 1 : 0) - (renewed(a) ? 1 : 0) || Math.abs(a.seek.elo - this.me.elo) - Math.abs(b.seek.elo - this.me.elo));
    if (cands.length) void this.invite(cands[0]);
  }

  /** Manda un messaggio e lo ripete finché `until` non si risolve. */
  private async ask<T>(pk: string, body: SigBody, via: Set<Via>, until: Promise<T>): Promise<T> {
    const send = () => void this.hub.sendSig(pk, body, via);
    send();
    const timer = window.setInterval(send, RESEND);
    try {
      return await until;
    } finally {
      clearInterval(timer);
    }
  }

  private reply(key: string, pk: string, body: SigBody, via: Set<Via>) {
    this.replies.set(key, { body, via, at: Date.now() });
    return this.hub.sendSig(pk, body, via);
  }

  private release(pk: string, retryMs: number) {
    this.tried.set(pk, Date.now() + retryMs);
    this.busy = false;
    this.emit('searching');
  }

  private async invite(s: Seeker) {
    this.busy = true;
    this.emit('connecting');
    const via = new Set(s.via);
    const nonce = newNonce();
    let pc: RTCPeerConnection | null = null;
    let reason: 'busy' | 'fail' = 'fail';
    let silent = false;
    try {
      const o = await createOffer();
      pc = o.pc;
      if (this.stopped) return void pc.close();
      const answer = new Promise<SigBody | null>((resolve) => {
        this.pending = { pk: s.pk, nonce, resolve };
        setTimeout(() => resolve(null), INVITE_TIMEOUT);
      });
      const a = await this.ask(s.pk, { kind: 'invite', sdp: o.sdp, nonce, seek: this.me }, via, answer);
      // nel frattempo abbiamo accettato l'invito dell'altro: il nostro decade
      if (this.yielded === nonce) return void pc.close();
      this.pending = null;
      if (this.stopped) throw new Error('annullato');
      if (a?.kind === 'busy') reason = 'busy';
      silent = !a;
      if (!a || a.kind !== 'answer' || !a.sdp) throw new Error(a?.kind === 'busy' ? 'occupato' : 'nessuna risposta');
      await pc.setRemoteDescription({ type: 'answer', sdp: a.sdp });
      const ok = await waitOpen(o.channel, DIRECT_TIMEOUT);
      if (this.stopped) throw new Error('annullato');
      if (ok) return this.done({ hub: this.hub, pc, channel: o.channel, role: 'offerer', peer: s });
      // ripiego: le mosse passano dai relay (serve che l'altro sia raggiungibile via internet)
      if (!this.hub.hasNet || !via.has('net')) throw new Error('connessione diretta non riuscita');
      const link = relayLink(this.hub, s.pk, nonce);
      const reply = new Promise<SigBody | null>((resolve) => {
        this.pending = { pk: s.pk, nonce, relay: true, resolve };
        setTimeout(() => resolve(null), RELAY_REPLY_TIMEOUT);
      });
      const r = await this.ask(s.pk, { kind: 'relay', nonce }, via, reply);
      this.pending = null;
      if (r?.kind !== 'relay-ok' || this.stopped) {
        link.pc.close();
        throw new Error('connessione non riuscita');
      }
      pc.close();
      this.done({ hub: this.hub, ...link, role: 'offerer', peer: s });
    } catch (e) {
      pc?.close();
      this.pending = null;
      this.lastFail = `Ultimo tentativo con ${s.seek.name}: ${e instanceof Error ? e.message : 'errore'}. Riprovo…`;
      // avvisa l'altro, così non resta ad aspettare un canale che non si aprirà mai
      if (reason !== 'busy') void this.hub.sendSig(s.pk, { kind: 'cancel', nonce }, via);
      // nessuna risposta: probabilmente non c'è più, meglio passare ad altri per un po'
      if (!this.stopped) this.release(s.pk, reason === 'busy' ? 4000 : silent ? 30000 : 6000);
    }
  }

  private async onSig(pk: string, body: SigBody, via: Via) {
    // richiesta ripetuta: la nostra risposta si è persa, la rimandiamo (anche a partita già avviata)
    if (body.kind === 'invite' || body.kind === 'relay') {
      const sent = this.replies.get(pk + ':' + body.nonce + ':' + body.kind);
      if (sent) {
        if (Date.now() - sent.at > 2000) {
          sent.at = Date.now();
          await this.hub.sendSig(pk, sent.body, sent.via);
        }
        return;
      }
    }
    if (this.stopped) return;
    if (body.kind === 'answer' || body.kind === 'busy' || body.kind === 'relay-ok') {
      // la risposta all'invito arriva due volte (rete locale e relay): la seconda non deve chiudere l'attesa del ripiego
      if (body.kind === 'answer' && this.pending?.relay) return;
      if (this.pending && this.pending.pk === pk && this.pending.nonce === body.nonce) this.pending.resolve(body);
      return;
    }
    if (body.kind === 'relay') {
      if (this.answering && this.answering.pk === pk && this.answering.nonce === body.nonce) this.answering.relay();
      return;
    }
    if (body.kind === 'cancel') {
      if (this.answering && this.answering.pk === pk && this.answering.nonce === body.nonce) this.answering.abort();
      return;
    }
    if (body.kind !== 'invite' || !body.sdp) return;
    // copia dello stesso invito arrivata dall'altro canale: già gestita
    const key = pk + ':' + body.nonce;
    if (this.seenInvites.has(key)) return;
    this.seenInvites.add(key);
    // l'invito porta i dati di chi invita, nel caso il suo annuncio non ci sia ancora arrivato
    const invited = cleanSeek(body.seek);
    const s = this.seekers.get(pk) ?? (invited ? { pk, seek: invited, via: new Set<Via>([via]), lastSeen: Date.now(), firstSeen: Date.now() } : undefined);
    const viaSet = s ? new Set([...s.via, via]) : new Set<Via>([via]);
    // ci siamo invitati a vicenda: vale l'invito del "minore", l'altro ritira il suo
    if (s && this.pending && this.pending.pk === pk && !this.pending.relay && pk < this.hub.pk) {
      this.yielded = this.pending.nonce;
      this.pending.resolve(null);
      this.pending = null;
      this.busy = false;
    }
    // l'Elo l'ha già valutato chi invita: qui contano cadenza, codice ed essere liberi
    if (this.busy || !s || !this.sameRoom(s.seek)) {
      await this.reply(key + ':invite', pk, { kind: 'busy', nonce: body.nonce }, viaSet);
      return;
    }
    this.busy = true;
    this.emit('connecting');
    let pc: RTCPeerConnection | null = null;
    let abort!: () => void;
    const aborted = new Promise<null>((r) => (abort = () => r(null)));
    let askRelay!: () => void;
    const relayAsked = new Promise<'relay'>((r) => (askRelay = () => r('relay')));
    this.answering = { pk, nonce: body.nonce, abort, relay: askRelay };
    try {
      const a = await acceptOffer(body.sdp);
      pc = a.pc;
      if (this.stopped) throw new Error('annullato');
      await this.reply(key + ':invite', pk, { kind: 'answer', sdp: a.sdp, nonce: body.nonce }, viaSet);
      const direct = a.channel.then(async (ch) => ((await waitOpen(ch, CHANNEL_TIMEOUT)) ? ch : null));
      const got = await Promise.race([direct, relayAsked, aborted, new Promise<null>((r) => setTimeout(() => r(null), CHANNEL_TIMEOUT))]);
      if (!got || this.stopped) throw new Error('connessione non riuscita');
      this.answering = null;
      if (got === 'relay') {
        const link = relayLink(this.hub, pk, body.nonce);
        await this.reply(key + ':relay', pk, { kind: 'relay-ok', nonce: body.nonce }, viaSet);
        pc.close();
        this.done({ hub: this.hub, ...link, role: 'answerer', peer: s });
      } else this.done({ hub: this.hub, pc, channel: got, role: 'answerer', peer: s });
    } catch {
      pc?.close();
      this.answering = null;
      this.lastFail = `Ultimo tentativo con ${s.seek.name}: il collegamento non si è aperto. Riprovo…`;
      if (!this.stopped) this.release(pk, 3000);
    }
  }

  private done(m: MatchFound) {
    this.stopTimers();
    // da qui l'hub serve solo per un'eventuale riconnessione: gli annunci non ci interessano più
    this.hub.onSeek = () => {};
    m = { ...m, peer: { ...m.peer, seek: { ...m.peer.seek }, via: new Set(m.peer.via) } };
    void this.hub.unpublishSeek();
    this.stopped = true;
    this.opts.onMatch(m);
  }

  private stopTimers() {
    this.timers.forEach((t) => clearInterval(t));
    this.timers = [];
  }

  /** Annulla la ricerca e chiude tutto. */
  cancel() {
    if (this.stopped) return;
    this.stopped = true;
    this.stopTimers();
    this.pending?.resolve(null);
    this.answering?.abort();
    void this.hub.unpublishSeek().finally(() => setTimeout(() => this.hub.close(), 1500));
  }
}

/**
 * Riconnessione durante una partita: chi aveva fatto l'offerta la rifà ogni pochi secondi,
 * l'altro accetta solo dallo stesso avversario e per la stessa partita.
 */
export function startReconnect(
  hub: NetHub,
  peerPk: string,
  via: Set<Via>,
  role: 'offerer' | 'answerer',
  gameId: string,
  onChannel: (pc: RTCPeerConnection, ch: RTCDataChannel) => void,
): () => void {
  let stopped = false;
  let attempt: { nonce: string; pc: RTCPeerConnection; ch: RTCDataChannel } | null = null;
  const prevSig = hub.onSig;
  hub.onSig = async (pk, body, v) => {
    if (stopped || pk !== peerPk || body.gameId !== gameId) return prevSig(pk, body, v);
    via.add(v);
    if ((role === 'answerer' && body.kind === 'relay') || (role === 'offerer' && body.kind === 'relay-ok' && body.nonce === relayNonce)) {
      // si ascolta il canale prima di rispondere, e la seconda copia della richiesta viene ignorata
      stop();
      attempt?.pc.close();
      const link = relayLink(hub, peerPk, body.nonce);
      if (role === 'answerer') await hub.sendSig(peerPk, { kind: 'relay-ok', nonce: body.nonce, gameId }, via);
      onChannel(link.pc, link.channel);
    } else if (role === 'offerer' && body.kind === 'reanswer' && attempt && body.nonce === attempt.nonce && body.sdp) {
      try {
        await attempt.pc.setRemoteDescription({ type: 'answer', sdp: body.sdp });
        const a = attempt;
        if (await waitOpen(a.ch, 10000)) {
          if (!stopped) {
            stop();
            onChannel(a.pc, a.ch);
          }
        }
      } catch {
        /* nuovo tentativo al prossimo giro */
      }
    } else if (role === 'answerer' && body.kind === 'reinvite' && body.sdp) {
      try {
        const a = await acceptOffer(body.sdp);
        await hub.sendSig(peerPk, { kind: 'reanswer', sdp: a.sdp, nonce: body.nonce, gameId }, via);
        const ch = await Promise.race([a.channel, new Promise<null>((r) => setTimeout(() => r(null), 10000))]);
        if (ch && (await waitOpen(ch, 10000)) && !stopped) {
          stop();
          onChannel(a.pc, ch);
        } else a.pc.close();
      } catch {
        /* ignora */
      }
    }
  };
  let tries = 0;
  const relayNonce = newNonce(); // lo stesso a ogni tentativo: una risposta in ritardo resta valida
  const loop = async () => {
    if (stopped || role !== 'offerer') return;
    // dal secondo giro propone anche il ripiego dai relay
    if (tries++ && hub.hasNet) {
      await hub.sendSig(peerPk, { kind: 'relay', nonce: relayNonce, gameId }, via);
    }
    attempt?.pc.close();
    const o = await createOffer();
    if (stopped) return o.pc.close();
    attempt = { nonce: newNonce(), pc: o.pc, ch: o.channel };
    await hub.sendSig(peerPk, { kind: 'reinvite', sdp: o.sdp, nonce: attempt.nonce, gameId }, via);
  };
  void loop();
  const timer = window.setInterval(() => void loop(), 7000);
  function stop() {
    stopped = true;
    clearInterval(timer);
    hub.onSig = prevSig;
  }
  return () => {
    if (!stopped) attempt?.pc.close();
    stop();
  };
}
