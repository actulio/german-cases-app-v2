import { CASES, GENDERS, Rng } from './types';

export const MAX_OPTIONS = 6;

export const pick = <T>(items: readonly T[], rng: Rng): T =>
  items[Math.floor(rng() * items.length)];

export const shuffle = <T>(items: readonly T[], rng: Rng): T[] => {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};

/**
 * The answer plus up to `size - 1` distinct distractors, shuffled.
 * `preferred` distractors (plausible mix-ups) are used before the rest of the `pool`.
 */
export const buildOptions = (
  answer: string,
  pool: readonly string[],
  rng: Rng,
  preferred: readonly string[] = [],
  size = MAX_OPTIONS,
): string[] => {
  const distractors = [...new Set([...shuffle(preferred, rng), ...shuffle(pool, rng)])].filter(
    (o) => o !== answer,
  );
  return shuffle([answer, ...distractors.slice(0, size - 1)], rng);
};

export const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export const randomCase = (rng: Rng) => pick(CASES, rng);
export const randomGender = (rng: Rng) => pick(GENDERS, rng);
