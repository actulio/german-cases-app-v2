import { Icons } from '@/constants/icons';
import React, { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

interface Props {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
  contentClassName?: string;
}

/**
 * Expands to the measured height of its content. The content is laid out off-flow (absolute) so it can be
 * measured while closed, and re-measured when it changes.
 */
export const Accordion = ({
  title,
  children,
  defaultOpen = false,
  contentClassName = 'pb-4 px-4 flex-row flex-wrap gap-3',
}: Props) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [contentHeight, setContentHeight] = useState(0);
  const progress = useSharedValue(defaultOpen ? 1 : 0);

  useEffect(() => {
    progress.value = withTiming(isOpen ? 1 : 0, {
      duration: 280,
      easing: Easing.out(Easing.cubic),
    });
  }, [isOpen, progress]);

  const bodyStyle = useAnimatedStyle(() => ({
    height: progress.value * contentHeight,
    opacity: 0.3 + progress.value * 0.7,
  }));
  const arrowStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${progress.value * 180}deg` }],
  }));

  return (
    <View className="mb-2 rounded-lg border border-background-secondary overflow-hidden">
      <Pressable
        className="flex-row justify-between items-center p-4"
        onPress={() => setIsOpen((o) => !o)}
        accessibilityRole="button"
        accessibilityState={{ expanded: isOpen }}
        accessibilityLabel={title}
      >
        <Text className="font-rubik-medium text-text-primary flex-1 pr-2">{title}</Text>
        <Animated.View style={arrowStyle}>
          <Icons.ChevronDown className="text-text-primary size-5" />
        </Animated.View>
      </Pressable>

      <Animated.View style={[{ overflow: 'hidden' }, bodyStyle]}>
        <View
          className={`absolute left-0 right-0 top-0 ${contentClassName}`}
          onLayout={(e) => setContentHeight(e.nativeEvent.layout.height)}
          importantForAccessibility={isOpen ? 'auto' : 'no-hide-descendants'}
          accessibilityElementsHidden={!isOpen}
        >
          {children}
        </View>
      </Animated.View>
    </View>
  );
};
