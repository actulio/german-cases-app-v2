import React, { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  Easing,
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

/**
 * Blurred glow drawn as a box shadow (needs the new architecture on Android, which this app uses). The shape
 * itself sits under the card, so only the soft edge shows. Mounted only while glowing, so it never shows at rest.
 */
const Halo = ({ color }: { color: string }) => {
  const breathe = useSharedValue(1);
  useEffect(() => {
    breathe.value = withRepeat(
      withTiming(0.55, { duration: 1200, easing: Easing.inOut(Easing.sin) }),
      -1,
      true,
    );
  }, [breathe]);
  const style = useAnimatedStyle(() => ({ opacity: breathe.value }));

  return (
    <Animated.View
      pointerEvents="none"
      entering={FadeIn.duration(350)}
      exiting={FadeOut.duration(250)}
      className="absolute inset-0"
    >
      <Animated.View
        className="flex-1 rounded-3xl"
        style={[{ backgroundColor: color, boxShadow: `0px 0px 28px 4px ${color}` }, style]}
      />
    </Animated.View>
  );
};

/**
 * Soft glow behind the children. The old iOS-only shadow props did nothing on Android.
 */
const GlowingWrapper = ({ isGlowing, children, glowColor }: GlowingWrapperProps) => (
  <View>
    {isGlowing && <Halo color={glowColor} />}
    {children}
  </View>
);

export default GlowingWrapper;
