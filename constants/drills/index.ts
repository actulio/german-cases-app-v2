import { generateAdjectiveQuestion } from './adjectives';
import { generateArticleQuestion } from './articles';
import { generatePhraseQuestion } from './phrases';
import { generatePronounQuestion } from './pronouns';
import { DrillId, Question, Rng } from './types';

const GENERATORS: Record<DrillId, (rng: Rng) => Question> = {
  articles: generateArticleQuestion,
  adjectives: generateAdjectiveQuestion,
  pronouns: generatePronounQuestion,
  phrases: generatePhraseQuestion,
};

export const generateQuestion = (drill: DrillId, rng: Rng = Math.random): Question =>
  GENERATORS[drill](rng);

export * from './adjectives';
export * from './articles';
export * from './phrases';
export * from './pronouns';
export * from './types';
