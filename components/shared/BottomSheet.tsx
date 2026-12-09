import React from 'react';
import { Text, View } from 'react-native';
import Animated, { SlideInDown, SlideOutDown, ZoomIn } from 'react-native-reanimated';

interface BottomSheetProps {
  shouldShow: boolean;
  isCorrect: boolean;
  /** The full correct answer, e.g. "dem" or "mit dem alten Mann". */
  answer: string;
  explanation: string;
  newBest: number | null;
  /** Space kept free at the bottom for the Continue button. */
  bottomInset: number;
  onHeight?: (height: number) => void;
}

/** Result panel under the question. Its height follows the content; slides in and out. */
const BottomSheet = ({
  shouldShow,
  isCorrect,
  answer,
  explanation,
  newBest,
  bottomInset,
  onHeight,
}: BottomSheetProps) => {
  if (!shouldShow) return null;

  return (
    <Animated.View
      entering={SlideInDown.springify().damping(20).stiffness(180).mass(1)}
      exiting={SlideOutDown.duration(200)}
      className={`${isCorrect ? 'bg-success-500' : 'bg-error-500'} w-full absolute bottom-0 px-6 pt-5 rounded-t-3xl`}
      style={{ paddingBottom: bottomInset }}
      accessibilityLiveRegion="polite"
      onLayout={(e) => onHeight?.(e.nativeEvent.layout.height)}
    >
      <View className="flex-row items-center justify-between">
        <Text className="font-rubik-bold text-2xl text-text-active">
          {isCorrect ? 'Correct!' : 'Not quite'}
        </Text>
        {newBest !== null && (
          <Animated.View
            entering={ZoomIn.delay(250).springify().damping(10).stiffness(100).mass(1)}
            className="rounded-full px-3 py-1 bg-text-active"
          >
            <Text className="font-rubik-bold text-success-700">New best: {newBest}</Text>
          </Animated.View>
        )}
      </View>
      {!isCorrect && (
        <Text className="font-rubik-medium text-xl text-text-active mt-2">Answer: {answer}</Text>
      )}
      <Text className="font-rubik text-base text-text-active mt-2">{explanation}</Text>
    </Animated.View>
  );
};

export default BottomSheet;
