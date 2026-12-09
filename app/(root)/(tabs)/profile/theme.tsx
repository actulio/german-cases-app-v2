import Segmented, { SegmentOption } from '@/components/shared/Segmented';
import useSettingsStore, { ThemePreference } from '@/store/settings';
import { Moon, Smartphone, Sun } from 'lucide-react-native';
import React from 'react';
import { Text, View } from 'react-native';

const OPTIONS: SegmentOption<ThemePreference>[] = [
  { value: 'light', label: 'Light', Icon: Sun },
  { value: 'dark', label: 'Dark', Icon: Moon },
  { value: 'system', label: 'System', Icon: Smartphone },
];

const ThemeScreen = () => {
  const preference = useSettingsStore((s) => s.theme);
  const setTheme = useSettingsStore((s) => s.setTheme);

  return (
    <View className="flex-1 bg-background-primary px-4">
      <Text className="font-rubik-medium text-text-primary text-lg mt-8 mb-3">Appearance</Text>
      <Segmented options={OPTIONS} value={preference} onChange={setTheme} a11ySuffix="theme" />
      <Text className="font-rubik text-text-inactive mt-3">
        System follows your phone&apos;s light or dark setting.
      </Text>
    </View>
  );
};

export default ThemeScreen;
