import { useTheme } from '@/hooks/useTheme';
import { Stack } from 'expo-router';

export default function AppLayout() {
  const { colors } = useTheme();

  return (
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
  );
}
