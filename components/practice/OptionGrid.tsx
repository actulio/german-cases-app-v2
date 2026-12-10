import React from 'react';
import { Pressable, Text } from 'react-native';
import Animated, {
  FadeIn,
  LinearTransition,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

interface Props {
  options: string[];
  selected: string | null;
  answer: string;
  isSubmitted: boolean;
  onPress: (value: string) => void;
}

type OptionProps = {
  value: string;
  index: number;
  state: 'idle' | 'selected' | 'right' | 'wrong' | 'dimmed';
  disabled: boolean;
  onPress: (value: string) => void;
};

const STYLES: Record<OptionProps['state'], { box: string; text: string }> = {
  idle: { box: 'bg-background-primary border-background-tertiary', text: 'text-text-primary' },
  selected: { box: 'bg-primary-500 border-primary-700', text: 'text-text-active' },
  right: { box: 'bg-success-500 border-success-700', text: 'text-text-active' },
  wrong: { box: 'bg-error-500 border-error-700', text: 'text-text-active' },
  dimmed: { box: 'bg-background-primary border-background-tertiary', text: 'text-text-inactive' },
};

const Option = ({ value, index, state, disabled, onPress }: OptionProps) => {
  const scale = useSharedValue(1);
  const pressStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const { box, text } = STYLES[state];

  return (
    <Animated.View
      entering={FadeIn.delay(index * 30).duration(200)}
      layout={LinearTransition.springify().damping(18).stiffness(100).mass(1)}
      style={pressStyle}
    >
      <Pressable
        disabled={disabled}
        onPress={() => onPress(value)}
        onPressIn={() => (scale.value = withTiming(0.92, { duration: 80 }))}
        onPressOut={() => (scale.value = withSpring(1, { damping: 12, stiffness: 100, mass: 1 }))}
        accessibilityRole="button"
        accessibilityLabel={value}
        accessibilityState={{ selected: state === 'selected', disabled }}
        className={`min-w-[84px] px-4 py-3 items-center rounded-2xl border border-b-4 ${box}`}
      >
        <Text className={`font-rubik-medium text-xl ${text}`}>{value}</Text>
      </Pressable>
    </Animated.View>
  );
};

const OptionGrid = ({ options, selected, answer, isSubmitted, onPress }: Props) => {
  const stateOf = (value: string): OptionProps['state'] => {
    if (isSubmitted) {
      if (value === answer) return 'right';
      if (value === selected) return 'wrong';
      return 'dimmed';
    }
    return value === selected ? 'selected' : 'idle';
  };

  return (
    <Animated.View
      layout={LinearTransition}
      className="flex-row flex-wrap justify-center gap-3 max-w-[320px]"
    >
      {options.map((value, i) => (
        <Option
          key={value}
          value={value}
          index={i}
          state={stateOf(value)}
          disabled={isSubmitted}
          onPress={onPress}
        />
      ))}
    </Animated.View>
  );
};

export default OptionGrid;
