import DayChart from '@/components/stats/DayChart';
import DrillBars from '@/components/stats/DrillBars';
import Heatmap from '@/components/stats/Heatmap';
import Section from '@/components/stats/Section';
import Segmented from '@/components/shared/Segmented';
import { DRILL_IDS, DRILL_LABELS, DrillId } from '@/constants/drills/types';
import useAttemptsStore from '@/store/attempts';
import usePracticeStore from '@/store/practice';
import { accuracy, byDay, byDrill, dayKey, heatmap, tally, worstForms } from '@/utils/stats';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const SHORT_LABEL: Record<DrillId, string> = {
  articles: 'Articles',
  adjectives: 'Adj.',
  pronouns: 'Pron.',
  phrases: 'Phrases',
};

const percent = (acc: number | null) => (acc === null ? '—' : `${Math.round(acc * 100)}%`);

const Tile = ({ label, value, sub }: { label: string; value: string; sub?: string }) => (
  <View className="flex-1 rounded-2xl p-3 bg-background-secondary" accessible>
    <Text className="font-rubik text-xs text-text-inactive">{label}</Text>
    <Text className="font-rubik-bold text-2xl text-text-primary mt-1">{value}</Text>
    {sub && <Text className="font-rubik text-xs text-text-inactive">{sub}</Text>}
  </View>
);

const StatsScreen = () => {
  const router = useRouter();
  const attempts = useAttemptsStore.use.attempts();
  const progress = usePracticeStore.use.progress();
  const [drill, setDrill] = useState<DrillId>('articles');

  const stats = useMemo(() => {
    const now = Date.now();
    const today = dayKey(now);
    return {
      total: tally(attempts),
      today: tally(attempts.filter((a) => dayKey(a.t) === today)),
      perDrill: byDrill(attempts),
      days: byDay(attempts, 14, now),
      worst: worstForms(attempts),
    };
  }, [attempts]);
  const grid = useMemo(() => heatmap(attempts, drill), [attempts, drill]);
  const best = Object.fromEntries(DRILL_IDS.map((d) => [d, progress[d].max])) as Record<
    DrillId,
    number
  >;

  if (attempts.length === 0) {
    return (
      <SafeAreaView
        edges={['top']}
        className="flex-1 bg-background-primary items-center justify-center px-8"
      >
        <Text className="font-rubik-bold text-2xl text-text-primary">No answers yet</Text>
        <Text className="font-rubik text-center text-text-inactive mt-2">
          Every answer you check is counted here: accuracy per drill, per case and gender, by day,
          and the forms you miss most.
        </Text>
        <Pressable
          onPress={() => router.navigate('/')}
          accessibilityRole="button"
          className="mt-6 px-6 py-3 rounded-full bg-primary-500 active:opacity-80"
        >
          <Text className="font-rubik-bold text-text-active">Start practising</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-background-primary">
      <ScrollView contentContainerClassName="px-5 pb-10" showsVerticalScrollIndicator={false}>
        <Text
          accessibilityRole="header"
          className="font-rubik-bold text-3xl text-text-primary mt-6 mb-4"
        >
          Stats
        </Text>

        <View className="flex-row gap-3 mb-6">
          <Tile label="Answers" value={String(stats.total.n)} />
          <Tile label="Accuracy" value={percent(accuracy(stats.total))} />
          <Tile
            label="Today"
            value={String(stats.today.n)}
            sub={stats.today.n ? `${percent(accuracy(stats.today))} right` : undefined}
          />
        </View>

        <Section title="Accuracy per drill" index={1}>
          <DrillBars tallies={stats.perDrill} best={best} />
        </Section>

        <Section
          title="Case × gender"
          hint={
            drill === 'pronouns' ? 'Possessives only: personal pronouns have no gender.' : undefined
          }
          index={2}
        >
          <View className="mb-4">
            <Segmented
              compact
              options={DRILL_IDS.map((d) => ({ value: d, label: SHORT_LABEL[d] }))}
              value={drill}
              onChange={setDrill}
              a11ySuffix="heatmap"
            />
          </View>
          <Heatmap key={drill} data={grid} />
        </Section>

        <Section title="Accuracy by day" hint="Last 14 days" index={3}>
          <DayChart days={stats.days} />
        </Section>

        <Section title="Most missed" hint="Forms answered at least 3 times" index={4}>
          {stats.worst.length === 0 ? (
            <Text className="font-rubik text-text-inactive">Nothing missed often yet.</Text>
          ) : (
            <View className="gap-3">
              {stats.worst.map((w) => (
                <View key={w.key} className="flex-row items-center" accessible>
                  <View className="flex-1 pr-3">
                    <Text className="font-rubik-medium text-text-primary">{w.prompt}</Text>
                    <Text className="font-rubik text-text-inactive">
                      {DRILL_LABELS[w.drill]} · answer{' '}
                      <Text className="font-rubik-bold text-text-primary">{w.answer}</Text>
                    </Text>
                  </View>
                  <Text className="font-rubik-bold text-error-300">{percent(w.ok / w.n)}</Text>
                  <Text className="font-rubik text-text-inactive w-10 text-right">{w.n}×</Text>
                </View>
              ))}
            </View>
          )}
        </Section>
      </ScrollView>
    </SafeAreaView>
  );
};

export default StatsScreen;
