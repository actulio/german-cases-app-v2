import useSettingsStore from '@/store/settings';
import { themeColors, themes } from '@/utils/color-theme';
import { useColorScheme } from 'nativewind';
import React, { createContext, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';

interface ThemeProviderProps {
  children: React.ReactNode;
}
const THEME_BG = {
  light: themeColors.light['--color-background-primary'],
  dark: themeColors.dark['--color-background-primary'],
};

export const ThemeContext = createContext<{ theme: 'light' | 'dark' }>({ theme: 'light' });

export const ThemeProvider = ({ children }: ThemeProviderProps) => {
  const { colorScheme, setColorScheme } = useColorScheme();
  const preference = useSettingsStore((s) => s.theme);
  const theme = colorScheme || 'light';

  // Apply the saved preference ("system" follows the phone's setting).
  useEffect(() => {
    setColorScheme(preference);
  }, [preference, setColorScheme]);

  return (
    <ThemeContext.Provider value={{ theme }}>
      <View style={themes[theme]} className="flex-1 bg-background-primary">
        {/* Status bar strip matches the app background, with icons readable on it. */}
        <StatusBar
          style={theme === 'dark' ? 'light' : 'dark'}
          backgroundColor={THEME_BG[theme]}
          translucent={false}
        />
        {children}
      </View>
    </ThemeContext.Provider>
  );
};
