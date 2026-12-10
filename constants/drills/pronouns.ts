import { buildOptions, capitalize, pick, randomCase, randomGender } from './shared';
import { CaseOption, GenderOption, Question, Rng } from './types';

export type PersonalPronoun = {
  nom: string;
  acc: string;
  dat: string;
  gloss: string;
  note?: string;
};

/** Genitive (meiner, deiner…) is left out on purpose: it's practically unused today. */
export const PERSONAL: PersonalPronoun[] = [
  { nom: 'ich', acc: 'mich', dat: 'mir', gloss: 'I' },
  { nom: 'du', acc: 'dich', dat: 'dir', gloss: 'you, informal' },
  { nom: 'er', acc: 'ihn', dat: 'ihm', gloss: 'he', note: 'Same pattern as der -> den -> dem.' },
  {
    nom: 'sie',
    acc: 'sie',
    dat: 'ihr',
    gloss: 'she',
    note: 'Like die, the accusative stays sie; the dative is ihr.',
  },
  {
    nom: 'es',
    acc: 'es',
    dat: 'ihm',
    gloss: 'it',
    note: 'Like das: the accusative stays es; the dative ihm is the same as for er.',
  },
  {
    nom: 'wir',
    acc: 'uns',
    dat: 'uns',
    gloss: 'we',
    note: 'Accusative and dative are the same: uns.',
  },
  {
    nom: 'ihr',
    acc: 'euch',
    dat: 'euch',
    gloss: 'you, plural',
    note: 'Accusative and dative are the same: euch.',
  },
  {
    nom: 'sie',
    acc: 'sie',
    dat: 'ihnen',
    gloss: 'they',
    note: 'Works like the plural article: die -> die -> den.',
  },
  {
    nom: 'Sie',
    acc: 'Sie',
    dat: 'Ihnen',
    gloss: 'you, formal',
    note: 'Formal Sie works exactly like "they", just capitalized.',
  },
];

const PERSONAL_FORMS = [...new Set(PERSONAL.flatMap((p) => [p.nom, p.acc, p.dat]))];

export type PossessiveStem = { base: string; stem: string; owner: string };

export const POSSESSIVE_STEMS: PossessiveStem[] = [
  { base: 'mein', stem: 'mein', owner: 'my' },
  { base: 'dein', stem: 'dein', owner: 'your, informal' },
  { base: 'sein', stem: 'sein', owner: 'his / its' },
  { base: 'ihr', stem: 'ihr', owner: 'her / their' },
  { base: 'unser', stem: 'unser', owner: 'our' },
  { base: 'euer', stem: 'eur', owner: 'your, plural' },
  { base: 'Ihr', stem: 'Ihr', owner: 'your, formal' },
];

/** The endings ein/kein take; possessives use exactly the same ones. '' = no ending. */
export const EIN_ENDINGS: Record<CaseOption, Record<GenderOption, string>> = {
  nominative: { masculine: '', feminine: 'e', neuter: '', plural: 'e' },
  accusative: { masculine: 'en', feminine: 'e', neuter: '', plural: 'e' },
  dative: { masculine: 'em', feminine: 'er', neuter: 'em', plural: 'en' },
  genitive: { masculine: 'es', feminine: 'er', neuter: 'es', plural: 'er' },
};

export const possessiveForm = (p: PossessiveStem, c: CaseOption, g: GenderOption) => {
  const ending = EIN_ENDINGS[c][g];
  return ending ? p.stem + ending : p.base;
};

const allPossessiveForms = (p: PossessiveStem) => [
  p.base,
  ...['e', 'en', 'em', 'er', 'es'].map((e) => p.stem + e),
];

export type PronounCase = Extract<CaseOption, 'accusative' | 'dative'>;

export const personalExplanation = (p: PersonalPronoun, c: PronounCase) =>
  `${p.nom} (${p.gloss}) in the ${c}: ${c === 'accusative' ? p.acc : p.dat}. Full pattern: ${p.nom} -> ${p.acc} -> ${p.dat}.${p.note ? ` ${p.note}` : ''}`;

export const possessiveExplanation = (p: PossessiveStem, c: CaseOption, g: GenderOption) => {
  const ending = EIN_ENDINGS[c][g];
  const einWord = `${g === 'plural' ? 'k' : ''}ein${ending}`;
  const euerNote =
    p.base === 'euer' && ending
      ? ' euer drops its second e when it gets an ending: eure, euren…'
      : '';
  return `Possessives take the same endings as ein / kein: ${c} ${g} -> ${einWord}, so ${p.base} -> ${possessiveForm(p, c, g)}.${euerNote}`;
};

const generatePersonal = (rng: Rng): Question => {
  const p = pick(PERSONAL, rng);
  const c = pick<PronounCase>(['accusative', 'dative'], rng);
  const answer = c === 'accusative' ? p.acc : p.dat;
  const person = `${p.nom}-${p.gloss}`;

  return {
    drill: 'pronouns',
    title: capitalize(c),
    subtitle: `${p.nom} (${p.gloss})`,
    label: 'Personal',
    gaps: [{ options: buildOptions(answer, PERSONAL_FORMS, rng, [p.nom, p.acc, p.dat]), answer }],
    explanation: personalExplanation(p, c),
    stat: { case: c, variant: 'Personal', key: `pronouns:Personal:${c}:${person}` },
  };
};

const generatePossessive = (rng: Rng): Question => {
  const p = pick(POSSESSIVE_STEMS, rng);
  const c = randomCase(rng);
  const g = randomGender(rng);
  const answer = possessiveForm(p, c, g);

  return {
    drill: 'pronouns',
    title: capitalize(c),
    subtitle: `${p.base} (${p.owner}) · ${capitalize(g)}`,
    label: 'Possessive',
    gaps: [{ options: buildOptions(answer, allPossessiveForms(p), rng), answer }],
    explanation: possessiveExplanation(p, c, g),
    stat: { case: c, gender: g, variant: 'Possessive', key: `pronouns:Possessive:${c}:${g}` },
  };
};

export const generatePronounQuestion = (rng: Rng): Question =>
  rng() < 0.5 ? generatePersonal(rng) : generatePossessive(rng);
