import useSettingsStore, { ThemePreference } from '@/store/settings';
import { LucideIcon, Moon, Smartphone, Sun } from 'lucide-react-native';
import React, { useState } from 'react';
import { LayoutChangeEvent, Pressable, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { useTheme } from '@/hooks/useTheme';

const OPTIONS: { value: ThemePreference; label: string; Icon: LucideIcon }[] = [
  { value: 'light', label: 'Light', Icon: Sun },
  { value: 'dark', label: 'Dark', Icon: Moon },
  { value: 'system', label: 'System', Icon: Smartphone },
];

const ThemeScreen = () => {
  const preference = useSettingsStore((s) => s.theme);
  const setTheme = useSettingsStore((s) => s.setTheme);
  const { colors } = useTheme();
  const [segmentWidth, setSegmentWidth] = useState(0);
  const selectedIndex = OPTIONS.findIndex((o) => o.value === preference);

  const onLayout = (e: LayoutChangeEvent) =>
    setSegmentWidth((e.nativeEvent.layout.width - 8) / OPTIONS.length);

  const indicatorStyle = useAnimatedStyle(() => ({
    width: segmentWidth,
    transform: [{ translateX: withTiming(selectedIndex * segmentWidth, { duration: 250 }) }],
  }));

  return (
    <View className="flex-1 bg-background-primary px-4">
      <Text className="font-rubik-medium text-text-primary text-lg mt-8 mb-3">Appearance</Text>
      <View
        onLayout={onLayout}
        accessibilityRole="radiogroup"
        className="flex-row p-1 rounded-2xl bg-background-secondary"
      >
        {segmentWidth > 0 && (
          <Animated.View
            className="absolute top-1 bottom-1 left-1 rounded-xl bg-primary-500"
            style={indicatorStyle}
          />
        )}
        {OPTIONS.map(({ value, label, Icon }) => {
          const selected = value === preference;
          return (
            <Pressable
              key={value}
              onPress={() => setTheme(value)}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              accessibilityLabel={`${label} theme`}
              className="flex-1 flex-row items-center justify-center gap-2 py-3"
            >
              <Icon
                size={18}
                color={selected ? colors['--color-text-active'] : colors['--color-text-primary']}
              />
              <Text
                className={`font-rubik-medium ${selected ? 'text-text-active' : 'text-text-primary'}`}
              >
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <Text className="font-rubik text-text-inactive mt-3">
        System follows your phone&apos;s light or dark setting.
      </Text>
    </View>
  );
};

export default ThemeScreen;
