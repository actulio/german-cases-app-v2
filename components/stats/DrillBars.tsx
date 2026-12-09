import { DRILL_IDS, DRILL_LABELS, DrillId } from '@/constants/drills/types';
import { accuracy, Tally } from '@/utils/stats';
import React, { useEffect } from 'react';
import { Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

const Bar = ({ ratio, delay }: { ratio: number; delay: number }) => {
  const width = useSharedValue(0);
  useEffect(() => {
    width.value = withDelay(
      delay,
      withTiming(ratio * 100, { duration: 600, easing: Easing.out(Easing.cubic) }),
    );
  }, [ratio, delay, width]);
  const style = useAnimatedStyle(() => ({ width: `${width.value}%` }));

  return (
    <View className="h-3 rounded-full overflow-hidden bg-background-tertiary">
      <Animated.View className="h-full rounded-full bg-primary-300" style={style} />
    </View>
  );
};

/** Accuracy per drill, with the answer count and best streak. */
const DrillBars = ({
  tallies,
  best,
}: {
  tallies: Record<DrillId, Tally>;
  best: Record<DrillId, number>;
}) => (
  <View className="gap-4">
    {DRILL_IDS.map((d, i) => {
      const acc = accuracy(tallies[d]);
      return (
        <View
          key={d}
          accessible
          accessibilityLabel={`${DRILL_LABELS[d]}: ${
            acc === null ? 'no answers' : `${Math.round(acc * 100)} percent of ${tallies[d].n}`
          }, best streak ${best[d]}`}
        >
          <View className="flex-row justify-between mb-1.5">
            <Text className="font-rubik-medium text-text-primary">{DRILL_LABELS[d]}</Text>
            <Text className="font-rubik text-text-inactive">
              {acc === null ? '—' : `${Math.round(acc * 100)}% of ${tallies[d].n}`} · best {best[d]}
            </Text>
          </View>
          <Bar ratio={acc ?? 0} delay={150 + i * 80} />
        </View>
      );
    })}
  </View>
);

export default DrillBars;
