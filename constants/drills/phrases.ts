import { adjectiveExplanation, ADJ_ENDINGS, AdjectiveVariant, ENDINGS } from './adjectives';
import {
  ARTICLE_TABLES,
  articleExplanation,
  ArticleType,
  DEFINITE_FORMS,
  INDEFINITE_FORMS,
} from './articles';
import { buildOptions, capitalize, pick, randomCase, shuffle } from './shared';
import { CaseOption, GenderOption, Gap, Question, Rng } from './types';

type SingularGender = Exclude<GenderOption, 'plural'>;
/** `gen` = genitive singular. Weak (n-declension) nouns like Student/Junge are left out on purpose. */
export type Noun = { word: string; gender: SingularGender; plural: string; gen: string };

export const NOUNS: Noun[] = [
  { word: 'Mann', gender: 'masculine', plural: 'Männer', gen: 'Mannes' },
  { word: 'Tisch', gender: 'masculine', plural: 'Tische', gen: 'Tisches' },
  { word: 'Hund', gender: 'masculine', plural: 'Hunde', gen: 'Hundes' },
  { word: 'Freund', gender: 'masculine', plural: 'Freunde', gen: 'Freundes' },
  { word: 'Lehrer', gender: 'masculine', plural: 'Lehrer', gen: 'Lehrers' },
  { word: 'Computer', gender: 'masculine', plural: 'Computer', gen: 'Computers' },
  { word: 'Garten', gender: 'masculine', plural: 'Gärten', gen: 'Gartens' },
  { word: 'Stuhl', gender: 'masculine', plural: 'Stühle', gen: 'Stuhls' },
  { word: 'Wagen', gender: 'masculine', plural: 'Wagen', gen: 'Wagens' },
  { word: 'Apfel', gender: 'masculine', plural: 'Äpfel', gen: 'Apfels' },
  { word: 'Frau', gender: 'feminine', plural: 'Frauen', gen: 'Frau' },
  { word: 'Lampe', gender: 'feminine', plural: 'Lampen', gen: 'Lampe' },
  { word: 'Tasche', gender: 'feminine', plural: 'Taschen', gen: 'Tasche' },
  { word: 'Katze', gender: 'feminine', plural: 'Katzen', gen: 'Katze' },
  { word: 'Stadt', gender: 'feminine', plural: 'Städte', gen: 'Stadt' },
  { word: 'Tür', gender: 'feminine', plural: 'Türen', gen: 'Tür' },
  { word: 'Blume', gender: 'feminine', plural: 'Blumen', gen: 'Blume' },
  { word: 'Uhr', gender: 'feminine', plural: 'Uhren', gen: 'Uhr' },
  { word: 'Straße', gender: 'feminine', plural: 'Straßen', gen: 'Straße' },
  { word: 'Wohnung', gender: 'feminine', plural: 'Wohnungen', gen: 'Wohnung' },
  { word: 'Kind', gender: 'neuter', plural: 'Kinder', gen: 'Kindes' },
  { word: 'Buch', gender: 'neuter', plural: 'Bücher', gen: 'Buches' },
  { word: 'Haus', gender: 'neuter', plural: 'Häuser', gen: 'Hauses' },
  { word: 'Auto', gender: 'neuter', plural: 'Autos', gen: 'Autos' },
  { word: 'Fenster', gender: 'neuter', plural: 'Fenster', gen: 'Fensters' },
  { word: 'Zimmer', gender: 'neuter', plural: 'Zimmer', gen: 'Zimmers' },
  { word: 'Bett', gender: 'neuter', plural: 'Betten', gen: 'Bettes' },
  { word: 'Fahrrad', gender: 'neuter', plural: 'Fahrräder', gen: 'Fahrrads' },
  { word: 'Bild', gender: 'neuter', plural: 'Bilder', gen: 'Bildes' },
  { word: 'Hemd', gender: 'neuter', plural: 'Hemden', gen: 'Hemdes' },
];

/** Uncountable nouns: the only singular nouns that can go without an article. */
export const MASS_NOUNS: Omit<Noun, 'plural'>[] = [
  { word: 'Kaffee', gender: 'masculine', gen: 'Kaffees' },
  { word: 'Wein', gender: 'masculine', gen: 'Weins' },
  { word: 'Saft', gender: 'masculine', gen: 'Safts' },
  { word: 'Milch', gender: 'feminine', gen: 'Milch' },
  { word: 'Suppe', gender: 'feminine', gen: 'Suppe' },
  { word: 'Wasser', gender: 'neuter', gen: 'Wassers' },
  { word: 'Bier', gender: 'neuter', gen: 'Biers' },
];

/** Regular adjectives only (no stem change like hoch → hoh-, teuer → teur-). */
export const ADJECTIVES = ['alt', 'neu', 'gut', 'groß', 'klein', 'schön', 'billig'];
export const MASS_ADJECTIVES = ['gut', 'frisch', 'kalt', 'warm', 'billig'];

/** Text before and after the noun phrase for each case. */
const FRAMES: Record<CaseOption, (plural: boolean) => [string, string]> = {
  nominative: (plural) => [plural ? 'Hier sind ' : 'Hier ist ', ''],
  accusative: () => ['Ich sehe ', ''],
  dative: () => ['mit ', ''],
  genitive: () => ['wegen ', ''],
};

/** Dative plural adds -n unless the plural already ends in -n or -s (Kindern, Frauen, Autos). */
export const dativePlural = (plural: string) => (/[ns]$/.test(plural) ? plural : `${plural}n`);

const nounForm = (
  noun: { word: string; gen: string; plural?: string },
  c: CaseOption,
  plural: boolean,
) => {
  if (plural) return c === 'dative' ? dativePlural(noun.plural!) : noun.plural!;
  return c === 'genitive' ? noun.gen : noun.word;
};

type PhraseVariant = ArticleType | 'none';
const ADJ_VARIANT: Record<PhraseVariant, AdjectiveVariant> = {
  definite: 'weak',
  indefinite: 'mixed',
  none: 'strong',
};
const LABEL: Record<PhraseVariant, string> = {
  definite: 'with der',
  indefinite: 'with ein',
  none: 'no article',
};

/**
 * A noun phrase with gaps: article (unless there is none), then the adjective ending.
 * Ending options keep their leading "-" like in the adjective drill; drop it when filling the template.
 */
export const generatePhraseQuestion = (rng: Rng): Question => {
  const variant = pick<PhraseVariant>(['definite', 'indefinite', 'none'], rng);
  const c = randomCase(rng);

  let noun: { word: string; gen: string; plural?: string };
  let gender: GenderOption;
  let isPlural: boolean;
  let adjective: string;

  const useMass = variant === 'none' && rng() < 0.5;
  if (useMass) {
    const mass = pick(MASS_NOUNS, rng);
    noun = mass;
    gender = mass.gender;
    isPlural = false;
    adjective = pick(MASS_ADJECTIVES, rng);
  } else {
    const n = pick(NOUNS, rng);
    noun = n;
    // Countable singular nouns need an article, so "no article" always uses the plural.
    isPlural = variant === 'none' || rng() < 0.3;
    gender = isPlural ? 'plural' : n.gender;
    adjective = pick(ADJECTIVES, rng);
  }

  const [before, after] = FRAMES[c](isPlural);
  const nounText = nounForm(noun, c, isPlural);
  const ending = ADJ_ENDINGS[ADJ_VARIANT[variant]][c][gender];
  const endingGap: Gap = { options: shuffle([...ENDINGS], rng), answer: ending };

  let template: string[];
  let gaps: Gap[];
  let explanation = adjectiveExplanation(ADJ_VARIANT[variant], c, gender);

  if (variant === 'none') {
    template = [`${before}${adjective}`, ` ${nounText}${after}`];
    gaps = [endingGap];
  } else {
    const article = ARTICLE_TABLES[variant][c][gender];
    const pool = variant === 'definite' ? DEFINITE_FORMS : INDEFINITE_FORMS;
    template = [before, ` ${adjective}`, ` ${nounText}${after}`];
    gaps = [{ options: buildOptions(article, pool, rng), answer: article }, endingGap];
    explanation = `${articleExplanation(variant, c, gender)}\n${explanation}`;
  }

  const label = LABEL[variant];
  return {
    drill: 'phrases',
    title: capitalize(c),
    subtitle: `${isPlural ? noun.plural : noun.word} · ${capitalize(gender)}`,
    label,
    template,
    gaps,
    explanation,
    stat: { case: c, gender, variant: label, key: `phrases:${label}:${c}:${gender}` },
  };
};
