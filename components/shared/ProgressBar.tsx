import { useTheme } from '@/hooks/useTheme';
import React, { useEffect, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

interface ProgressBarProps {
  stats: { current: number; max: number };
}

/** Current streak against the best one. The fill slides (transform, not width); a broken streak flashes red. */
const ProgressBar = ({ stats }: ProgressBarProps) => {
  const { current, max } = stats;
  const { colors } = useTheme();
  const [trackWidth, setTrackWidth] = useState(0);
  const ratio = useSharedValue(0);
  const flash = useSharedValue(0);
  const previous = useRef(stats.current);

  useEffect(() => {
    const target = max === 0 ? 0 : Math.min(current / max, 1);
    ratio.value = withTiming(target, { duration: 450, easing: Easing.out(Easing.cubic) });

    if (current < previous.current) {
      flash.value = withSequence(
        withTiming(1, { duration: 120 }),
        withTiming(0, { duration: 600 }),
      );
    }
    previous.current = current;
  }, [current, max, ratio, flash]);

  const fillStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: (ratio.value - 1) * trackWidth }],
  }));
  const flashStyle = useAnimatedStyle(() => ({ opacity: flash.value }));

  const isBest = stats.max > 0 && stats.current === stats.max;

  return (
    <View
      className="flex-row items-center"
      accessibilityRole="progressbar"
      accessibilityLabel={`Streak ${stats.current} of best ${stats.max}`}
    >
      <View
        className="flex-1 h-5 overflow-hidden rounded-xl bg-background-secondary"
        onLayout={(e) => setTrackWidth(e.nativeEvent.layout.width)}
      >
        <Animated.View className="absolute inset-0 rounded-xl bg-primary-500" style={fillStyle}>
          <View className="h-[25%] top-[20%] mx-2 rounded-lg bg-primary-300" />
        </Animated.View>
        <Animated.View
          pointerEvents="none"
          className="absolute inset-0 rounded-xl"
          style={[{ backgroundColor: colors['--color-error-500'] }, flashStyle]}
        />
      </View>

      <Text
        className={`font-rubik-medium text-lg mx-2 min-w-[48px] text-right ${isBest ? 'text-success-text' : 'text-text-inactive'}`}
      >
        {`${stats.current}/${stats.max}`}
      </Text>
    </View>
  );
};

export default ProgressBar;
