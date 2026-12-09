import { DRILL_IDS, DrillId } from '@/constants/drills/types';

export type DrillProgress = { current: number; max: number };
export type Progress = Record<DrillId, DrillProgress>;

/** Keys written by the app before progress moved to Zustand persist. */
export const LEGACY_KEYS = [
  'definite.current',
  'definite.max',
  'indefinite.current',
  'indefinite.max',
] as const;

export const emptyProgress = (): Progress =>
  Object.fromEntries(DRILL_IDS.map((id) => [id, { current: 0, max: 0 }])) as Progress;

const toCount = (raw: string | null) => {
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
};

/**
 * Builds the new progress from the old per-article keys.
 * Definite + indefinite were merged into "articles": the best streak is the higher of the two,
 * the current streak starts over. Returns null when no legacy key exists (fresh install).
 */
export const legacyToProgress = (get: (key: string) => string | null): Progress | null => {
  const values = LEGACY_KEYS.map((k) => get(k));
  if (values.every((v) => v === null)) return null;

  const progress = emptyProgress();
  progress.articles.max = Math.max(toCount(get('definite.max')), toCount(get('indefinite.max')));
  return progress;
};
