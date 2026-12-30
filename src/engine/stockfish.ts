// Wrapper UCI per Stockfish 19 (WASM lite, single thread) in un Web Worker.

export interface EngineLine {
  multipv: number;
  depth: number;
  cp?: number;      // centipawn dal punto di vista del lato al tratto
  mate?: number;    // matto in N (positivo = il lato al tratto dà matto)
  pv: string[];     // mosse UCI
}

export interface AnalysisResult {
  bestmove: string;
  lines: EngineLine[];
  depth: number;
}

export interface AnalyzeOptions {
  depth?: number;
  movetime?: number;
  nodes?: number;
  multipv?: number;
  /** chi chiede l'analisi: stop(tag) annulla solo le sue, senza interrompere il lavoro degli altri */
  tag?: string;
  onInfo?: (lines: EngineLine[], depth: number) => void;
}

interface Job {
  fen: string;
  moves?: string[];
  opts: AnalyzeOptions;
  resolve: (r: AnalysisResult) => void;
  reject: (e: unknown) => void;
  cancelled?: boolean;
}

const ENGINE_URL = '/engine/stockfish-19-lite-single.js';

export class Engine {
  private worker!: Worker;
  private ready!: Promise<void>;
  private dead = false;
  private queue: Job[] = [];
  private current: Job | null = null;
  private lines = new Map<number, EngineLine>();
  private lastDepth = 0;
  private listeners: ((l: string) => void)[] = [];
  private options: Record<string, string> = {};
  private applied: Record<string, string> = {}; // già date al motore: da ridare se va riavviato
  private appliedMultiPv = 1;

  constructor() {
    this.boot();
  }

  private boot() {
    this.dead = false;
    this.appliedMultiPv = 1;
    this.options = { ...this.applied, ...this.options };
    const w = (this.worker = new Worker(ENGINE_URL));
    w.onmessage = (e) => this.onLine(String(e.data));
    this.ready = new Promise((res, rej) => {
      const wait = (l: string) => {
        if (l === 'uciok') {
          this.send('setoption name Hash value 32');
          this.send('isready');
        } else if (l === 'readyok') {
          this.listeners = this.listeners.filter((x) => x !== wait);
          res();
        }
      };
      this.listeners = [wait];
      // il motore si è chiuso: senza questo l'analisi in corso resterebbe appesa per sempre, e con lei la coda
      w.onerror = (e) => {
        e.preventDefault();
        if (this.worker !== w || this.dead) return;
        this.dead = true;
        w.terminate();
        rej(new Error('motore fermo'));
        const job = this.current;
        this.current = null;
        job?.reject(new Error('motore fermo'));
        void this.pump();
      };
    });
    this.ready.catch(() => {});
    this.send('uci');
  }

  private send(cmd: string) {
    this.worker.postMessage(cmd);
  }

  /** Imposta un'opzione UCI; applicata prima della prossima analisi. */
  setOption(name: string, value: string | number | boolean) {
    this.options[name] = String(value);
  }

  analyze(fen: string, opts: AnalyzeOptions = {}, moves?: string[]): Promise<AnalysisResult> {
    return new Promise((resolve, reject) => {
      this.queue.push({ fen, moves, opts, resolve, reject });
      this.pump();
    });
  }

  /** Annulla la coda e l'analisi in corso; con un tag, solo quelle chieste con quel tag. */
  stop(tag?: string) {
    const mine = (j: Job) => tag === undefined || j.opts.tag === tag;
    const out = this.queue.filter(mine);
    this.queue = this.queue.filter((j) => !mine(j));
    for (const j of out) j.reject(new CancelledError());
    if (this.current && mine(this.current)) {
      this.current.cancelled = true;
      this.send('stop');
    }
  }

  /** Ferma solo l'analisi corrente (es. analisi infinita) restituendo il risultato parziale. */
  stopCurrent() {
    if (this.current) this.send('stop');
  }

  get busy() {
    return !!this.current || this.queue.length > 0;
  }

  terminate() {
    this.stop();
    this.worker.terminate();
  }

  private async pump() {
    if (this.current || this.queue.length === 0) return;
    const job = this.queue.shift()!;
    this.current = job;
    if (this.dead) this.boot();
    try {
      await this.ready;
    } catch {
      return; // il motore non è partito: se ne occupa onerror
    }
    if (this.current !== job) return;
    // annullata mentre il motore si avviava: lo "stop" è arrivato prima del "go" e non la fermerebbe più
    if (job.cancelled) {
      this.current = null;
      job.reject(new CancelledError());
      return void this.pump();
    }
    const multipv = job.opts.multipv ?? 1;
    for (const [k, v] of Object.entries(this.options)) this.send(`setoption name ${k} value ${v}`);
    this.applied = { ...this.applied, ...this.options };
    this.options = {};
    if (multipv !== this.appliedMultiPv) {
      this.send(`setoption name MultiPV value ${multipv}`);
      this.appliedMultiPv = multipv;
    }
    this.lines.clear();
    this.lastDepth = 0;
    this.send(`position fen ${job.fen}${job.moves && job.moves.length ? ' moves ' + job.moves.join(' ') : ''}`);
    const o = job.opts;
    let go = 'go';
    if (o.depth) go += ` depth ${o.depth}`;
    if (o.movetime) go += ` movetime ${o.movetime}`;
    if (o.nodes) go += ` nodes ${o.nodes}`;
    if (!o.depth && !o.movetime && !o.nodes) go += ' infinite';
    this.send(go);
  }

  private onLine(line: string) {
    for (const l of this.listeners) l(line);
    const job = this.current;
    if (!job) return;
    if (line.startsWith('info ') && line.includes(' pv ')) {
      if (job.cancelled) return; // righe in ritardo della posizione di prima
      const parsed = parseInfo(line);
      if (!parsed) return;
      if (parsed.multipv === 1 && parsed.depth < this.lastDepth) return;
      this.lines.set(parsed.multipv, parsed);
      if (parsed.multipv === 1) this.lastDepth = parsed.depth;
      job.opts.onInfo?.(this.sortedLines(), this.lastDepth);
    } else if (line.startsWith('bestmove')) {
      const best = line.split(' ')[1];
      const result: AnalysisResult = { bestmove: best, lines: this.sortedLines(), depth: this.lastDepth };
      this.current = null;
      if (job.cancelled) job.reject(new CancelledError());
      else job.resolve(result);
      this.pump();
    }
  }

  private sortedLines(): EngineLine[] {
    return [...this.lines.values()].sort((a, b) => a.multipv - b.multipv);
  }
}

export class CancelledError extends Error {
  constructor() {
    super('analisi annullata');
  }
}

function parseInfo(line: string): EngineLine | null {
  const t = line.split(' ');
  const r: EngineLine = { multipv: 1, depth: 0, pv: [] };
  for (let i = 1; i < t.length; i++) {
    switch (t[i]) {
      case 'depth': r.depth = +t[++i]; break;
      case 'multipv': r.multipv = +t[++i]; break;
      case 'score':
        if (t[i + 1] === 'cp') r.cp = +t[i + 2];
        else if (t[i + 1] === 'mate') r.mate = +t[i + 2];
        i += 2;
        if (t[i + 1] === 'lowerbound' || t[i + 1] === 'upperbound') return null;
        break;
      case 'pv': r.pv = t.slice(i + 1); i = t.length; break;
    }
  }
  if (!r.pv.length) return null;
  return r;
}

// Due istanze condivise: una per i bot, una per analisi/revisione.
let botEngine: Engine | null = null;
let analysisEngine: Engine | null = null;
export const getBotEngine = () => (botEngine ??= new Engine());
export const getAnalysisEngine = () => (analysisEngine ??= new Engine());
/** Motore a parte per riconoscere le mosse brillanti in partita (si avvia solo al primo sacrificio). */
let fxEngine: Engine | null = null;
export const getFxEngine = () => (fxEngine ??= new Engine());

/** Motori della revisione: più d'uno se il processore ha margine, uno solo sui PC piccoli. */
let reviewEngines: Engine[] | null = null;
export const getReviewEngines = () =>
  (reviewEngines ??= Array.from({ length: Math.max(1, Math.min(4, Math.floor((navigator.hardwareConcurrency || 2) / 3))) }, () => new Engine()));
