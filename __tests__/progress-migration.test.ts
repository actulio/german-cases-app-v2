import { emptyProgress, legacyToProgress } from '@/store/progress-migration';

const from = (values: Record<string, string>) => (key: string) => values[key] ?? null;

describe('legacyToProgress', () => {
  it('returns null on a fresh install', () => {
    expect(legacyToProgress(from({}))).toBeNull();
  });

  it('keeps the higher best streak of definite/indefinite and restarts the current streak', () => {
    const progress = legacyToProgress(
      from({ 'definite.max': '7', 'indefinite.max': '12', 'definite.current': '3' }),
    );
    expect(progress).toEqual({ ...emptyProgress(), articles: { current: 0, max: 12 } });
  });

  it('treats garbage values as 0', () => {
    const progress = legacyToProgress(from({ 'definite.max': 'abc', 'indefinite.max': '-4' }));
    expect(progress?.articles).toEqual({ current: 0, max: 0 });
  });
});
