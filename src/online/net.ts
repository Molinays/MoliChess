// Livello di rete dell'online: trovare avversari e scambiarsi la connessione WebRTC.
// Due canali in parallelo: relay Nostr pubblici (internet) e broadcast UDP (rete locale, via Rust).
// Le partite passano poi su un DataChannel WebRTC diretto tra i due PC.

import { SimplePool } from 'nostr-tools/pool';
import { finalizeEvent, generateSecretKey, getPublicKey } from 'nostr-tools/pure';
import * as nip44 from 'nostr-tools/nip44';

export const PROTOCOL = 1;
const SEEK_KIND = 30078; // dati applicativi sostituibili (NIP-78), con scadenza (NIP-40)
// Anche la segnalazione usa eventi sostituibili con scadenza: molti relay rifiutano gli eventi
// effimeri se l'orologio del PC non è perfettamente allineato al loro ("ephemeral event expired").
const SIG_KIND = 30078;
const SEEK_TAG = 'molichess-seek-v1';
const SIG_TAG = 'molichess-sig-v1';
// mosse di ripiego quando la connessione diretta non riesce: eventi effimeri, i relay non li conservano
const LIVE_KIND = 21078;
const LIVE_TAG = 'molichess-live-v1';

export const ICE_SERVERS: RTCIceServer[] = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
  { urls: 'stun:stun.cloudflare.com:3478' },
];

export interface SeekInfo {
  name: string;
  elo: number;
  avatar: string; // solo id della galleria (le immagini caricate passano sul canale diretto)
  thumb?: string; // miniatura JPEG minuscola dell'immagine caricata, per mostrarla subito
  country: string;
  tc: string; // es. "3+0"
  code?: string; // partita privata con codice
  started: number; // ms epoch
  v: number;
}

export type Via = 'net' | 'lan';

export interface SigBody {
  kind: 'invite' | 'answer' | 'busy' | 'cancel' | 'reinvite' | 'reanswer' | 'relay' | 'relay-ok';
  sdp?: string;
  gameId?: string;
  nonce: string;
  seek?: SeekInfo; // con l'invito: chi lo riceve può non aver ancora visto l'annuncio
}

interface Envelope {
  app: 'molichess';
  v: number;
  type: 'seek' | 'sig' | 'unseek';
  from: string;
  to?: string;
  id: string;
  body: unknown;
}

const isTauri = () => typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
// ---- orologio ----
// I relay confrontano la scadenza degli eventi con la loro ora: se l'orologio del PC è indietro
// anche di un minuto, gli annunci arrivano "già scaduti" e vengono scartati. All'avvio della
// ricerca chiediamo l'ora esatta a un server NTP (via Rust) e correggiamo tutti gli orari.
let clockOffsetMs = 0;
let clockSynced: Promise<void> | null = null;
export function syncClock(): Promise<void> {
  if (!clockSynced) {
    clockSynced = (async () => {
      if (!isTauri()) return;
      try {
        const { invoke } = await import('@tauri-apps/api/core');
        clockOffsetMs = await invoke<number>('clock_offset');
      } catch {
        clockSynced = null; // riproverà alla prossima ricerca
      }
    })();
  }
  return clockSynced;
}
export const clockOffset = () => clockOffsetMs;
/** Ora "vera" in secondi, come la intendono i relay. */
const netNow = () => Math.floor((Date.now() + clockOffsetMs) / 1000);

const rid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

/** Nome ricevuto dalla rete: niente caratteri di controllo né marcatori che invertono la direzione del testo. */
export function cleanName(s: string): string {
  return s.slice(0, 200).replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u2069\ufeff]/g, '').trim().slice(0, 24) || 'Giocatore';
}

export function cleanSeek(x: unknown): SeekInfo | null {
  if (!x || typeof x !== 'object') return null;
  const o = x as Record<string, unknown>;
  if (typeof o.name !== 'string' || typeof o.elo !== 'number' || typeof o.tc !== 'string') return null;
  return {
    name: cleanName(o.name),
    elo: Math.max(100, Math.min(3500, Math.round(o.elo))),
    avatar: typeof o.avatar === 'string' && /^[a-z0-9_-]{1,24}$/.test(o.avatar) ? o.avatar : 'default',
    thumb: typeof o.thumb === 'string' && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]{20,3000}$/.test(o.thumb) ? o.thumb : undefined,
    country: typeof o.country === 'string' && /^[A-Z]{0,2}$/.test(o.country) ? o.country : '',
    tc: o.tc.slice(0, 10),
    code: typeof o.code === 'string' && o.code ? o.code.slice(0, 12).toUpperCase() : undefined,
    started: typeof o.started === 'number' ? o.started : Date.now(),
    v: typeof o.v === 'number' ? o.v : 0,
  };
}

export interface HubStatus {
  relaysOk: number;
  relaysTotal: number;
  lan: 'off' | 'on' | 'error';
  lanError?: string;
}

/**
 * Hub: identità effimera + i due trasporti. Una nuova chiave a ogni ricerca,
 * così nessuno può collegare tra loro le tue partite.
 */
export class NetHub {
  readonly sk: Uint8Array;
  readonly pk: string;
  private pool: SimplePool | null = null;
  private subs: { close: () => void }[] = [];
  private lanUnlisten: (() => void) | null = null;
  private seenIds = new Set<string>();
  private lastSeekAt = 0; // created_at dell'ultimo annuncio: quello dopo deve essere più recente per sostituirlo
  private convKeys = new Map<string, Uint8Array>();
  private seekAt = new Map<string, number>();
  private firstSeek = new Map<string, { created: number; at: number }>();
  private closed = false;
  status: HubStatus = { relaysOk: 0, relaysTotal: 0, lan: 'off' };
  onSeek: (pk: string, seek: SeekInfo | null, via: Via) => void = () => {};
  onSig: (pk: string, body: SigBody, via: Via) => void = () => {};
  onStatus: (s: HubStatus) => void = () => {};
  /** canali di ripiego aperti, per chiave dell'avversario + id canale */
  liveHandlers = new Map<string, (frame: unknown) => void>();

  /** sk: solo per rientrare in una partita dopo un riavvio (stessa identità di prima). */
  constructor(private relays: string[], private useNet: boolean, private useLan: boolean, sk?: Uint8Array) {
    this.sk = sk ?? generateSecretKey();
    this.pk = getPublicKey(this.sk);
  }

  async start() {
    if (this.useNet && this.relays.length) {
      await Promise.race([syncClock(), new Promise((r) => setTimeout(r, 4000))]);
      if (this.closed) return; // ricerca annullata durante l'attesa: niente connessioni orfane
      this.pool = new SimplePool({ enableReconnect: true });
      this.status.relaysTotal = this.relays.length;
      // margine largo: se l'orologio di uno dei due è sbagliato (server orario bloccato) si deve vedere lo stesso
      const since = netNow() - 3600;
      this.subs.push(
        this.pool.subscribeMany(this.relays, { kinds: [SEEK_KIND], '#t': [SEEK_TAG], since }, {
          onevent: (ev) => {
            if (ev.pubkey === this.pk || !ev.tags.some((t) => t[0] === 'd' && t[1] === 'molichess-seek')) return;
            // ogni relay rimanda gli stessi eventi: conta solo il più recente di ciascun giocatore
            if ((this.seekAt.get(ev.pubkey) ?? 0) > ev.created_at) return;
            this.seekAt.set(ev.pubkey, ev.created_at);
            // annuncio rimasto sul relay da una ricerca vecchia: chi cerca davvero lo rinnova ogni 15 s.
            // Se invece lo vediamo rinnovarsi sotto i nostri occhi è vivo, qualunque ora segni il suo PC.
            const first = this.firstSeek.get(ev.pubkey);
            if (!first) this.firstSeek.set(ev.pubkey, { created: ev.created_at, at: Date.now() });
            const renewed = !!first && ev.created_at - first.created >= 10 && Date.now() - first.at > 5000;
            const exp = ev.tags.find((t) => t[0] === 'expiration')?.[1];
            const old = netNow() - ev.created_at > 45 || (!!exp && +exp < netNow());
            if (old && !renewed) return;
            let content: unknown = null;
            try {
              content = JSON.parse(ev.content);
            } catch {
              return;
            }
            this.onSeek(ev.pubkey, cleanSeek(content), 'net');
          },
        }),
      );
      this.subs.push(
        this.pool.subscribeMany(this.relays, { kinds: [SIG_KIND], '#p': [this.pk], '#t': [SIG_TAG], since: netNow() - 3600 }, {
          onevent: (ev) => {
            if (this.seenIds.has(ev.id)) return;
            this.seenIds.add(ev.id);
            try {
              const plain = nip44.decrypt(ev.content, this.conv(ev.pubkey));
              const body = JSON.parse(plain) as SigBody;
              if (body && typeof body.kind === 'string' && typeof body.nonce === 'string') this.onSig(ev.pubkey, body, 'net');
            } catch {
              /* messaggio non valido */
            }
          },
        }),
      );
      this.subs.push(
        this.pool.subscribeMany(this.relays, { kinds: [LIVE_KIND], '#p': [this.pk], '#t': [LIVE_TAG] }, {
          onevent: (ev) => {
            if (this.seenIds.has(ev.id)) return;
            this.seenIds.add(ev.id);
            try {
              const f = JSON.parse(nip44.decrypt(ev.content, this.conv(ev.pubkey))) as { c?: unknown; a?: unknown };
              if (f && typeof f.c === 'string' && typeof f.a === 'number') this.liveHandlers.get(ev.pubkey + f.c)?.(f);
            } catch {
              /* messaggio non valido */
            }
          },
        }),
      );
      // stato dei relay
      setTimeout(() => this.refreshRelayStatus(), 2500);
    }
    if (this.useLan && isTauri()) {
      try {
        const { invoke } = await import('@tauri-apps/api/core');
        const { listen } = await import('@tauri-apps/api/event');
        await invoke('lan_start');
        const off = await listen<{ from: string; data: string }>('lan-msg', (e) => this.onLan(e.payload.data));
        if (this.closed) return off();
        this.lanUnlisten = off;
        this.status.lan = 'on';
      } catch (e) {
        this.status.lan = 'error';
        this.status.lanError = String(e);
      }
    }
    this.onStatus({ ...this.status });
  }

  private refreshRelayStatus() {
    if (!this.pool) return;
    const st = this.pool.listConnectionStatus?.();
    if (st) this.status.relaysOk = [...st.values()].filter(Boolean).length;
    this.onStatus({ ...this.status });
  }

  private conv(pk: string) {
    let k = this.convKeys.get(pk);
    if (!k) {
      k = nip44.getConversationKey(this.sk, pk);
      this.convKeys.set(pk, k);
    }
    return k;
  }

  private onLan(data: string) {
    let env: Envelope;
    try {
      env = JSON.parse(data);
    } catch {
      return;
    }
    if (env?.app !== 'molichess' || env.from === this.pk || typeof env.from !== 'string' || !/^[0-9a-f]{64}$/.test(env.from)) return;
    if (this.seenIds.has(env.id)) return;
    this.seenIds.add(env.id);
    if (env.type === 'seek') this.onSeek(env.from, cleanSeek(env.body), 'lan');
    else if (env.type === 'unseek') this.onSeek(env.from, null, 'lan');
    else if (env.type === 'sig' && env.to === this.pk) {
      const b = env.body as SigBody;
      if (b && typeof b.kind === 'string' && typeof b.nonce === 'string') this.onSig(env.from, b, 'lan');
    }
  }

  private async lanSend(env: Omit<Envelope, 'app' | 'v' | 'id' | 'from'>) {
    if (this.status.lan !== 'on') return;
    const { invoke } = await import('@tauri-apps/api/core');
    const full: Envelope = { app: 'molichess', v: PROTOCOL, id: rid(), from: this.pk, ...env };
    await invoke('lan_send', { data: JSON.stringify(full) }).catch(() => {});
  }

  /** Pubblica (o rinnova) l'annuncio di ricerca. */
  async publishSeek(seek: SeekInfo, net: boolean) {
    void this.lanSend({ type: 'seek', body: seek });
    if (net && this.pool) {
      const now = Math.max(netNow(), this.lastSeekAt + 1);
      this.lastSeekAt = now;
      const ev = finalizeEvent(
        {
          kind: SEEK_KIND,
          created_at: now,
          tags: [['d', 'molichess-seek'], ['t', SEEK_TAG], ['expiration', String(now + 3600)]],
          content: JSON.stringify(seek),
        },
        this.sk,
      );
      await this.publish(ev);
      this.refreshRelayStatus();
    }
  }

  /** Ritira l'annuncio di ricerca. */
  async unpublishSeek() {
    void this.lanSend({ type: 'unseek', body: null });
    if (this.pool) {
      const now = netNow();
      const ev = finalizeEvent(
        // la scadenza deve stare nel futuro: i relay rifiutano gli eventi già scaduti, e allora il vecchio
        // annuncio resterebbe visibile. Il contenuto vuoto vuol dire "non sono più in ricerca".
        { kind: SEEK_KIND, created_at: Math.max(now, this.lastSeekAt + 1), tags: [['d', 'molichess-seek'], ['t', SEEK_TAG], ['expiration', String(now + 3600)]], content: '{}' },
        this.sk,
      );
      await this.publish(ev);
    }
  }

  /** Messaggio di segnalazione diretto a un altro giocatore, su tutti i canali che lo raggiungono. */
  async sendSig(to: string, body: SigBody, via: Set<Via>) {
    if (via.has('lan')) void this.lanSend({ type: 'sig', to, body });
    if (via.has('net') && this.pool) {
      const ev = finalizeEvent(
        {
          kind: SIG_KIND,
          created_at: netNow(),
          tags: [['d', 'molichess-sig-' + body.nonce + '-' + body.kind], ['p', to], ['t', SIG_TAG], ['expiration', String(netNow() + 3600)]],
          content: nip44.encrypt(JSON.stringify(body), this.conv(to)),
        },
        this.sk,
      );
      await this.publish(ev);
    }
  }

  get hasNet() {
    return !!this.pool;
  }

  async sendLive(to: string, frame: unknown) {
    if (!this.pool) return;
    const ev = finalizeEvent(
      { kind: LIVE_KIND, created_at: netNow(), tags: [['p', to], ['t', LIVE_TAG]], content: nip44.encrypt(JSON.stringify(frame), this.conv(to)) },
      this.sk,
    );
    await this.publish(ev);
  }

  /** Basta che un relay accetti: uno lento o bloccato non deve ritardare gli altri. */
  private async publish(ev: ReturnType<typeof finalizeEvent>) {
    if (this.pool) await Promise.any(this.pool.publish(this.relays, ev)).catch(() => {});
  }

  close() {
    this.closed = true;
    this.subs.forEach((s) => s.close());
    this.subs = [];
    this.lanUnlisten?.();
    this.lanUnlisten = null;
    if (this.pool) {
      try {
        this.pool.close(this.relays);
      } catch {
        /* già chiuso */
      }
      this.pool = null;
    }
  }
}

// ---------------- WebRTC ----------------

function waitIce(pc: RTCPeerConnection, ms = 3000): Promise<void> {
  if (pc.iceGatheringState === 'complete') return Promise.resolve();
  return new Promise((res) => {
    const t = setTimeout(res, ms);
    pc.addEventListener('icegatheringstatechange', () => {
      if (pc.iceGatheringState === 'complete') {
        clearTimeout(t);
        res();
      }
    });
  });
}

export async function createOffer(): Promise<{ pc: RTCPeerConnection; channel: RTCDataChannel; sdp: string }> {
  const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });
  const channel = pc.createDataChannel('game', { ordered: true });
  await pc.setLocalDescription(await pc.createOffer());
  await waitIce(pc);
  return { pc, channel, sdp: pc.localDescription!.sdp };
}

export async function acceptOffer(sdp: string): Promise<{ pc: RTCPeerConnection; channel: Promise<RTCDataChannel>; sdp: string }> {
  const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });
  const channel = new Promise<RTCDataChannel>((res) => {
    pc.ondatachannel = (e) => res(e.channel);
  });
  await pc.setRemoteDescription({ type: 'offer', sdp });
  await pc.setLocalDescription(await pc.createAnswer());
  await waitIce(pc);
  return { pc, channel, sdp: pc.localDescription!.sdp };
}

export function waitOpen(ch: RTCDataChannel, ms: number): Promise<boolean> {
  if (ch.readyState === 'open') return Promise.resolve(true);
  return new Promise((res) => {
    const t = setTimeout(() => res(false), ms);
    ch.addEventListener('open', () => {
      clearTimeout(t);
      res(true);
    });
    ch.addEventListener('close', () => {
      clearTimeout(t);
      res(false);
    });
  });
}

export const newNonce = rid;
