import { useTheme } from '@/hooks/useTheme';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { useMemo } from 'react';

export default function AppLayout() {
  const { colors, isDark } = useTheme();

  // Give React Navigation the app's colors, so no navigator falls back to its light defaults
  // (that default background is what flashes between screens).
  const navTheme = useMemo(() => {
    const base = isDark ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        background: colors['--color-background-primary'],
        card: colors['--color-tabbar'],
        border: 'transparent',
      },
    };
  }, [isDark, colors]);

  return (
    <ThemeProvider value={navTheme}>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors['--color-background-primary'] },
        }}
      >
        <Stack.Screen name="(tabs)" />
        {/* Draws its own header (back + streak bar), so no native title can flash on Android. */}
        <Stack.Screen name="practice/[drill]" options={{ animation: 'slide_from_right' }} />
      </Stack>
    </ThemeProvider>
  );
}
