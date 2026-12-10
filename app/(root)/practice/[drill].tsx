import OptionGrid from '@/components/practice/OptionGrid';
import { filledPhrase } from '@/components/practice/phrase';
import QuestionCard from '@/components/practice/QuestionCard';
import BottomSheet from '@/components/shared/BottomSheet';
import ContinueButton from '@/components/shared/ContinueButton';
import ProgressBar from '@/components/shared/ProgressBar';
import { DRILL_IDS, DrillId, generateQuestion, Question } from '@/constants/drills';
import { capitalize } from '@/constants/drills/shared';
import { useTheme } from '@/hooks/useTheme';
import useAttemptsStore, { Attempt } from '@/store/attempts';
import usePracticeStore from '@/store/practice';
import * as Haptics from 'expo-haptics';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import Animated, { LinearTransition, SlideInRight, SlideOutLeft } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const BUTTON_HEIGHT = 60;
const BUTTON_GAP = 24;

const isDrill = (value: unknown): value is DrillId => DRILL_IDS.includes(value as DrillId);

type Round = { id: number; question: Question };

/** What the Stats tab stores for one checked answer. */
const toAttempt = (q: Question, ok: boolean): Attempt => {
  // Phrase subtitles name the noun; the stat groups all nouns, so show the gender instead.
  const middle = q.template && q.stat.gender ? capitalize(q.stat.gender) : q.subtitle;
  return {
    d: q.drill,
    k: q.stat.key,
    c: q.stat.case,
    g: q.stat.gender,
    v: q.stat.variant,
    ok,
    t: Date.now(),
    q: `${q.title} · ${middle} · ${q.label}`,
    a: q.gaps.map((g) => g.answer).join(' + '),
  };
};

const nextRound = (drill: DrillId, id: number): Round => ({
  id,
  question: generateQuestion(drill),
});

const PracticeScreen = () => {
  const { drill } = useLocalSearchParams<{ drill: string }>();
  if (!isDrill(drill)) return <Redirect href="/" />;
  return <Practice drill={drill} />;
};

const Practice = ({ drill }: { drill: DrillId }) => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  const stats = usePracticeStore((s) => s.progress[drill]);
  const increment = usePracticeStore.use.increment();
  const restart = usePracticeStore.use.restart();
  const record = useAttemptsStore.use.record();

  const [round, setRound] = useState(() => nextRound(drill, 0));
  const [picks, setPicks] = useState<(string | null)[]>(() => round.question.gaps.map(() => null));
  const [active, setActive] = useState(0);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [newBest, setNewBest] = useState<number | null>(null);
  const [sheetHeight, setSheetHeight] = useState(0);

  const { question } = round;
  const gap = question.gaps[active];
  const allFilled = picks.every((p) => p !== null);
  const isCorrect = question.gaps.every((g, i) => picks[i] === g.answer);
  const buttonBottom = insets.bottom + BUTTON_GAP;

  const handleOption = (value: string) => {
    Haptics.selectionAsync();
    const next = [...picks];
    next[active] = picks[active] === value ? null : value;
    setPicks(next);
    if (next[active] === null) return;
    const empty = next.findIndex((p, i) => p === null && i > active);
    const firstEmpty = empty === -1 ? next.indexOf(null) : empty;
    if (firstEmpty !== -1) setActive(firstEmpty);
  };

  const submit = () => {
    setIsSubmitted(true);
    record(toAttempt(question, isCorrect));
    Haptics.notificationAsync(
      isCorrect ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error,
    );
    if (isCorrect) {
      const streak = stats.current + 1;
      setNewBest(stats.max > 0 && streak > stats.max ? streak : null);
      increment(drill);
    } else {
      setNewBest(null);
      restart(drill);
      const firstWrong = question.gaps.findIndex((g, i) => picks[i] !== g.answer);
      setActive(firstWrong);
    }
  };

  const advance = () => {
    const next = nextRound(drill, round.id + 1);
    setRound(next);
    setPicks(next.question.gaps.map(() => null));
    setActive(0);
    setIsSubmitted(false);
    setNewBest(null);
  };

  const answers = question.gaps.map((g) => g.answer);
  const answerText = question.template ? filledPhrase(question.template, answers) : answers[0];

  return (
    <View className="flex-1 bg-background-primary" style={{ paddingTop: insets.top }}>
      <View className="flex-row items-center pl-2 pr-4 h-14">
        <Pressable
          onPress={() => router.back()}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="Back"
          className="p-2 mr-1"
        >
          <ChevronLeft
            size={28}
            color={colors[isDark ? '--color-primary-300' : '--color-primary-500']}
          />
        </Pressable>
        <View className="flex-1">
          <ProgressBar stats={stats} />
        </View>
      </View>

      <View
        className="flex-1 items-center justify-center gap-12 px-4"
        // Re-centres above the result sheet so the option feedback stays visible.
        style={{ paddingBottom: isSubmitted ? sheetHeight : BUTTON_HEIGHT + buttonBottom }}
      >
        <Animated.View
          key={round.id}
          layout={LinearTransition.springify().damping(20).stiffness(100).mass(1)}
          entering={SlideInRight.springify().damping(20).stiffness(160).mass(1)}
          exiting={SlideOutLeft.duration(180)}
        >
          <QuestionCard
            question={question}
            picks={picks}
            active={active}
            isSubmitted={isSubmitted}
            isCorrect={isCorrect}
            onGapPress={setActive}
          />
        </Animated.View>

        <OptionGrid
          key={`${round.id}-${active}`}
          options={gap.options}
          selected={picks[active]}
          answer={gap.answer}
          isSubmitted={isSubmitted}
          onPress={handleOption}
        />
      </View>

      <BottomSheet
        shouldShow={isSubmitted}
        isCorrect={isCorrect}
        answer={answerText}
        explanation={question.explanation}
        newBest={newBest}
        bottomInset={BUTTON_HEIGHT + buttonBottom + 16}
        onHeight={setSheetHeight}
      />

      <ContinueButton
        hasSelection={allFilled}
        isSubmitted={isSubmitted}
        isCorrect={isCorrect}
        onPress={isSubmitted ? advance : submit}
        bottom={buttonBottom}
      />
    </View>
  );
};

export default PracticeScreen;
