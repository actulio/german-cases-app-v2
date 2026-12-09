import GlowingWrapper from '@/components/shared/GlowWrapper';
import { Question } from '@/constants/drills';
import { useTheme } from '@/hooks/useTheme';
import React, { useEffect } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { phraseUnits, slotText } from './phrase';

interface Props {
  question: Question;
  picks: (string | null)[];
  active: number;
  isSubmitted: boolean;
  isCorrect: boolean;
  onGapPress: (index: number) => void;
}

const QuestionCard = ({ question, picks, active, isSubmitted, isCorrect, onGapPress }: Props) => {
  const translateX = useSharedValue(0);
  const { colors } = useTheme();
  const inPhrase = !!question.template;

  useEffect(() => {
    if (isSubmitted && !isCorrect) {
      translateX.value = withSequence(
        withTiming(-10, { duration: 50 }),
        withTiming(10, { duration: 50 }),
        withTiming(-10, { duration: 50 }),
        withTiming(10, { duration: 50 }),
        withTiming(0, { duration: 50 }),
      );
    }
  }, [isSubmitted, isCorrect, translateX]);

  const shakeStyle = useAnimatedStyle(() => ({ transform: [{ translateX: translateX.value }] }));

  const renderGap = (index: number) => {
    const pick = picks[index];
    const isActive = !isSubmitted && index === active;
    const isRight = pick === question.gaps[index].answer;

    let box = isActive ? 'bg-primary-300' : 'bg-primary-300 opacity-50';
    if (pick) box = 'bg-transparent';
    if (isSubmitted) box = isRight ? 'bg-success-500' : 'bg-error-500';

    return (
      <Pressable
        key={`gap-${index}`}
        disabled={isSubmitted}
        onPress={() => onGapPress(index)}
        accessibilityRole="button"
        accessibilityLabel={`Gap ${index + 1}: ${pick ? slotText(pick, inPhrase) : 'empty'}`}
        accessibilityState={{ selected: isActive }}
        className={`${box} rounded-lg px-1.5 min-w-[44px] h-10 items-center justify-center border-b-2 ${
          isActive ? 'border-secondary-300' : 'border-transparent'
        }`}
      >
        <Text className="text-text-active text-2xl font-rubik">
          {pick ? slotText(pick, inPhrase) : ''}
        </Text>
      </Pressable>
    );
  };

  return (
    <GlowingWrapper isGlowing={isSubmitted && isCorrect} glowColor={colors['--color-success-300']}>
      <Animated.View
        className="min-w-[260px] max-w-[340px] rounded-3xl px-6 py-5 items-center bg-primary-500"
        style={shakeStyle}
      >
        <View className="rounded-full px-3 py-1 mb-3 bg-primary-700">
          <Text className="text-xs font-rubik-medium uppercase tracking-wider text-text-active">
            {question.label}
          </Text>
        </View>
        <Text className="text-3xl font-rubik-medium text-text-active">{question.title}</Text>
        <Text className="text-xl font-rubik-medium text-secondary-300 text-center">
          {question.subtitle}
        </Text>

        <View className="flex-row flex-wrap justify-center items-center mt-4 gap-x-2 gap-y-2">
          {question.template
            ? phraseUnits(question.template).map((unit, u) => (
                <View key={u} className="flex-row items-center">
                  {unit.map((piece) =>
                    'gap' in piece ? (
                      renderGap(piece.gap)
                    ) : (
                      <Text
                        key={piece.text}
                        className="text-2xl font-rubik text-text-active leading-10"
                      >
                        {piece.text}
                      </Text>
                    ),
                  )}
                </View>
              ))
            : renderGap(0)}
        </View>
      </Animated.View>
    </GlowingWrapper>
  );
};

export default QuestionCard;
