import { buildOptions, capitalize, pick, randomCase, randomGender, shuffle } from './shared';
import { CaseOption, GenderOption, Question, Rng } from './types';

export type ArticleType = 'definite' | 'indefinite';
type Table = Record<CaseOption, Record<GenderOption, string>>;

export const DEFINITE: Table = {
  nominative: { masculine: 'der', feminine: 'die', neuter: 'das', plural: 'die' },
  accusative: { masculine: 'den', feminine: 'die', neuter: 'das', plural: 'die' },
  dative: { masculine: 'dem', feminine: 'der', neuter: 'dem', plural: 'den' },
  genitive: { masculine: 'des', feminine: 'der', neuter: 'des', plural: 'der' },
};

/** ein has no plural, so the plural column uses kein. */
export const INDEFINITE: Table = {
  nominative: { masculine: 'ein', feminine: 'eine', neuter: 'ein', plural: 'keine' },
  accusative: { masculine: 'einen', feminine: 'eine', neuter: 'ein', plural: 'keine' },
  dative: { masculine: 'einem', feminine: 'einer', neuter: 'einem', plural: 'keinen' },
  genitive: { masculine: 'eines', feminine: 'einer', neuter: 'eines', plural: 'keiner' },
};

export const ARTICLE_TABLES: Record<ArticleType, Table> = {
  definite: DEFINITE,
  indefinite: INDEFINITE,
};

export const DEFINITE_FORMS = ['der', 'die', 'das', 'den', 'dem', 'des'] as const;
export const INDEFINITE_FORMS = [
  'ein',
  'eine',
  'einen',
  'einem',
  'einer',
  'eines',
  'keine',
  'keinen',
  'keiner',
] as const;

export const ARTICLE_FORMS: Record<ArticleType, readonly string[]> = {
  definite: DEFINITE_FORMS,
  indefinite: INDEFINITE_FORMS,
};

export const ARTICLE_RULES: Record<ArticleType, Record<CaseOption, string>> = {
  definite: {
    nominative: 'The nominative is the dictionary form: der, die, das, plural die.',
    accusative:
      'In the accusative only the masculine changes (der → den). Feminine, neuter and plural stay the same.',
    dative:
      'Dative: dem for masculine and neuter, der for feminine, den for plural (and the plural noun adds -n: den Kindern).',
    genitive:
      'Genitive: des for masculine and neuter (the noun adds -(e)s: des Mannes), der for feminine and plural.',
  },
  indefinite: {
    nominative:
      'ein has no ending in the masculine and neuter nominative (ein Mann, ein Kind). Feminine adds -e: eine. ein has no plural, so the plural uses kein: keine.',
    accusative:
      'In the accusative only the masculine changes: einen. Neuter stays ein, feminine eine, plural keine.',
    dative:
      'Dative endings match dem / der / den: einem (masculine, neuter), einer (feminine), keinen (plural, the noun adds -n).',
    genitive:
      'Genitive endings match des / der: eines (masculine, neuter; the noun adds -(e)s), einer (feminine), keiner (plural).',
  },
};

export const articleExplanation = (type: ArticleType, c: CaseOption, g: GenderOption) =>
  `${capitalize(c)} ${g} → ${ARTICLE_TABLES[type][c][g]}. ${ARTICLE_RULES[type][c]}`;

export const VARIANT_LABEL: Record<ArticleType, string> = {
  definite: 'der-word',
  indefinite: 'ein-word',
};

export const generateArticleQuestion = (rng: Rng): Question => {
  const type = pick<ArticleType>(['definite', 'indefinite'], rng);
  const c = randomCase(rng);
  const g = randomGender(rng);
  const answer = ARTICLE_TABLES[type][c][g];
  const options =
    type === 'definite'
      ? shuffle(DEFINITE_FORMS, rng)
      : buildOptions(answer, INDEFINITE_FORMS, rng);
  const variant = VARIANT_LABEL[type];

  return {
    drill: 'articles',
    title: capitalize(c),
    subtitle: type === 'indefinite' && g === 'plural' ? 'Plural (kein)' : capitalize(g),
    label: variant,
    gaps: [{ options, answer }],
    explanation: articleExplanation(type, c, g),
    stat: { case: c, gender: g, variant, key: `articles:${variant}:${c}:${g}` },
  };
};
