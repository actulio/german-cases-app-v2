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

/** What a noun is. Decides which adjectives fit it and which sentence starters make sense with it. */
export type NounKind = 'person' | 'animal' | 'thing' | 'food' | 'place';

/** `gen` = genitive singular. Weak (n-declension) nouns like Student/Junge are left out on purpose. */
export type Noun = {
  word: string;
  gender: SingularGender;
  plural: string;
  gen: string;
  kind: NounKind;
};

const n = (
  word: string,
  gender: SingularGender,
  plural: string,
  gen: string,
  kind: NounKind,
): Noun => ({ word, gender, plural, gen, kind });

export const NOUNS: Noun[] = [
  // People
  n('Mann', 'masculine', 'Männer', 'Mannes', 'person'),
  n('Freund', 'masculine', 'Freunde', 'Freundes', 'person'),
  n('Lehrer', 'masculine', 'Lehrer', 'Lehrers', 'person'),
  n('Arzt', 'masculine', 'Ärzte', 'Arztes', 'person'),
  n('Vater', 'masculine', 'Väter', 'Vaters', 'person'),
  n('Bruder', 'masculine', 'Brüder', 'Bruders', 'person'),
  n('Frau', 'feminine', 'Frauen', 'Frau', 'person'),
  n('Mutter', 'feminine', 'Mütter', 'Mutter', 'person'),
  n('Schwester', 'feminine', 'Schwestern', 'Schwester', 'person'),
  n('Lehrerin', 'feminine', 'Lehrerinnen', 'Lehrerin', 'person'),
  n('Kind', 'neuter', 'Kinder', 'Kindes', 'person'),
  n('Mädchen', 'neuter', 'Mädchen', 'Mädchens', 'person'),
  // Animals
  n('Hund', 'masculine', 'Hunde', 'Hundes', 'animal'),
  n('Vogel', 'masculine', 'Vögel', 'Vogels', 'animal'),
  n('Fisch', 'masculine', 'Fische', 'Fisches', 'animal'),
  n('Katze', 'feminine', 'Katzen', 'Katze', 'animal'),
  n('Maus', 'feminine', 'Mäuse', 'Maus', 'animal'),
  n('Pferd', 'neuter', 'Pferde', 'Pferdes', 'animal'),
  // Things
  n('Tisch', 'masculine', 'Tische', 'Tisches', 'thing'),
  n('Stuhl', 'masculine', 'Stühle', 'Stuhls', 'thing'),
  n('Computer', 'masculine', 'Computer', 'Computers', 'thing'),
  n('Wagen', 'masculine', 'Wagen', 'Wagens', 'thing'),
  n('Schuh', 'masculine', 'Schuhe', 'Schuhs', 'thing'),
  n('Lampe', 'feminine', 'Lampen', 'Lampe', 'thing'),
  n('Tasche', 'feminine', 'Taschen', 'Tasche', 'thing'),
  n('Tür', 'feminine', 'Türen', 'Tür', 'thing'),
  n('Uhr', 'feminine', 'Uhren', 'Uhr', 'thing'),
  n('Jacke', 'feminine', 'Jacken', 'Jacke', 'thing'),
  n('Buch', 'neuter', 'Bücher', 'Buches', 'thing'),
  n('Auto', 'neuter', 'Autos', 'Autos', 'thing'),
  n('Fenster', 'neuter', 'Fenster', 'Fensters', 'thing'),
  n('Bett', 'neuter', 'Betten', 'Bettes', 'thing'),
  n('Fahrrad', 'neuter', 'Fahrräder', 'Fahrrads', 'thing'),
  n('Bild', 'neuter', 'Bilder', 'Bildes', 'thing'),
  n('Hemd', 'neuter', 'Hemden', 'Hemdes', 'thing'),
  n('Kleid', 'neuter', 'Kleider', 'Kleides', 'thing'),
  n('Handy', 'neuter', 'Handys', 'Handys', 'thing'),
  // Food
  n('Apfel', 'masculine', 'Äpfel', 'Apfels', 'food'),
  n('Kuchen', 'masculine', 'Kuchen', 'Kuchens', 'food'),
  n('Birne', 'feminine', 'Birnen', 'Birne', 'food'),
  n('Banane', 'feminine', 'Bananen', 'Banane', 'food'),
  n('Brot', 'neuter', 'Brote', 'Brotes', 'food'),
  n('Ei', 'neuter', 'Eier', 'Eies', 'food'),
  // Places
  n('Garten', 'masculine', 'Gärten', 'Gartens', 'place'),
  n('Park', 'masculine', 'Parks', 'Parks', 'place'),
  n('Stadt', 'feminine', 'Städte', 'Stadt', 'place'),
  n('Straße', 'feminine', 'Straßen', 'Straße', 'place'),
  n('Wohnung', 'feminine', 'Wohnungen', 'Wohnung', 'place'),
  n('Küche', 'feminine', 'Küchen', 'Küche', 'place'),
  n('Schule', 'feminine', 'Schulen', 'Schule', 'place'),
  n('Haus', 'neuter', 'Häuser', 'Hauses', 'place'),
  n('Zimmer', 'neuter', 'Zimmer', 'Zimmers', 'place'),
  n('Dorf', 'neuter', 'Dörfer', 'Dorfes', 'place'),
  n('Hotel', 'neuter', 'Hotels', 'Hotels', 'place'),
];

/** Uncountable nouns: the only singular nouns that can go without an article. */
export const MASS_NOUNS: Omit<Noun, 'plural' | 'kind'>[] = [
  { word: 'Kaffee', gender: 'masculine', gen: 'Kaffees' },
  { word: 'Tee', gender: 'masculine', gen: 'Tees' },
  { word: 'Wein', gender: 'masculine', gen: 'Weins' },
  { word: 'Saft', gender: 'masculine', gen: 'Safts' },
  { word: 'Milch', gender: 'feminine', gen: 'Milch' },
  { word: 'Suppe', gender: 'feminine', gen: 'Suppe' },
  { word: 'Wasser', gender: 'neuter', gen: 'Wassers' },
  { word: 'Bier', gender: 'neuter', gen: 'Biers' },
];

/**
 * Adjectives that make sense for each kind of noun. Regular ones only: no stem change like
 * hoch → hoh-, teuer → teur-, dunkel → dunkl-.
 */
export const ADJECTIVES: Record<NounKind, string[]> = {
  person: ['alt', 'jung', 'nett', 'klein', 'freundlich', 'lustig'],
  animal: ['alt', 'jung', 'klein', 'groß', 'schön', 'schwarz'],
  thing: ['alt', 'neu', 'groß', 'klein', 'schön', 'billig', 'rot', 'schwarz'],
  food: ['frisch', 'groß', 'klein', 'gut', 'lecker'],
  place: ['alt', 'neu', 'groß', 'klein', 'schön', 'ruhig'],
};
export const MASS_ADJECTIVES = ['gut', 'frisch', 'kalt', 'warm', 'billig'];

/**
 * Text before the noun phrase. Several per case, so the opening words don't give the case away.
 * `kinds` limits a starter to nouns it makes sense with; without it, it fits every noun (mass nouns too).
 * Prepositions that usually merge with the article (zu → zum, bei → beim, von → vom, in → im) are left out,
 * and so are two-way prepositions (in, an, neben…), whose case depends on movement.
 */
type Frame = { text: string | ((plural: boolean) => string); kinds?: NounKind[] };

export const FRAMES: Record<CaseOption, Frame[]> = {
  nominative: [
    { text: (plural) => (plural ? 'Hier sind ' : 'Hier ist ') },
    { text: (plural) => (plural ? 'Das sind ' : 'Das ist ') },
    { text: (plural) => (plural ? 'Dort sind ' : 'Dort ist ') },
  ],
  accusative: [
    { text: 'Ich sehe ' },
    { text: 'Ich suche ' },
    { text: 'Ich mag ' },
    { text: 'für ' },
    { text: 'ohne ' },
  ],
  dative: [
    { text: 'mit ' },
    { text: 'außer ' },
    { text: 'Ich helfe ', kinds: ['person', 'animal'] },
    { text: 'Das gehört ', kinds: ['person'] },
    { text: 'gegenüber ', kinds: ['place'] },
  ],
  genitive: [
    { text: 'wegen ' },
    { text: 'trotz ' },
    { text: 'statt ' },
    { text: 'das Auto ', kinds: ['person'] },
    { text: 'innerhalb ', kinds: ['place'] },
  ],
};

/** ein forms without kein-, since phrases never use the plural ein-word. */
const EIN_FORMS = INDEFINITE_FORMS.filter((f) => !f.startsWith('k'));

const frameText = (c: CaseOption, kind: NounKind | null, plural: boolean, rng: Rng) => {
  const fitting = FRAMES[c].filter((f) => !f.kinds || (kind !== null && f.kinds.includes(kind)));
  const { text } = pick(fitting, rng);
  return typeof text === 'string' ? text : text(plural);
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
  let kind: NounKind | null;

  const useMass = variant === 'none' && rng() < 0.4;
  if (useMass) {
    const mass = pick(MASS_NOUNS, rng);
    noun = mass;
    gender = mass.gender;
    isPlural = false;
    adjective = pick(MASS_ADJECTIVES, rng);
    kind = null;
  } else {
    const countable = pick(NOUNS, rng);
    noun = countable;
    // Countable singular nouns need an article, so "no article" always uses the plural. "with ein" stays
    // singular: its plural is kein-, which reads oddly after prepositions ("ohne keine Männer").
    isPlural = variant === 'none' || (variant === 'definite' && rng() < 0.3);
    gender = isPlural ? 'plural' : countable.gender;
    adjective = pick(ADJECTIVES[countable.kind], rng);
    kind = countable.kind;
  }

  const before = frameText(c, kind, isPlural, rng);
  const nounText = nounForm(noun, c, isPlural);
  const ending = ADJ_ENDINGS[ADJ_VARIANT[variant]][c][gender];
  const endingGap: Gap = { options: shuffle([...ENDINGS], rng), answer: ending };

  let template: string[];
  let gaps: Gap[];
  let explanation = adjectiveExplanation(ADJ_VARIANT[variant], c, gender);

  if (variant === 'none') {
    template = [`${before}${adjective}`, ` ${nounText}`];
    gaps = [endingGap];
  } else {
    const article = ARTICLE_TABLES[variant][c][gender];
    const pool = variant === 'definite' ? DEFINITE_FORMS : EIN_FORMS;
    template = [before, ` ${adjective}`, ` ${nounText}`];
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
