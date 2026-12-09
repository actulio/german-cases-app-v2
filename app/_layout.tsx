import { useHydrated } from '@/hooks/useHydrated';
import { isExpoGo } from '@/lib/env';
import { ThemeProvider } from '@/providers/ThemeProvider';
import useAttemptsStore from '@/store/attempts';
import usePracticeStore from '@/store/practice';
import useSettingsStore from '@/store/settings';
import { useFonts } from 'expo-font';
import { Slot, SplashScreen } from 'expo-router';
import { useEffect } from 'react';
import './global.css';

// Keep the splash up until fonts and saved progress are ready (no flash of empty progress).
SplashScreen.preventAutoHideAsync();

const RUNTIME_FONTS = {
  'Rubik-Bold': require('../assets/fonts/Rubik-Bold.ttf'),
  'Rubik-ExtraBold': require('../assets/fonts/Rubik-ExtraBold.ttf'),
  'Rubik-Medium': require('../assets/fonts/Rubik-Medium.ttf'),
  'Rubik-Regular': require('../assets/fonts/Rubik-Regular.ttf'),
  'Rubik-SemiBold': require('../assets/fonts/Rubik-SemiBold.ttf'),
  'Rubik-Light': require('../assets/fonts/Rubik-Light.ttf'),
};

export default function RootLayout() {
  // The dev build embeds the fonts (expo-font plugin in app.json); only Expo Go loads them at runtime.
  const [fontsLoaded] = useFonts(isExpoGo ? RUNTIME_FONTS : {});
  const hydrated = useHydrated([usePracticeStore, useSettingsStore, useAttemptsStore]);
  const ready = fontsLoaded && hydrated;

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  return (
    <ThemeProvider>
      <Slot />
    </ThemeProvider>
  );
}
