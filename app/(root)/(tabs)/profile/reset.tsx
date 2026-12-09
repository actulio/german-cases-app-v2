import { DRILL_IDS, DRILL_LABELS, DrillId } from '@/constants/drills/types';
import useAttemptsStore from '@/store/attempts';
import usePracticeStore from '@/store/practice';
import * as Haptics from 'expo-haptics';
import React from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';

const confirm = (title: string, message: string, onConfirm: () => void, action = 'Reset') =>
  Alert.alert(
    title,
    message,
    [
      { text: 'Cancel', style: 'cancel' },
      {
        text: action,
        style: 'destructive',
        onPress: () => {
          onConfirm();
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        },
      },
    ],
    { cancelable: true },
  );

const SmallButton = ({
  label,
  a11yLabel,
  disabled,
  onPress,
}: {
  label: string;
  a11yLabel: string;
  disabled?: boolean;
  onPress: () => void;
}) => (
  <Pressable
    onPress={onPress}
    disabled={disabled}
    accessibilityRole="button"
    accessibilityLabel={a11yLabel}
    accessibilityState={{ disabled }}
    className={`px-3 py-2 rounded-xl border border-background-tertiary active:opacity-60 ${disabled ? 'opacity-40' : ''}`}
  >
    <Text className="font-rubik-medium text-sm text-text-primary">{label}</Text>
  </Pressable>
);

const ResetScreen = () => {
  const progress = usePracticeStore.use.progress();
  const restart = usePracticeStore.use.restart();
  const reset = usePracticeStore.use.reset();
  const attempts = useAttemptsStore.use.attempts();
  const clearStats = useAttemptsStore.use.clear();

  const resetDrill = (id: DrillId, best: boolean) => {
    const name = DRILL_LABELS[id];
    if (best)
      confirm(
        `Reset ${name}?`,
        'Sets both the current streak and the best streak to 0. Stats are kept.',
        () => reset(id),
      );
    else
      confirm(`Reset ${name} streak?`, 'Sets the current streak to 0. Your best stays.', () =>
        restart(id),
      );
  };

  return (
    <ScrollView className="flex-1 bg-background-primary" contentContainerClassName="p-5 pb-10">
      <Text accessibilityRole="header" className="font-rubik-bold text-lg text-text-primary mb-2">
        Streaks
      </Text>
      <View className="rounded-2xl bg-background-secondary">
        {DRILL_IDS.map((id, i) => {
          const p = progress[id];
          return (
            <View
              key={id}
              className={`flex-row items-center p-4 ${i ? 'border-t border-background-tertiary' : ''}`}
            >
              <View className="flex-1">
                <Text className="font-rubik-medium text-text-primary">{DRILL_LABELS[id]}</Text>
                <Text className="font-rubik text-sm text-text-inactive">
                  Streak {p.current} · best {p.max}
                </Text>
              </View>
              <View className="flex-row gap-2">
                <SmallButton
                  label="Streak"
                  a11yLabel={`Reset ${DRILL_LABELS[id]} current streak`}
                  disabled={p.current === 0}
                  onPress={() => resetDrill(id, false)}
                />
                <SmallButton
                  label="All"
                  a11yLabel={`Reset ${DRILL_LABELS[id]} streak and best`}
                  disabled={p.max === 0 && p.current === 0}
                  onPress={() => resetDrill(id, true)}
                />
              </View>
            </View>
          );
        })}
      </View>

      <Text
        accessibilityRole="header"
        className="font-rubik-bold text-lg text-text-primary mt-8 mb-2"
      >
        Stats
      </Text>
      <View className="rounded-2xl bg-background-secondary p-4">
        <Text className="font-rubik text-text-inactive mb-3">
          {attempts.length} answers recorded. Clearing them empties the Stats tab; streaks are kept.
        </Text>
        <Pressable
          disabled={attempts.length === 0}
          onPress={() =>
            confirm(
              'Clear all stats?',
              `Deletes ${attempts.length} recorded answers. This can’t be undone.`,
              clearStats,
              'Clear',
            )
          }
          accessibilityRole="button"
          accessibilityState={{ disabled: attempts.length === 0 }}
          className={`self-start px-4 py-3 rounded-xl bg-error-500 active:opacity-80 ${attempts.length === 0 ? 'opacity-40' : ''}`}
        >
          <Text className="font-rubik-bold text-text-active">Clear stats</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
};

export default ResetScreen;
