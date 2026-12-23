// Canale di gioco sopra il DataChannel: messaggi JSON, ping ogni 2 secondi, sostituzione del
// canale dopo una riconnessione.

export type GameMsg =
  | { t: 'hello'; name: string; elo: number; avatar?: string; country?: string; v: number }
  | { t: 'start'; gameId: string; offererWhite: boolean; tc: string }
  | { t: 'move'; uci: string; ply: number; clock: number }
  | { t: 'sync'; gameId: string; ucis: string[]; clocks?: { w: number; b: number }; ask?: boolean }
  | { t: 'avatar'; n: number; i: number; d: string } // immagine grande (GIF) spezzata in pezzi
  | { t: 'ping'; id: number; ts: number }
  | { t: 'pong'; id: number; ts: number }
  | { t: 'resign' }
  | { t: 'abort' }
  | { t: 'draw-offer' }
  | { t: 'draw-accept' }
  | { t: 'draw-decline' }
  | { t: 'flag' }
  | { t: 'timeout' }
  | { t: 'illegal' }
  | { t: 'rematch-offer' }
  | { t: 'rematch-accept' }
  | { t: 'rematch-decline' }
  | { t: 'bye' };

/** Oltre questa misura non è un messaggio di MoliChess (il più grande è un pezzo di foto, 12 KB, o la foto nel saluto). */
const MAX_MSG = 64 * 1024;

export class Session {
  ping: number | null = null;
  private pingId = 0;
  private lastPong = Date.now();
  private timer: number;
  connected = true;
  onMsg: (m: GameMsg) => void = () => {};
  onPing: (ms: number) => void = () => {};
  onDrop: () => void = () => {};

  private beats = 0;

  /** true quando le mosse passano dai relay invece che dalla connessione diretta */
  get relayed() {
    return !!(this.ch as RTCDataChannel & { relayed?: boolean }).relayed;
  }

  constructor(public pc: RTCPeerConnection, private ch: RTCDataChannel) {
    this.attach();
    this.timer = window.setInterval(() => this.heartbeat(), 2000);
  }

  private attach() {
    this.ch.onmessage = (e) => {
      let m: GameMsg;
      if (typeof e.data !== 'string' || e.data.length > MAX_MSG) return;
      try {
        m = JSON.parse(e.data);
      } catch {
        return;
      }
      if (!m || typeof m !== 'object' || typeof (m as { t?: unknown }).t !== 'string') return;
      if (m.t === 'ping') return this.send({ t: 'pong', id: m.id, ts: m.ts });
      if (m.t === 'pong') {
        this.lastPong = Date.now();
        const ms = Math.round(performance.now() - m.ts);
        if (!Number.isFinite(ms)) return;
        this.ping = Math.max(1, ms);
        return this.onPing(this.ping);
      }
      this.lastPong = Date.now();
      this.onMsg(m);
    };
    this.ch.onclose = () => this.drop();
    this.pc.onconnectionstatechange = () => {
      if (this.pc.connectionState === 'failed' || this.pc.connectionState === 'closed') this.drop();
    };
    this.lastPong = Date.now();
    this.connected = true;
  }

  private heartbeat() {
    if (!this.connected) return;
    // dai relay: meno ping (limitano i messaggi frequenti) e più pazienza
    if (!this.relayed || this.beats++ % 2 === 0) this.send({ t: 'ping', id: ++this.pingId, ts: performance.now() });
    if (Date.now() - this.lastPong > (this.relayed ? 18000 : 9000)) this.drop();
  }

  private drop() {
    if (!this.connected) return;
    this.connected = false;
    this.ping = null;
    this.onDrop();
  }

  /** Dopo una riconnessione riusa la sessione con il nuovo canale. */
  replace(pc: RTCPeerConnection, ch: RTCDataChannel) {
    try {
      this.ch.onclose = null;
      this.pc.onconnectionstatechange = null;
      this.pc.close();
    } catch {
      /* già chiuso */
    }
    this.pc = pc;
    this.ch = ch;
    this.attach();
    this.heartbeat();
  }

  send(m: GameMsg) {
    if (this.ch.readyState !== 'open') return false;
    try {
      this.ch.send(JSON.stringify(m));
      return true;
    } catch {
      return false;
    }
  }

  /** silent: chiusura dell'app a partita in corso, senza "bye" (l'avversario aspetta il rientro). */
  close(silent = false) {
    clearInterval(this.timer);
    this.connected = false;
    try {
      if (!silent) this.send({ t: 'bye' });
      this.ch.onclose = null;
      setTimeout(() => this.pc.close(), 300);
    } catch {
      /* ignora */
    }
  }
}
