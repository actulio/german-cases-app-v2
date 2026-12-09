import type { Attempt } from '@/store/attempts';
import { byDay, byDrill, heatmap, tally, worstForms } from '@/utils/stats';

const NOW = new Date(2026, 11, 9, 12).getTime();
const DAY = 86_400_000;

const at = (over: Partial<Attempt>): Attempt => ({
  d: 'articles',
  k: 'articles:definite:dative:feminine',
  c: 'dative',
  g: 'feminine',
  v: 'der-word',
  ok: true,
  t: NOW,
  q: 'Dative · Feminine · der-word',
  a: 'der',
  ...over,
});

test('tally, per drill and heatmap', () => {
  const list = [at({}), at({ ok: false }), at({ d: 'pronouns', g: undefined })];
  expect(tally(list)).toEqual({ n: 3, ok: 2 });
  expect(byDrill(list).articles).toEqual({ n: 2, ok: 1 });
  expect(byDrill(list).phrases).toEqual({ n: 0, ok: 0 });
  expect(heatmap(list, 'articles').dative.feminine).toEqual({ n: 2, ok: 1 });
  expect(heatmap(list, 'pronouns').dative.feminine).toEqual({ n: 0, ok: 0 });
});

test('byDay keeps empty days and drops older ones', () => {
  const days = byDay(
    [at({}), at({ t: NOW - 2 * DAY, ok: false }), at({ t: NOW - 30 * DAY })],
    7,
    NOW,
  );
  expect(days).toHaveLength(7);
  expect(days[6]).toEqual({ day: '2026-12-09', n: 1, ok: 1 });
  expect(days[4]).toEqual({ day: '2026-12-07', n: 1, ok: 0 });
  expect(days[5].n).toBe(0);
});

test('worstForms needs enough answers and sorts by accuracy', () => {
  const bad = { k: 'x', q: 'X', a: 'dem' };
  const meh = { k: 'y', q: 'Y', a: 'den' };
  const list = [
    ...[false, false, true].map((ok) => at({ ...bad, ok })),
    ...[false, true, true].map((ok) => at({ ...meh, ok })),
    at({ k: 'rare', ok: false }),
    ...[true, true, true].map((ok) => at({ k: 'perfect', ok })),
  ];
  expect(worstForms(list).map((w) => w.key)).toEqual(['x', 'y']);
  expect(worstForms(list)[0]).toMatchObject({ prompt: 'X', answer: 'dem', n: 3, ok: 1 });
});
