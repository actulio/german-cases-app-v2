import { DEFINITE } from './articles';
import { capitalize, pick, randomCase, randomGender, shuffle } from './shared';
import { CaseOption, GenderOption, Question, Rng } from './types';

export const ENDINGS = ['-e', '-en', '-em', '-er', '-es'] as const;
export type Ending = (typeof ENDINGS)[number];

/** weak = after a der-word, mixed = after an ein-word (kein in the plural), strong = no article. */
export type AdjectiveVariant = 'weak' | 'mixed' | 'strong';
type Table = Record<CaseOption, Record<GenderOption, Ending>>;

export const ADJ_ENDINGS: Record<AdjectiveVariant, Table> = {
  weak: {
    nominative: { masculine: '-e', feminine: '-e', neuter: '-e', plural: '-en' },
    accusative: { masculine: '-en', feminine: '-e', neuter: '-e', plural: '-en' },
    dative: { masculine: '-en', feminine: '-en', neuter: '-en', plural: '-en' },
    genitive: { masculine: '-en', feminine: '-en', neuter: '-en', plural: '-en' },
  },
  mixed: {
    nominative: { masculine: '-er', feminine: '-e', neuter: '-es', plural: '-en' },
    accusative: { masculine: '-en', feminine: '-e', neuter: '-es', plural: '-en' },
    dative: { masculine: '-en', feminine: '-en', neuter: '-en', plural: '-en' },
    genitive: { masculine: '-en', feminine: '-en', neuter: '-en', plural: '-en' },
  },
  strong: {
    nominative: { masculine: '-er', feminine: '-e', neuter: '-es', plural: '-e' },
    accusative: { masculine: '-en', feminine: '-e', neuter: '-es', plural: '-e' },
    dative: { masculine: '-em', feminine: '-er', neuter: '-em', plural: '-en' },
    genitive: { masculine: '-en', feminine: '-er', neuter: '-en', plural: '-er' },
  },
};

export const ADJ_VARIANT_LABEL: Record<AdjectiveVariant, string> = {
  weak: 'after der',
  mixed: 'after ein',
  strong: 'no article',
};

const isMasculineOrNeuterGenitive = (c: CaseOption, g: GenderOption) =>
  c === 'genitive' && (g === 'masculine' || g === 'neuter');

const rule = (v: AdjectiveVariant, c: CaseOption, g: GenderOption): string => {
  const ending = ADJ_ENDINGS[v][c][g];

  if (v === 'weak') {
    return ending === '-e'
      ? 'After a der-word the article already shows case and gender, so the adjective only needs -e (all nominative singular, feminine and neuter accusative).'
      : 'After a der-word every other slot takes -en: masculine accusative, all dative, all genitive and all plural.';
  }

  if (v === 'mixed') {
    if (c === 'nominative' && g === 'masculine')
      return 'ein has no ending here, so the adjective must show the gender itself: -er (ein guter Mann).';
    if ((c === 'nominative' || c === 'accusative') && g === 'neuter')
      return 'ein has no ending here, so the adjective must show the neuter itself: -es (ein gutes Kind).';
    if (g === 'plural')
      return 'In the plural kein- has a full ending (keine, keinen, keiner), so the adjective takes -en, like after die.';
    return ending === '-e'
      ? 'eine already shows the gender, so the adjective takes -e, like after die.'
      : 'The ein-word already shows the case here, so the adjective takes -en, like after der.';
  }

  if (isMasculineOrNeuterGenitive(c, g))
    return 'With no article the adjective normally copies the article ending (des -> -es), but masculine and neuter genitive are the exception: -en, because the noun already shows the case with -(e)s (trotz guten Wetters).';
  return `With no article the adjective carries the article's ending itself: ${DEFINITE[c][g]} -> ${ending}.`;
};

export const adjectiveExplanation = (v: AdjectiveVariant, c: CaseOption, g: GenderOption) =>
  `${capitalize(c)} ${g}, ${ADJ_VARIANT_LABEL[v]}: ${ADJ_ENDINGS[v][c][g]}. ${rule(v, c, g)}`;

export const generateAdjectiveQuestion = (rng: Rng): Question => {
  const v = pick<AdjectiveVariant>(['weak', 'mixed', 'strong'], rng);
  const c = randomCase(rng);
  const g = randomGender(rng);
  const label = ADJ_VARIANT_LABEL[v];

  return {
    drill: 'adjectives',
    title: capitalize(c),
    subtitle: v === 'mixed' && g === 'plural' ? 'Plural (kein)' : capitalize(g),
    label,
    gaps: [{ options: shuffle(ENDINGS, rng), answer: ADJ_ENDINGS[v][c][g] }],
    explanation: adjectiveExplanation(v, c, g),
    stat: { case: c, gender: g, variant: label, key: `adjectives:${label}:${c}:${g}` },
  };
};
