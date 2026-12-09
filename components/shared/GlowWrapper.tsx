import React, { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

interface GlowingWrapperProps {
  isGlowing: boolean;
  children: React.ReactNode;
  glowColor: string;
}

/**
 * Pulsing halo behind the children. Drawn as a view instead of shadow props, which only work on iOS.
 */
const GlowingWrapper = ({ isGlowing, children, glowColor }: GlowingWrapperProps) => {
  const glow = useSharedValue(0);

  useEffect(() => {
    if (isGlowing) {
      glow.value = withSequence(
        withTiming(1, { duration: 250 }),
        withRepeat(withTiming(0.5, { duration: 700 }), -1, true),
      );
    } else {
      cancelAnimation(glow);
      glow.value = withTiming(0, { duration: 200 });
    }
  }, [isGlowing, glow]);

  const haloStyle = useAnimatedStyle(() => ({
    opacity: glow.value * 0.7,
    transform: [{ scale: 1 + glow.value * 0.04 }],
  }));

  return (
    <View>
      <Animated.View
        pointerEvents="none"
        className="absolute -inset-2 rounded-[28px]"
        style={[{ backgroundColor: glowColor }, haloStyle]}
      />
      {children}
    </View>
  );
};

export default GlowingWrapper;
