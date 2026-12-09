import useSettingsStore from '@/store/settings';
import { themes } from '@/utils/color-theme';
import { useColorScheme } from 'nativewind';
import React, { createContext, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';

interface ThemeProviderProps {
  children: React.ReactNode;
}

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
        {/* Edge-to-edge: the app background shows under the status bar; icons stay readable on it. */}
        <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />
        {children}
      </View>
    </ThemeContext.Provider>
  );
};
