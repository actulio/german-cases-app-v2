import {
  ADJECTIVES,
  ADJ_ENDINGS,
  FRAMES,
  MASS_NOUNS,
  NOUNS,
  DRILL_IDS,
  generateQuestion,
  INDEFINITE,
  PERSONAL,
  POSSESSIVE_STEMS,
  possessiveForm,
} from '@/constants/drills';

/** Deterministic RNG so failures are reproducible. */
const seeded = (seed: number) => () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};

describe.each(DRILL_IDS)('%s questions', (drill) => {
  const rng = seeded(42);
  const questions = Array.from({ length: 300 }, () => generateQuestion(drill, rng));

  it('always include the answer, at most 6 options, no duplicates', () => {
    for (const q of questions) {
      for (const gap of q.gaps) {
        expect(gap.options).toContain(gap.answer);
        expect(gap.options.length).toBeLessThanOrEqual(6);
        expect(new Set(gap.options).size).toBe(gap.options.length);
      }
      expect(q.explanation.length).toBeGreaterThan(0);
    }
  });

  it('templates have one more segment than gaps', () => {
    for (const q of questions) {
      if (q.template) expect(q.template.length).toBe(q.gaps.length + 1);
    }
  });

  it('uses every sentence starter and only adjectives that fit the noun', () => {
    const rng = seeded(11);
    const starters = new Set<string>();
    for (let i = 0; i < 4000; i++) {
      const q = generateQuestion('phrases', rng);
      const text = q.template!.join(' ');
      const frame = Object.values(FRAMES)
        .flat()
        .map((f) => (typeof f.text === 'string' ? [f.text] : [f.text(false), f.text(true)]))
        .flat()
        .find((t) => q.template![0].startsWith(t));
      expect(frame).toBeDefined();
      starters.add(frame!.replace(/ (ist|sind) $/, ''));
      const noun = NOUNS.find(
        (n) => q.subtitle.startsWith(`${n.word} `) || q.subtitle.startsWith(`${n.plural} `),
      );
      if (noun) {
        const fits = ADJECTIVES[noun.kind].some(
          (a) => text.includes(` ${a}`) || text.includes(`${a} `) || q.template![0].endsWith(a),
        );
        expect(fits).toBe(true);
      }
    }
    expect(starters.size).toBe(18);
  });

  it('never puts kein in a phrase', () => {
    const rng = seeded(5);
    for (let i = 0; i < 2000; i++) {
      const q = generateQuestion('phrases', rng);
      expect(q.gaps[0].answer).not.toMatch(/^kein/);
    }
  });
});

describe('grammar spot-checks', () => {
  const euer = POSSESSIVE_STEMS.find((p) => p.base === 'euer')!;
  const ich = PERSONAL.find((p) => p.nom === 'ich')!;

  it.each([
    ['indefinite accusative neuter', INDEFINITE.accusative.neuter, 'ein'],
    ['mixed dative feminine', ADJ_ENDINGS.mixed.dative.feminine, '-en'],
    ['mixed nominative masculine', ADJ_ENDINGS.mixed.nominative.masculine, '-er'],
    ['strong dative masculine', ADJ_ENDINGS.strong.dative.masculine, '-em'],
    ['strong genitive masculine', ADJ_ENDINGS.strong.genitive.masculine, '-en'],
    ['weak nominative neuter', ADJ_ENDINGS.weak.nominative.neuter, '-e'],
    ['euer accusative masculine', possessiveForm(euer, 'accusative', 'masculine'), 'euren'],
    ['euer nominative neuter', possessiveForm(euer, 'nominative', 'neuter'), 'euer'],
    ['ich dative', ich.dat, 'mir'],
  ])('%s', (_name, actual, expected) => {
    expect(actual).toBe(expected);
  });

  it('builds grammatical phrases (dative plural noun takes -n)', () => {
    const rng = seeded(7);
    const phrases = Array.from({ length: 500 }, () => generateQuestion('phrases', rng));
    const datPluralWithDer = phrases.find(
      (q) => q.stat.case === 'dative' && q.stat.gender === 'plural' && q.label === 'with der',
    );
    expect(datPluralWithDer).toBeDefined();
    const last = datPluralWithDer!.template!.at(-1)!;
    expect(last).toMatch(/(n|s)$/);
    // No countable singular noun without an article.
    for (const q of phrases.filter((p) => p.label === 'no article' && p.stat.gender !== 'plural')) {
      expect(MASS_NOUNS.map((m) => m.word)).toContain(q.subtitle.split(' ')[0]);
    }
  });
});
