import { useSyncExternalStore } from 'react';
import type { ReviewData } from '../engine/review';

// Persistenza locale semplice (localStorage del webview di Tauri) con piccolo store reattivo.

const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);
const isNum = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x);

function read(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem('molichess:' + key) ?? 'null');
  } catch {
    return null;
  }
}

/** Unisce i dati letti ai valori predefiniti, scartando i campi del tipo sbagliato (file rovinati o di altre versioni). */
function merge<T extends object>(fallback: T, raw: unknown): T {
  if (!isObj(raw)) return { ...fallback };
  const out: Record<string, unknown> = { ...fallback, ...raw };
  for (const [k, def] of Object.entries(fallback)) {
    const v = out[k];
    const ok = Array.isArray(def) ? Array.isArray(v) : isObj(def) ? isObj(v) : isNum(def) ? isNum(v) : typeof v === typeof def;
    if (!ok) out[k] = def;
  }
  return out as T;
}

function save(key: string, v: unknown): boolean {
  try {
    localStorage.setItem('molichess:' + key, JSON.stringify(v));
    return true;
  } catch (e) {
    console.warn('salvataggio non riuscito', e);
    return false;
  }
}

class Store<T> {
  private listeners = new Set<() => void>();
  constructor(private key: string, public value: T) {}
  get = () => this.value;
  set = (v: T | ((old: T) => T)) => {
    this.value = typeof v === 'function' ? (v as (o: T) => T)(this.value) : v;
    // spazio del WebView finito (circa 5 MB): si alleggeriscono le revisioni più vecchie e si riprova
    while (!save(this.key, this.value) && freeSpace()) { /* riprova */ }
    this.listeners.forEach((l) => l());
  };
  subscribe = (l: () => void) => {
    this.listeners.add(l);
    return () => this.listeners.delete(l);
  };
}

export function useStore<T>(s: Store<T>): T {
  return useSyncExternalStore(s.subscribe, s.get);
}

// ---------- Impostazioni ----------
export interface Settings {
  boardTheme: string;
  showCoords: boolean;
  showLegal: boolean;
  animation: number;          // ms
  sound: boolean;
  volume: number;             // 0..1
  autoQueen: boolean;
  italianNotation: boolean;
  reviewDepth: number;
  analysisLines: number;
  playerName: string;
  highlightLast: boolean;
  confirmResign: boolean;
  premoves: boolean;
  /** esplosione + scritta BRILLIANT quando giochi una mossa brillante */
  brilliantFx: boolean;
  /** il video incluso nell'app parte con l'effetto (se non ne hai scelto uno tuo) */
  brilliantVideo: boolean;
  avatar: string;             // id avatar della galleria oppure data URL caricato
  country: string;            // codice paese (es. IT) o ''
  relays: string;             // relay Nostr per la ricerca online, uno per riga
}
export const DEFAULT_SETTINGS: Settings = {
  boardTheme: 'blu',
  showCoords: true,
  showLegal: true,
  animation: 160,
  sound: true,
  volume: 0.6,
  autoQueen: false,
  italianNotation: true,
  reviewDepth: 14,
  analysisLines: 3,
  playerName: 'Tu',
  highlightLast: true,
  confirmResign: true,
  premoves: true,
  brilliantFx: true,
  brilliantVideo: true,
  avatar: 'default',
  country: 'IT',
  relays: ['relay.damus.io', 'nos.lol', 'relay.primal.net', 'nostr.mom', 'offchain.pub', 'relay.snort.social', 'purplerelay.com', 'nostr.bitcoiner.social', 'nostr-01.yakihonne.com', 'nostr.data.haus']
    .map((h) => 'wss://' + h).join('\n'),
};
export function cleanSettings(raw: unknown): Settings {
  return merge(DEFAULT_SETTINGS, raw);
}
export const settingsStore = new Store<Settings>('settings', cleanSettings(read('settings')));
export const useSettings = () => useStore(settingsStore);

// ---------- Archivio partite ----------
export interface SavedGame {
  id: string;
  date: number;
  white: string;
  black: string;
  whiteElo?: number;
  blackElo?: number;
  result: '1-0' | '0-1' | '1/2-1/2' | '*';
  termination: string;        // "scacco matto", "abbandono", "tempo"...
  pgn: string;
  startFen?: string;
  moves: string[];            // SAN
  mode: 'bot' | 'locale' | 'importata' | 'analisi' | 'online';
  playerColor?: 'w' | 'b';
  botId?: string;
  timeControl?: string;
  opening?: string;
  review?: ReviewData;
  oppAvatar?: string;           // avatar dell'avversario online (id o immagine piccola)
  assisted?: boolean;           // partita online giocata con i suggerimenti: non vale per il rating
}
const RESULTS = ['1-0', '0-1', '1/2-1/2', '*'];
const MODES = ['bot', 'locale', 'importata', 'analisi', 'online'];

function validReview(r: unknown, plies: number): r is ReviewData {
  if (!isObj(r) || !Array.isArray(r.moves) || !Array.isArray(r.evals)) return false;
  if (r.moves.length !== 0 && r.moves.length !== plies) return false;
  if (!r.moves.every((m) => isObj(m) && typeof m.cls === 'string' && typeof m.uci === 'string' && typeof m.fenBefore === 'string')) return false;
  const sides = (x: unknown, ok: (v: unknown) => boolean) => isObj(x) && ok(x.w) && ok(x.b);
  return sides(r.accuracy, isNum) && sides(r.estElo, isNum) && sides(r.counts, isObj) && sides(r.phases, isObj);
}

/** Tiene solo le partite leggibili: una voce rovinata non deve impedire all'app di aprirsi. */
export function cleanGames(raw: unknown): SavedGame[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: SavedGame[] = [];
  for (const g of raw) {
    if (!isObj(g) || typeof g.id !== 'string' || !g.id || seen.has(g.id)) continue;
    if (!Array.isArray(g.moves) || !g.moves.every((m) => typeof m === 'string')) continue;
    seen.add(g.id);
    const x = { ...g } as unknown as SavedGame;
    x.white = typeof g.white === 'string' && g.white ? g.white : 'Bianco';
    x.black = typeof g.black === 'string' && g.black ? g.black : 'Nero';
    x.date = isNum(g.date) ? g.date : Date.now();
    x.result = (RESULTS.includes(String(g.result)) ? g.result : '*') as SavedGame['result'];
    x.mode = (MODES.includes(String(g.mode)) ? g.mode : 'importata') as SavedGame['mode'];
    x.termination = typeof g.termination === 'string' ? g.termination : '';
    x.pgn = typeof g.pgn === 'string' ? g.pgn : '';
    if (g.playerColor !== 'w' && g.playerColor !== 'b') delete x.playerColor;
    for (const k of ['whiteElo', 'blackElo'] as const) if (!isNum(g[k])) delete x[k];
    for (const k of ['startFen', 'botId', 'timeControl', 'opening', 'oppAvatar'] as const) if (typeof g[k] !== 'string') delete x[k];
    if (g.review !== undefined && !validReview(g.review, x.moves.length)) delete x.review;
    out.push(x);
  }
  return out;
}
export const gamesStore = new Store<SavedGame[]>('games', cleanGames(read('games')));

/**
 * Libera spazio togliendo il dettaglio mossa per mossa alle 10 revisioni più vecchie. Restano la partita e i
 * riepiloghi (precisione, conteggi); riaprendola, la revisione si rifà. false = non c'è più niente da togliere.
 */
function freeSpace(): boolean {
  const old = gamesStore.value.filter((g) => g.review?.moves.length).slice(-10);
  if (!old.length) return false;
  const ids = new Set(old.map((g) => g.id));
  gamesStore.value = gamesStore.value.map((g) => (ids.has(g.id) ? { ...g, review: { ...g.review!, moves: [], evals: [] } } : g));
  save('games', gamesStore.value);
  return true;
}
export const useGames = () => useStore(gamesStore);
export function saveGame(g: SavedGame) {
  gamesStore.set((old) => [g, ...old.filter((x) => x.id !== g.id)].slice(0, 500));
}
export function updateGame(id: string, patch: Partial<SavedGame>) {
  gamesStore.set((old) => old.map((g) => (g.id === id ? { ...g, ...patch } : g)));
}
export function deleteGame(id: string) {
  gamesStore.set((old) => old.filter((g) => g.id !== id));
}

// ---------- Aggiornamenti delle impostazioni salvate ----------
// (qui sotto perché salvare può chiedere spazio all'archivio delle partite)
// chi aveva salvato l'elenco predefinito di prima riceve quello allargato (un elenco personalizzato resta)
const RELAYS_1_2_11 = 'wss://relay.damus.io\nwss://nos.lol\nwss://relay.primal.net\nwss://nostr.mom\nwss://offchain.pub';
if (settingsStore.value.relays === RELAYS_1_2_11) settingsStore.set((s) => ({ ...s, relays: DEFAULT_SETTINGS.relays }));

// ---------- Profilo / progressi ----------
export interface Profile {
  rating: number;             // rating stimato contro i bot (stile Elo)
  ratingHistory: { t: number; r: number }[];
  puzzleRating: number;
  puzzleHistory: { t: number; r: number }[];
  puzzlesSolved: number;
  puzzlesFailed: number;
  solvedIds: string[];
  rushBest: number;
  lessonsDone: string[];
  exercisesDone: string[];
  openingsPracticed: Record<string, number>;  // nome -> volte completate
  botsBeaten: string[];
  streakDays: string[];       // date YYYY-MM-DD di attività
  themeStats: Record<string, { ok: number; ko: number }>;
  onlineRating: number;
  onlineHistory: { t: number; r: number }[];
}
export const DEFAULT_PROFILE: Profile = {
  rating: 400,
  ratingHistory: [],
  puzzleRating: 600,
  puzzleHistory: [],
  puzzlesSolved: 0,
  puzzlesFailed: 0,
  solvedIds: [],
  rushBest: 0,
  lessonsDone: [],
  exercisesDone: [],
  openingsPracticed: {},
  botsBeaten: [],
  streakDays: [],
  themeStats: {},
  onlineRating: 800,
  onlineHistory: [],
};
export function cleanProfile(raw: unknown): Profile {
  const p = merge(DEFAULT_PROFILE, raw);
  for (const k of ['ratingHistory', 'puzzleHistory', 'onlineHistory'] as const) p[k] = p[k].filter((x) => isObj(x) && isNum(x.t) && isNum(x.r));
  for (const k of ['solvedIds', 'lessonsDone', 'exercisesDone', 'botsBeaten', 'streakDays'] as const) p[k] = p[k].filter((x) => typeof x === 'string');
  p.themeStats = Object.fromEntries(Object.entries(p.themeStats).filter(([, s]) => isObj(s) && isNum(s.ok) && isNum(s.ko)));
  p.openingsPracticed = Object.fromEntries(Object.entries(p.openingsPracticed).filter(([, n]) => isNum(n)));
  return p;
}
export const profileStore = new Store<Profile>('profile', cleanProfile(read('profile')));
export const useProfile = () => useStore(profileStore);

/** Giorno di calendario del PC (AAAA-MM-GG): quello UTC cambia all'una o alle due di notte. */
export function dayKey(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function markActivity() {
  const d = dayKey();
  profileStore.set((p) => (p.streakDays.includes(d) ? p : { ...p, streakDays: [...p.streakDays, d].slice(-400) }));
}

export function currentStreak(days: string[]): number {
  const set = new Set(days);
  let n = 0;
  const d = new Date();
  if (!set.has(dayKey(d))) d.setDate(d.getDate() - 1);
  while (set.has(dayKey(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

/** Aggiornamento Elo classico. score: 1 vittoria, 0.5 patta, 0 sconfitta. */
export function eloUpdate(r: number, opp: number, score: number, games: number): number {
  // K come nei siti di scacchi: più alto solo nelle prime partite, poi variazioni di 5-10 punti
  const k = games < 5 ? 40 : games < 20 ? 24 : 16;
  const exp = 1 / (1 + Math.pow(10, (opp - r) / 400));
  return Math.round(Math.max(100, r + k * (score - exp)));
}

export function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}
