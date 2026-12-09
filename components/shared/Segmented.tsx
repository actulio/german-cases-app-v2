import { useTheme } from '@/hooks/useTheme';
import { LucideIcon } from 'lucide-react-native';
import React, { useState } from 'react';
import { LayoutChangeEvent, Pressable, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated';

export type SegmentOption<T extends string> = { value: T; label: string; Icon?: LucideIcon };

interface Props<T extends string> {
  options: SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  /** Read out before each label, e.g. "theme". */
  a11ySuffix?: string;
  compact?: boolean;
}

/** Row of choices with a sliding highlight behind the selected one. */
const Segmented = <T extends string>({
  options,
  value,
  onChange,
  a11ySuffix,
  compact,
}: Props<T>) => {
  const { colors } = useTheme();
  const [segmentWidth, setSegmentWidth] = useState(0);
  const selectedIndex = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  );

  const onLayout = (e: LayoutChangeEvent) =>
    setSegmentWidth((e.nativeEvent.layout.width - 8) / options.length);

  const indicatorStyle = useAnimatedStyle(() => ({
    width: segmentWidth,
    transform: [{ translateX: withTiming(selectedIndex * segmentWidth, { duration: 250 }) }],
  }));

  return (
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
      {options.map(({ value: v, label, Icon }) => {
        const selected = v === value;
        return (
          <Pressable
            key={v}
            onPress={() => onChange(v)}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            accessibilityLabel={a11ySuffix ? `${label} ${a11ySuffix}` : label}
            className={`flex-1 flex-row items-center justify-center gap-2 ${compact ? 'py-2' : 'py-3'}`}
          >
            {Icon && (
              <Icon
                size={18}
                color={selected ? colors['--color-text-active'] : colors['--color-text-primary']}
              />
            )}
            <Text
              numberOfLines={1}
              className={`font-rubik-medium ${compact ? 'text-sm' : ''} ${selected ? 'text-text-active' : 'text-text-primary'}`}
            >
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};

export default Segmented;
