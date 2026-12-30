import { reviewGame, type ReviewData } from '../engine/review';
import { getReviewEngines } from '../engine/stockfish';
import { gamesStore, updateGame } from './storage';

/** Revisione condivisa: parte a fine partita e la pagina Revisione riusa lo stesso lavoro. */
interface Job {
  promise: Promise<ReviewData | null>;
  progress: { done: number; total: number };
  listeners: Set<() => void>;
  cancelled: boolean;
}

const jobs = new Map<string, Job>();

export function getReviewJob(id: string): Job | undefined {
  return jobs.get(id);
}

export function startReview(id: string, startFen: string, moves: string[], depth: number): Job {
  const existing = jobs.get(id);
  if (existing && !existing.cancelled) return existing;
  const job: Job = { promise: Promise.resolve(null), progress: { done: 0, total: 100 }, listeners: new Set(), cancelled: false };
  const known = gamesStore.value.find((g) => g.id === id);
  job.promise = reviewGame(
    getReviewEngines(),
    startFen,
    moves,
    depth,
    (done, total) => {
      job.progress = { done, total };
      job.listeners.forEach((l) => l());
    },
    () => job.cancelled,
    'review-' + id,
    { w: known?.whiteElo, b: known?.blackElo },
  )
    .then((r) => {
      if (gamesStore.value.some((g) => g.id === id)) {
        const g = gamesStore.value.find((x) => x.id === id)!;
        updateGame(id, { review: r, opening: r.opening ?? g.opening });
      }
      return r;
    })
    .catch(() => null)
    .finally(() => {
      if (jobs.get(id) === job) jobs.delete(id);
      job.listeners.forEach((l) => l());
    });
  jobs.set(id, job);
  return job;
}

export function cancelReview(id: string) {
  const j = jobs.get(id);
  if (!j) return;
  j.cancelled = true;
  jobs.delete(id);
  getReviewEngines().forEach((e) => e.stop('review-' + id));
}
