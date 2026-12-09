import React, { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  FadeIn,
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

interface GlowingWrapperProps {
  isGlowing: boolean;
  children: React.ReactNode;
  glowColor: string;
}

/** Soft pulse; only mounted while glowing, so it can never show at rest. */
const Halo = ({ color }: { color: string }) => {
  const pulse = useSharedValue(1);
  useEffect(() => {
    pulse.value = withRepeat(withTiming(0.55, { duration: 700 }), -1, true);
  }, [pulse]);
  const style = useAnimatedStyle(() => ({
    opacity: 0.7 * pulse.value,
    transform: [{ scale: 1 + 0.04 * pulse.value }],
  }));

  return (
    <Animated.View
      pointerEvents="none"
      entering={FadeIn.duration(250)}
      exiting={FadeOut.duration(200)}
      className="absolute -inset-2"
    >
      <Animated.View
        className="flex-1 rounded-[28px]"
        style={[{ backgroundColor: color }, style]}
      />
    </Animated.View>
  );
};

/**
 * Pulsing halo behind the children. Drawn as a view instead of shadow props, which only work on iOS.
 */
const GlowingWrapper = ({ isGlowing, children, glowColor }: GlowingWrapperProps) => (
  <View>
    {isGlowing && <Halo color={glowColor} />}
    {children}
  </View>
);

export default GlowingWrapper;
