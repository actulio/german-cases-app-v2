import ProgressHeader from '@/components/shared/ProgressHeader';
import { useTheme } from '@/hooks/useTheme';
import { Stack } from 'expo-router';

export default function AppLayout() {
  const { colors } = useTheme();

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors['--color-background-primary'] },
        headerShadowVisible: false,
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen
        name="(exercises)/articles/[id]" // FIXME: this name flashes going back on Android
        options={{
          headerTitle: () => <ProgressHeader />,
          headerTintColor: colors['--color-primary-300'],
          contentStyle: { borderBottomWidth: 0 },
        }}
      />
    </Stack>
  );
}
