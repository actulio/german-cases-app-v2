export const CASES = ['nominative', 'accusative', 'dative', 'genitive'] as const;
export const GENDERS = ['masculine', 'feminine', 'neuter', 'plural'] as const;

export type CaseOption = (typeof CASES)[number];
export type GenderOption = (typeof GENDERS)[number];

export const DRILL_IDS = ['articles', 'adjectives', 'pronouns', 'phrases'] as const;
export type DrillId = (typeof DRILL_IDS)[number];

export const DRILL_LABELS: Record<DrillId, string> = {
  articles: 'Articles',
  adjectives: 'Adjective endings',
  pronouns: 'Pronouns',
  phrases: 'Phrases',
};

/** One blank the learner fills. `answer` is always one of `options`. */
export type Gap = { options: string[]; answer: string };

export type Question = {
  drill: DrillId;
  /** Big text on the card, e.g. "Dative". */
  title: string;
  /** Second line, e.g. "Feminine" or "ich". */
  subtitle: string;
  /** Small tag saying which variant of the drill this is, e.g. "after ein". */
  label: string;
  /** Phrases only: text around the gaps. `template.length === gaps.length + 1`. */
  template?: string[];
  gaps: Gap[];
  /** The rule behind the answer, shown in the result sheet. */
  explanation: string;
  /** Used by the stats screen to group attempts. */
  stat: { case: CaseOption; gender?: GenderOption; variant: string; key: string };
};

export type Rng = () => number;
