import Table, { TableRow } from '@/components/learn/Table';
import { Accordion } from '@/components/shared/Accordion';
import Segmented from '@/components/shared/Segmented';
import {
  ADJ_ENDINGS,
  AdjectiveVariant,
  ARTICLE_RULES,
  ARTICLE_TABLES,
  ArticleType,
  CASES,
  CaseOption,
  GENDERS,
  GenderOption,
  PERSONAL,
  POSSESSIVE_STEMS,
  possessiveForm,
} from '@/constants/drills';
import { capitalize } from '@/constants/drills/shared';
import React, { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

type Topic = 'articles' | 'adjectives' | 'pronouns';

const GENDER_COLUMNS = ['Masc.', 'Fem.', 'Neut.', 'Plural'];

const caseRows = (cell: (c: CaseOption, g: GenderOption) => string): TableRow[] =>
  CASES.map((c) => ({
    label: capitalize(c).slice(0, 3) + '.',
    cells: GENDERS.map((g) => cell(c, g)),
  }));

const Note = ({ children }: { children: React.ReactNode }) => (
  <Text className="font-rubik text-sm text-text-inactive mt-3 leading-5">{children}</Text>
);

const ARTICLE_SECTIONS: { type: ArticleType; title: string }[] = [
  { type: 'definite', title: 'Definite: der, die, das' },
  { type: 'indefinite', title: 'Indefinite: ein, eine (kein in the plural)' },
];

const ADJECTIVE_SECTIONS: { v: AdjectiveVariant; title: string; note: string }[] = [
  {
    v: 'weak',
    title: 'After der, die, das (der-words)',
    note: 'The article already shows case and gender, so the adjective only needs -e in the nominative singular and in the feminine and neuter accusative. Every other slot is -en.',
  },
  {
    v: 'mixed',
    title: 'After ein, eine, kein (ein-words)',
    note: 'Like after der, except where ein has no ending: then the adjective shows the gender itself, -er (ein guter Mann) and -es (ein gutes Kind).',
  },
  {
    v: 'strong',
    title: 'No article',
    note: 'The adjective takes the ending the der-word would have (dem -> -em, der -> -er). Exception: masculine and neuter genitive take -en (trotz guten Wetters).',
  },
];

const Articles = () => (
  <>
    {ARTICLE_SECTIONS.map(({ type, title }, i) => (
      <Accordion key={type} title={title} defaultOpen={i === 0} contentClassName="pb-4 px-4">
        <Table columns={GENDER_COLUMNS} rows={caseRows((c, g) => ARTICLE_TABLES[type][c][g])} />
        {CASES.map((c) => (
          <Note key={c}>
            {/* Some rules already start with the case name. */}
            {!ARTICLE_RULES[type][c].startsWith(capitalize(c)) && (
              <Text className="font-rubik-medium text-text-primary">{capitalize(c)}: </Text>
            )}
            {ARTICLE_RULES[type][c]}
          </Note>
        ))}
      </Accordion>
    ))}
  </>
);

const Adjectives = () => (
  <>
    {ADJECTIVE_SECTIONS.map(({ v, title, note }, i) => (
      <Accordion key={v} title={title} defaultOpen={i === 0} contentClassName="pb-4 px-4">
        <Table columns={GENDER_COLUMNS} rows={caseRows((c, g) => ADJ_ENDINGS[v][c][g])} />
        <Note>{note}</Note>
      </Accordion>
    ))}
  </>
);

const mein = POSSESSIVE_STEMS[0];

const Pronouns = () => (
  <>
    <Accordion title="Personal pronouns" defaultOpen contentClassName="pb-4 px-4">
      <Table
        columns={['Accusative', 'Dative']}
        rows={PERSONAL.map((p) => ({ label: p.nom, sub: p.gloss, cells: [p.acc, p.dat] }))}
      />
      <Note>The genitive forms (meiner, deiner…) are left out: they are hardly used today.</Note>
    </Accordion>
    <Accordion title="Possessives: mein, dein, sein…" contentClassName="pb-4 px-4">
      <Table columns={GENDER_COLUMNS} rows={caseRows((c, g) => possessiveForm(mein, c, g))} />
      <Note>
        Every possessive takes the same endings as ein / kein:{' '}
        {POSSESSIVE_STEMS.map((p) => `${p.base} (${p.owner})`).join(', ')}.
      </Note>
      <Note>euer drops its second e when it gets an ending: eure, euren, eurem.</Note>
    </Accordion>
  </>
);

const LearnScreen = () => {
  const [topic, setTopic] = useState<Topic>('articles');

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-background-primary">
      <ScrollView contentContainerClassName="px-5 pb-10" showsVerticalScrollIndicator={false}>
        <Text
          accessibilityRole="header"
          className="font-rubik-bold text-3xl text-text-primary mt-6 mb-4"
        >
          Learn
        </Text>
        <View className="mb-4">
          <Segmented
            options={[
              { value: 'articles', label: 'Articles' },
              { value: 'adjectives', label: 'Adjectives' },
              { value: 'pronouns', label: 'Pronouns' },
            ]}
            value={topic}
            onChange={setTopic}
            compact
          />
        </View>
        <Animated.View key={topic} entering={FadeIn.duration(250)}>
          {topic === 'articles' && <Articles />}
          {topic === 'adjectives' && <Adjectives />}
          {topic === 'pronouns' && <Pronouns />}
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default LearnScreen;
