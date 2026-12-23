import { BOT_AVATARS } from '../components/art/avatars';
import { Chess } from 'chess.js';
import type { Engine } from './stockfish';
import { lineToWhiteCp } from '../lib/chess';
import { bookContinuations } from '../lib/openings';

export interface Bot {
  id: string;
  name: string;
  elo: number;
  title: string;
  bio: string;
  color: string;
  style: 'casuale' | 'aggressivo' | 'solido' | 'posizionale' | 'tattico' | 'universale';
  bookDepth: number; // quante mosse di teoria conosce (in semimosse)
}

export const BOTS: Bot[] = [
  { id: 'ciuffo', name: 'Ciuffo', elo: 100, title: 'Primi passi', bio: 'Un pulcino che ha appena scoperto la scacchiera. Muove i pezzi a caso.', color: '#f2c94c', style: 'casuale', bookDepth: 0 },
  { id: 'pina', name: 'Nonna Pina', elo: 250, title: 'Principiante', bio: 'Gioca al circolo il giovedì. Lascia i pezzi in presa, ma sorride sempre.', color: '#d9a1c4', style: 'casuale', bookDepth: 2 },
  { id: 'gigi', name: 'Gigi Pizza', elo: 400, title: 'Principiante', bio: 'Fa uscire la Donna alla seconda mossa, come una pizza dal forno.', color: '#e0703f', style: 'aggressivo', bookDepth: 4 },
  { id: 'tobia', name: 'Tobia', elo: 550, title: 'Principiante', bio: 'Studente di prima media. Sviluppa bene i pezzi ma non arrocca mai.', color: '#5fa8d3', style: 'universale', bookDepth: 4 },
  { id: 'rocco', name: 'Rocco il Muratore', elo: 700, title: 'Club', bio: 'Costruisce muri di pedoni e poi non sa più come uscire.', color: '#e0a83f', style: 'solido', bookDepth: 6 },
  { id: 'clelia', name: 'Suor Clelia', elo: 850, title: 'Club', bio: "Gioca sempre l'Italiana, con pazienza e senza rischi.", color: '#8e9fb5', style: 'solido', bookDepth: 8 },
  { id: 'volpe', name: 'Volpe', elo: 1000, title: 'Club', bio: 'Ruba ogni pezzo lasciato indifeso.', color: '#e5783a', style: 'tattico', bookDepth: 8 },
  { id: 'uncino', name: 'Capitan Uncino', elo: 1150, title: 'Club', bio: "Arrembaggio al re a ogni costo: a volte affonda la sua nave.", color: '#c0453a', style: 'aggressivo', bookDepth: 10 },
  { id: 'margherita', name: 'Margherita', elo: 1300, title: 'Torneo', bio: 'Insegnante di matematica. Piani chiari e finali precisi.', color: '#7cbf6a', style: 'posizionale', bookDepth: 10 },
  { id: 'notaio', name: 'Il Notaio', elo: 1450, title: 'Torneo', bio: 'Difesa da burocrate: aspetta che sbagli tu.', color: '#7d6b5d', style: 'solido', bookDepth: 12 },
  { id: 'aurora', name: 'Aurora', elo: 1600, title: 'Candidata maestra', bio: 'Repertorio ampio, calcolo pulito, pochi errori.', color: '#f08fb0', style: 'universale', bookDepth: 14 },
  { id: 'dante', name: 'Dante', elo: 1800, title: 'Candidato maestro', bio: "Romantico: sacrifica pezzi per l'iniziativa.", color: '#b8323a', style: 'aggressivo', bookDepth: 16 },
  { id: 'ombra', name: 'Lady Ombra', elo: 2000, title: 'Maestra', bio: 'Strategia profonda, ti soffoca sulle case deboli.', color: '#5a4a8a', style: 'posizionale', bookDepth: 18 },
  { id: 'kappa', name: 'Professor Kappa', elo: 2200, title: 'Maestro FIDE', bio: 'Calcolatore implacabile, con occhiali e lavagna.', color: '#3f8f8a', style: 'tattico', bookDepth: 20 },
  { id: 'iris', name: 'Iris', elo: 2400, title: 'Maestra Internazionale', bio: 'Preparata in tutte le aperture.', color: '#4f6fd8', style: 'universale', bookDepth: 24 },
  { id: 'doge', name: 'Il Doge', elo: 2700, title: 'Grande Maestro', bio: 'Livello Grande Maestro: regna sulla scacchiera.', color: '#c9a640', style: 'universale', bookDepth: 30 },
  { id: 'nucleo', name: 'Nucleo', elo: 3200, title: 'Motore al massimo', bio: "Il motore senza limiti, un'IA luminosa. Imbattibile.", color: '#2fc6e8', style: 'universale', bookDepth: 0 },
];

export function botAvatar(b: Bot): string {
  return BOT_AVATARS[b.id] ?? BOT_AVATARS.custom;
}

export function customBot(elo: number): Bot {
  return { id: 'custom', name: `Personalizzato`, elo, title: 'Personalizzato', bio: 'Forza scelta da te.', color: '#5b8def', style: 'universale', bookDepth: Math.min(24, Math.round(elo / 100)) };
}

const rnd = (a: number, b: number) => a + Math.random() * (b - a);

export interface BotGame {
  /** posizione di partenza e mosse (UCI): così il motore vede le ripetizioni e non regala la patta quando vince */
  startFen: string;
  ucis: string[];
  /** tempo che può usare per questa mossa, in ms (partite con l'orologio) */
  budget?: number;
}

/** Tempo per una mossa in base all'orologio: anche il bot più lento deve arrivare in fondo alla partita. */
export function moveBudget(clockMs: number, incMs: number): number {
  return Math.max(40, Math.round(clockMs / 30 + incMs * 0.6));
}

/** Sceglie la mossa del bot. Restituisce UCI. */
export async function botMove(engine: Engine, fen: string, bot: Bot, history: string[], game?: BotGame): Promise<string> {
  const think = (opts: { depth?: number; multipv?: number; movetime: number }) =>
    engine.analyze(game?.startFen ?? fen, { ...opts, movetime: Math.min(opts.movetime, game?.budget ?? Infinity) }, game?.ucis);
  const chess = new Chess(fen);
  const legal = chess.moves({ verbose: true });
  if (legal.length === 1) return legal[0].lan;

  // teoria d'apertura
  // history = SAN dalla posizione iniziale standard (vuota se la partita parte da un FEN diverso)
  if (history.length < bot.bookDepth && (history.length > 0 || fen.startsWith('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR'))) {
    const cont = bookContinuations(history);
    if (cont.length && Math.random() < 0.9) {
      const total = cont.reduce((a, c) => a + c.count, 0);
      let r = Math.random() * total;
      for (const c of cont) {
        r -= c.count;
        if (r <= 0) {
          const m = chess.moves({ verbose: true }).find((x) => x.san === c.san);
          if (m) return m.lan;
        }
      }
    }
  }

  const elo = bot.elo;
  // Il limitatore di Stockfish (UCI_Elo) con poco tempo gioca molto sotto il valore dichiarato:
  // misurato: il bot 2000 qui sotto batte 4-0 lo Stockfish "2200". Quindi fino a 2700 usiamo il
  // modello "umano" (profondità crescente, errori sempre più rari) e Stockfish pieno solo per il massimo.
  if (elo >= 3000) {
    if (elo >= 3100) {
      engine.setOption('UCI_LimitStrength', false);
      engine.setOption('Skill Level', 20);
      const r = await think({ movetime: 1500 });
      return r.bestmove;
    }
    engine.setOption('Skill Level', 20);
    engine.setOption('UCI_LimitStrength', true);
    engine.setOption('UCI_Elo', Math.max(1320, Math.min(3190, elo)));
    const r = await think({ movetime: 900 });
    return r.bestmove;
  }

  // Bot deboli: MultiPV a bassa profondità + scelta "umana" pesata sull'errore
  engine.setOption('UCI_LimitStrength', false);
  engine.setOption('Skill Level', 20);
  // Probabilità di una mossa "da principiante" (quasi a caso). Tarata perché un bot da 550
  // giochi come un vero 550: sbaglia spesso, ma non regala pezzi a ogni mossa.
  const randomChance = elo < 200 ? 0.3 : elo < 350 ? 0.16 : elo < 500 ? 0.09 : elo < 650 ? 0.05 : elo < 800 ? 0.025 : elo < 1000 ? 0.01 : 0;
  if (Math.random() < randomChance) {
    // mossa "a caso" ma con preferenza per catture e scacchi (come un principiante)
    const weighted = legal.map((m) => ({ m, w: 1 + (m.captured ? 2 : 0) + (m.san.includes('+') ? 1 : 0) }));
    const tot = weighted.reduce((a, x) => a + x.w, 0);
    let r = Math.random() * tot;
    for (const x of weighted) {
      r -= x.w;
      if (r <= 0) return x.m.lan;
    }
  }
  const depth = elo >= 2600 ? 18 : elo >= 2300 ? 16 : Math.min(14, Math.round(4 + (elo / 1400) * 8)); // vede almeno le prese semplici
  const multipv = Math.min(legal.length, elo < 600 ? 12 : elo >= 2300 ? 4 : 8);
  // tetto di tempo: i bot forti non devono pensare più di qualche secondo
  const r = await think({ depth, multipv, movetime: elo >= 1800 ? 2500 : 1500 });
  const stm = chess.turn();
  const scored = r.lines.map((l) => ({ uci: l.pv[0], v: lineToWhiteCp(l, stm) * (stm === 'w' ? 1 : -1) }));
  if (!scored.length) return r.bestmove;
  const bestV = scored[0].v;
  // temperatura: più è basso l'Elo, più accetta perdite grandi
  const T = elo < 200 ? 320 : elo < 350 ? 200 : elo < 500 ? 140 : elo < 650 ? 100 : elo < 800 ? 75 : elo < 950 ? 55 : elo < 1100 ? 40 : elo < 1250 ? 28 : elo < 1400 ? 20 : elo < 1550 ? 14 : elo < 1700 ? 10 : elo < 1900 ? 6.5 : elo < 2100 ? 4 : elo < 2300 ? 2.5 : elo < 2500 ? 1.5 : 0.6;
  // vede sempre il matto in 1 sopra i 500
  const mateNow = scored.find((s) => s.v >= 9990);
  if (mateNow && elo >= 300) return mateNow.uci;
  const weights = scored.map((s) => Math.exp(-Math.min(3000, bestV - s.v) / T));
  const tot = weights.reduce((a, b) => a + b, 0);
  let x = Math.random() * tot;
  for (let i = 0; i < scored.length; i++) {
    x -= weights[i];
    if (x <= 0) return scored[i].uci;
  }
  return scored[0].uci;
}

/** Tempo di "riflessione" visivo per sembrare più umano. */
export function thinkDelay(bot: Bot, ply: number): number {
  if (ply < 4) return rnd(250, 600);
  if (bot.elo >= 3100) return 100;
  return rnd(300, 1100);
}

/** Linguaggio del bot: frasi brevi in momenti chiave. */
export function botChat(bot: Bot, event: 'start' | 'win' | 'lose' | 'draw' | 'blunder' | 'check'): string {
  const lines: Record<string, string[]> = {
    start: ['Ciao! Pronto a giocare?', 'Buona partita!', 'Vediamo cosa sai fare.', 'Che vinca il migliore!'],
    win: ['Bella partita! Riprova, ce la puoi fare.', 'Questa volta è andata a me.', 'Ottima lotta, rivedi la partita per imparare.'],
    lose: ['Complimenti, hai giocato davvero bene!', 'Mi hai battuto! Meritato.', 'Wow, che partita. Bravo!'],
    draw: ['Patta! Partita equilibrata.', 'Nessuno vince oggi.'],
    blunder: ['Ops… forse ho sbagliato.', 'Mmh, questa non era buona.', 'Ahia!'],
    check: ['Scacco!', 'Attento al re!'],
  };
  const arr = lines[event];
  void bot;
  return arr[Math.floor(Math.random() * arr.length)];
}
