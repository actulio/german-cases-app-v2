import { Exercise, PracticeListItem } from '@/components/shared/PracticeListItem';
import { DRILL_IDS, DRILL_LABELS, DrillId } from '@/constants/drills';
import { IconName } from '@/constants/icons';
import { useTheme } from '@/hooks/useTheme';
import useAttemptsStore from '@/store/attempts';
import usePracticeStore from '@/store/practice';
import { accuracy, dayKey, tally } from '@/utils/stats';
import { useRouter } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';
import React, { useMemo } from 'react';
import { FlatList, Pressable, Text } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

const DRILL_INFO: Record<DrillId, { description: string; icon: IconName }> = {
  articles: { description: 'der, die, das · ein, eine, kein', icon: 'Book' },
  adjectives: {
    description: '-e, -en, -em, -er, -es after der, ein or nothing',
    icon: 'Highlighter',
  },
  pronouns: { description: 'mich, mir · meinen, deinem, eurer', icon: 'Users' },
  phrases: { description: 'Put it together: mit dem alten Mann', icon: 'MessageSquareText' },
};

/** Today's answers and accuracy; opens the Stats tab. */
const TodaySummary = () => {
  const router = useRouter();
  const { colors } = useTheme();
  const attempts = useAttemptsStore.use.attempts();
  const today = useMemo(() => {
    const key = dayKey(Date.now());
    return tally(attempts.filter((a) => dayKey(a.t) === key));
  }, [attempts]);
  const acc = accuracy(today);

  const text =
    today.n === 0
      ? 'No answers yet today'
      : `${today.n} answer${today.n === 1 ? '' : 's'} · ${Math.round((acc ?? 0) * 100)}% right`;

  return (
    <Animated.View entering={FadeIn.duration(300)} className="pt-6 pb-2">
      <Text className="font-rubik-bold text-3xl text-text-primary">Today</Text>
      <Pressable
        onPress={() => router.navigate('/stats')}
        accessibilityRole="button"
        accessibilityLabel={`${text}. Open stats`}
        className="flex-row items-center mt-1 self-start active:opacity-60"
      >
        <Text className="font-rubik-medium text-base text-text-inactive">{text}</Text>
        <ChevronRight size={18} color={colors['--color-text-inactive']} />
      </Pressable>
    </Animated.View>
  );
};

const HomeScreen = () => {
  const router = useRouter();
  const { colors } = useTheme();
  const progress = usePracticeStore.use.progress();

  const exercises: Exercise[] = DRILL_IDS.map((id) => ({
    id,
    path: id,
    title: DRILL_LABELS[id],
    description: DRILL_INFO[id].description,
    icon: DRILL_INFO[id].icon,
    progress: progress[id],
    color: colors['--color-primary-500'],
  }));

  const handleLessonPress = (lesson: Exercise) => {
    router.push({ pathname: '/practice/[drill]', params: { drill: lesson.path } });
  };

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-background-primary">
      <FlatList
        data={exercises}
        ListHeaderComponent={TodaySummary}
        renderItem={({ item, index }) => (
          <PracticeListItem item={item} index={index} onPress={handleLessonPress} />
        )}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 20 }}
        ListHeaderComponentStyle={{ marginBottom: 12 }}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
};

export default HomeScreen;
