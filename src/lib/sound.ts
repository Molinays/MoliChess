import { settingsStore } from './storage';

// Suoni originali sintetizzati con WebAudio (legno sul legno, campanelle morbide).
// L'utente può sostituirli con un proprio pacchetto (Impostazioni → Suoni).

export type SoundKind =
  | 'move-self' | 'move-opponent' | 'capture' | 'check' | 'castle' | 'promote' | 'premove'
  | 'game-start' | 'game-end' | 'low-time' | 'illegal' | 'notify' | 'good' | 'bad';

export const SOUND_KINDS: { kind: SoundKind; label: string }[] = [
  { kind: 'move-self', label: 'Tua mossa' },
  { kind: 'move-opponent', label: 'Mossa avversaria' },
  { kind: 'capture', label: 'Cattura' },
  { kind: 'check', label: 'Scacco' },
  { kind: 'castle', label: 'Arrocco' },
  { kind: 'promote', label: 'Promozione' },
  { kind: 'premove', label: 'Premossa' },
  { kind: 'game-start', label: 'Inizio partita' },
  { kind: 'game-end', label: 'Fine partita' },
  { kind: 'low-time', label: 'Tempo in esaurimento' },
  { kind: 'illegal', label: 'Mossa illegale' },
  { kind: 'notify', label: 'Avversario trovato' },
  { kind: 'good', label: 'Risposta giusta' },
  { kind: 'bad', label: 'Risposta sbagliata' },
];

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
function ac() {
  if (!ctx) {
    ctx = new AudioContext();
    master = ctx.createGain();
    const comp = ctx.createDynamicsCompressor();
    master.connect(comp).connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  master!.gain.value = settingsStore.value.volume;
  return ctx;
}
const out = () => master!;

let noiseBuf: AudioBuffer | null = null;
function noise(c: AudioContext) {
  if (!noiseBuf) {
    noiseBuf = c.createBuffer(1, c.sampleRate * 0.5, c.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  return noiseBuf;
}

/** "Tock" di un pezzo di legno appoggiato sulla scacchiera. */
function tock(t: number, { pitch = 1, gain = 1, bright = 1 } = {}) {
  const c = ac();
  const now = c.currentTime + t;
  // clic d'attacco
  const n = c.createBufferSource();
  n.buffer = noise(c);
  const bp = c.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = 2600 * pitch * bright;
  bp.Q.value = 1.4;
  const ng = c.createGain();
  ng.gain.setValueAtTime(0.9 * gain, now);
  ng.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
  n.connect(bp).connect(ng).connect(out());
  n.start(now, Math.random() * 0.3, 0.05);
  // corpo risonante del legno
  for (const [f, g, d] of [[190, 0.9, 0.09], [420, 0.45, 0.06], [880, 0.18, 0.04]] as const) {
    const o = c.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(f * pitch * 1.25, now);
    o.frequency.exponentialRampToValueAtTime(f * pitch, now + 0.03);
    const og = c.createGain();
    og.gain.setValueAtTime(0, now);
    og.gain.linearRampToValueAtTime(g * gain, now + 0.003);
    og.gain.exponentialRampToValueAtTime(0.0005, now + d);
    o.connect(og).connect(out());
    o.start(now);
    o.stop(now + d + 0.02);
  }
}

function bell(t: number, freq: number, dur = 0.5, gain = 0.25) {
  const c = ac();
  const now = c.currentTime + t;
  for (const [mult, g] of [[1, 1], [2.01, 0.35], [3.0, 0.12]] as const) {
    const o = c.createOscillator();
    o.type = 'sine';
    o.frequency.value = freq * mult;
    const og = c.createGain();
    og.gain.setValueAtTime(0, now);
    og.gain.linearRampToValueAtTime(gain * g, now + 0.008);
    og.gain.exponentialRampToValueAtTime(0.0005, now + dur / mult);
    o.connect(og).connect(out());
    o.start(now);
    o.stop(now + dur + 0.05);
  }
}

function buzz(t: number, freq: number, dur: number, gain = 0.15) {
  const c = ac();
  const now = c.currentTime + t;
  const o = c.createOscillator();
  o.type = 'triangle';
  o.frequency.value = freq;
  const lp = c.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 900;
  const g = c.createGain();
  g.gain.setValueAtTime(0, now);
  g.gain.linearRampToValueAtTime(gain, now + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0005, now + dur);
  o.connect(lp).connect(g).connect(out());
  o.start(now);
  o.stop(now + dur + 0.02);
}

function synth(kind: SoundKind) {
  switch (kind) {
    case 'move-self': tock(0, { pitch: 1 }); break;
    case 'move-opponent': tock(0, { pitch: 0.88, bright: 0.85 }); break;
    case 'capture': tock(0, { pitch: 1.05, gain: 1.2, bright: 1.3 }); tock(0.045, { pitch: 0.8, gain: 0.8 }); break;
    case 'castle': tock(0, { pitch: 1 }); tock(0.11, { pitch: 0.92 }); break;
    case 'check': tock(0, { pitch: 1.05, gain: 1.1 }); bell(0.02, 1175, 0.35, 0.16); break;
    case 'promote': tock(0, { pitch: 1 }); bell(0.05, 988, 0.3, 0.15); bell(0.14, 1319, 0.45, 0.15); break;
    case 'premove': tock(0, { pitch: 1.35, gain: 0.55, bright: 1.2 }); break;
    case 'game-start': bell(0, 659, 0.5, 0.2); bell(0.13, 988, 0.7, 0.2); break;
    case 'game-end': bell(0, 988, 0.5, 0.2); bell(0.15, 784, 0.5, 0.2); bell(0.3, 523, 0.9, 0.22); break;
    case 'low-time': tock(0, { pitch: 1.6, gain: 0.6, bright: 1.6 }); tock(0.16, { pitch: 1.6, gain: 0.6, bright: 1.6 }); break;
    case 'illegal': buzz(0, 140, 0.18); break;
    case 'notify': bell(0, 784, 0.4, 0.18); bell(0.1, 988, 0.4, 0.18); bell(0.2, 1319, 0.7, 0.18); break;
    case 'good': bell(0, 880, 0.3, 0.16); bell(0.09, 1319, 0.5, 0.16); break;
    case 'bad': buzz(0, 220, 0.16); buzz(0.12, 165, 0.25); break;
  }
}

// ---------- pacchetto suoni personalizzato ----------
const PACK_KEY = 'molichess:soundpack';
let pack: Record<string, string> = {};
try {
  const raw = JSON.parse(localStorage.getItem(PACK_KEY) ?? '{}');
  if (raw && typeof raw === 'object') pack = Object.fromEntries(Object.entries(raw).filter((e): e is [string, string] => typeof e[1] === 'string'));
} catch {
  pack = {};
}
const audioCache = new Map<string, HTMLAudioElement>();

export function soundPack(): Record<string, string> {
  return pack;
}
export function setSoundPack(p: Record<string, string>) {
  pack = p;
  audioCache.clear();
  try {
    localStorage.setItem(PACK_KEY, JSON.stringify(p));
  } catch {
    throw new Error('File troppo grandi: usa suoni brevi (pochi KB ciascuno).');
  }
}

export function play(kind: SoundKind) {
  if (!settingsStore.value.sound) return;
  try {
    const custom = pack[kind];
    if (custom) {
      let a = audioCache.get(kind);
      if (!a) {
        a = new Audio(custom);
        audioCache.set(kind, a);
      }
      const inst = a.cloneNode() as HTMLAudioElement;
      inst.volume = settingsStore.value.volume;
      void inst.play();
      return;
    }
    synth(kind);
  } catch {
    /* audio non disponibile */
  }
}

/** Suono adatto a una mossa di chess.js. */
export function playMoveSound(m: { san: string; flags: string; captured?: string }, self = true) {
  if (m.san.includes('+') || m.san.includes('#')) play('check');
  else if (m.flags.includes('k') || m.flags.includes('q')) play('castle');
  else if (m.flags.includes('p')) play('promote');
  else if (m.captured) play('capture');
  else play(self ? 'move-self' : 'move-opponent');
}

/** Effetto della mossa brillante quando non c'è un video scelto: salita, esplosione e scintille. */
export function brilliantSfx() {
  if (!settingsStore.value.sound) return;
  try {
    const c = ac();
    const now = c.currentTime;
    // salita: rumore filtrato che sale di frequenza
    const n = c.createBufferSource();
    n.buffer = noise(c);
    n.loop = true;
    const bp = c.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 3;
    bp.frequency.setValueAtTime(300, now);
    bp.frequency.exponentialRampToValueAtTime(5000, now + 0.38);
    const ng = c.createGain();
    ng.gain.setValueAtTime(0.0001, now);
    ng.gain.exponentialRampToValueAtTime(0.35, now + 0.34);
    ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
    n.connect(bp).connect(ng).connect(out());
    n.start(now);
    n.stop(now + 0.45);
    // esplosione: colpo grave + rumore che decade
    const t = now + 0.4;
    const o = c.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(140, t);
    o.frequency.exponentialRampToValueAtTime(38, t + 0.5);
    const og = c.createGain();
    og.gain.setValueAtTime(0.9, t);
    og.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
    o.connect(og).connect(out());
    o.start(t);
    o.stop(t + 0.75);
    const b = c.createBufferSource();
    b.buffer = noise(c);
    const lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(2500, t);
    lp.frequency.exponentialRampToValueAtTime(200, t + 0.5);
    const bg = c.createGain();
    bg.gain.setValueAtTime(0.5, t);
    bg.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
    b.connect(lp).connect(bg).connect(out());
    b.start(t);
    b.stop(t + 0.5);
    // scintille: arpeggio luminoso
    [1047, 1319, 1568, 2093, 2637].forEach((f, i) => bell(0.48 + i * 0.07, f, 0.6, 0.12));
  } catch {
    /* audio non disponibile */
  }
}
