import React from 'react';
import { Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

/** Titled block on the Stats and Learn tabs; fades up in order of `index`. */
const Section = ({
  title,
  hint,
  index = 0,
  children,
}: {
  title: string;
  hint?: string;
  index?: number;
  children: React.ReactNode;
}) => (
  <Animated.View entering={FadeInDown.delay(index * 70).duration(300)} className="mb-6">
    <Text accessibilityRole="header" className="font-rubik-bold text-lg text-text-primary">
      {title}
    </Text>
    {hint && <Text className="font-rubik text-sm text-text-inactive mb-1">{hint}</Text>}
    <View className="mt-2 rounded-2xl p-4 bg-background-secondary">{children}</View>
  </Animated.View>
);

export default Section;
