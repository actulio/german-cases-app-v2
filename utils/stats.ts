import {
  CASES,
  CaseOption,
  DRILL_IDS,
  DrillId,
  GENDERS,
  GenderOption,
} from '@/constants/drills/types';
import type { Attempt } from '@/store/attempts';

export type Tally = { n: number; ok: number };

const add = (t: Tally, a: Attempt) => {
  t.n += 1;
  if (a.ok) t.ok += 1;
};

/** Accuracy as 0–1, or null when there are no answers. */
export const accuracy = (t: Tally) => (t.n === 0 ? null : t.ok / t.n);

export const tally = (attempts: Attempt[]): Tally => {
  const t = { n: 0, ok: 0 };
  attempts.forEach((a) => add(t, a));
  return t;
};

export const byDrill = (attempts: Attempt[]) => {
  const out = Object.fromEntries(DRILL_IDS.map((d) => [d, { n: 0, ok: 0 }])) as Record<
    DrillId,
    Tally
  >;
  attempts.forEach((a) => add(out[a.d], a));
  return out;
};

/** Case × gender for one drill. Attempts without a gender (personal pronouns) are left out. */
export const heatmap = (attempts: Attempt[], drill: DrillId) => {
  const out = Object.fromEntries(
    CASES.map((c) => [c, Object.fromEntries(GENDERS.map((g) => [g, { n: 0, ok: 0 }]))]),
  ) as Record<CaseOption, Record<GenderOption, Tally>>;
  attempts.forEach((a) => {
    if (a.d === drill && a.g) add(out[a.c][a.g], a);
  });
  return out;
};

/** Local calendar day, e.g. "2026-12-09". */
export const dayKey = (t: number) => {
  const d = new Date(t);
  const pad = (x: number) => String(x).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

/** The last `days` days, oldest first, including days with no answers. */
export const byDay = (attempts: Attempt[], days: number, now: number) => {
  const keys: string[] = [];
  const start = new Date(now);
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() - i);
    keys.push(dayKey(d.getTime()));
  }
  const map = new Map(keys.map((k) => [k, { n: 0, ok: 0 }]));
  attempts.forEach((a) => {
    const t = map.get(dayKey(a.t));
    if (t) add(t, a);
  });
  return keys.map((day) => ({ day, ...map.get(day)! }));
};

export type WorstForm = Tally & { key: string; drill: DrillId; prompt: string; answer: string };

/** Forms answered at least `min` times, lowest accuracy first (more misses breaks ties). */
export const worstForms = (attempts: Attempt[], count = 5, min = 3): WorstForm[] => {
  const map = new Map<string, WorstForm>();
  attempts.forEach((a) => {
    const w = map.get(a.k) ?? { key: a.k, drill: a.d, prompt: a.q, answer: a.a, n: 0, ok: 0 };
    add(w, a);
    if (!a.ok) Object.assign(w, { prompt: a.q, answer: a.a }); // show the last one missed
    map.set(a.k, w);
  });
  return [...map.values()]
    .filter((w) => w.n >= min && w.ok < w.n)
    .sort((x, y) => x.ok / x.n - y.ok / y.n || y.n - y.ok - (x.n - x.ok))
    .slice(0, count);
};
