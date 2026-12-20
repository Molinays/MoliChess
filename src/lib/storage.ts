import { useSyncExternalStore } from 'react';
import type { ReviewData } from '../engine/review';

// Persistenza locale semplice (localStorage del webview di Tauri) con piccolo store reattivo.

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem('molichess:' + key);
    if (!raw) return fallback;
    return { ...fallback, ...JSON.parse(raw) };
  } catch {
    return fallback;
  }
}
function loadArr<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem('molichess:' + key);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}
function save(key: string, v: unknown) {
  try {
    localStorage.setItem('molichess:' + key, JSON.stringify(v));
  } catch (e) {
    console.warn('salvataggio non riuscito', e);
  }
}

class Store<T> {
  private listeners = new Set<() => void>();
  constructor(private key: string, public value: T) {}
  get = () => this.value;
  set = (v: T | ((old: T) => T)) => {
    this.value = typeof v === 'function' ? (v as (o: T) => T)(this.value) : v;
    save(this.key, this.value);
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
export const settingsStore = new Store<Settings>('settings', load('settings', DEFAULT_SETTINGS));
// chi aveva salvato l'elenco predefinito di prima riceve quello allargato (un elenco personalizzato resta)
const RELAYS_1_2_11 = 'wss://relay.damus.io\nwss://nos.lol\nwss://relay.primal.net\nwss://nostr.mom\nwss://offchain.pub';
if (settingsStore.value.relays === RELAYS_1_2_11) settingsStore.set((s) => ({ ...s, relays: DEFAULT_SETTINGS.relays }));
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
export const gamesStore = new Store<SavedGame[]>('games', loadArr<SavedGame>('games'));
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
export const profileStore = new Store<Profile>('profile', load('profile', DEFAULT_PROFILE));
export const useProfile = () => useStore(profileStore);

export function markActivity() {
  const d = new Date().toISOString().slice(0, 10);
  profileStore.set((p) => (p.streakDays.includes(d) ? p : { ...p, streakDays: [...p.streakDays, d].slice(-400) }));
}

export function currentStreak(days: string[]): number {
  const set = new Set(days);
  let n = 0;
  const d = new Date();
  if (!set.has(d.toISOString().slice(0, 10))) d.setDate(d.getDate() - 1);
  while (set.has(d.toISOString().slice(0, 10))) {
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
