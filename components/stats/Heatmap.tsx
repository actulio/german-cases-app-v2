import { CASES, CaseOption, GENDERS, GenderOption } from '@/constants/drills/types';
import { useTheme } from '@/hooks/useTheme';
import { accuracy, Tally } from '@/utils/stats';
import React from 'react';
import { Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

const SHORT_GENDER: Record<GenderOption, string> = {
  masculine: 'Masc.',
  feminine: 'Fem.',
  neuter: 'Neut.',
  plural: 'Plural',
};
const SHORT_CASE: Record<CaseOption, string> = {
  nominative: 'Nom.',
  accusative: 'Acc.',
  dative: 'Dat.',
  genitive: 'Gen.',
};

/** Case × gender grid coloured by accuracy: green ≥ 85 %, peach ≥ 60 %, red below, grey when unanswered. */
const Heatmap = ({ data }: { data: Record<CaseOption, Record<GenderOption, Tally>> }) => {
  const { colors } = useTheme();

  const cellColors = (acc: number | null) => {
    if (acc === null)
      return { bg: colors['--color-background-tertiary'], fg: colors['--color-text-primary'] };
    if (acc >= 0.85) return { bg: colors['--color-success-500'], fg: '#FFFFFF' };
    if (acc >= 0.6) return { bg: colors['--color-secondary-300'], fg: '#1A1A1A' };
    return { bg: colors['--color-error-500'], fg: '#FFFFFF' };
  };

  return (
    <View className="gap-1.5">
      <View className="flex-row gap-1.5">
        <View className="w-12" />
        {GENDERS.map((g) => (
          <Text key={g} className="flex-1 text-center font-rubik-medium text-xs text-text-inactive">
            {SHORT_GENDER[g]}
          </Text>
        ))}
      </View>
      {CASES.map((c, row) => (
        <View key={c} className="flex-row gap-1.5 items-center">
          <Text className="w-12 font-rubik-medium text-xs text-text-inactive">{SHORT_CASE[c]}</Text>
          {GENDERS.map((g, col) => {
            const t = data[c][g];
            const acc = accuracy(t);
            const { bg, fg } = cellColors(acc);
            return (
              <Animated.View
                key={g}
                entering={FadeIn.delay((row * 4 + col) * 25).duration(250)}
                className="flex-1 h-12 rounded-lg items-center justify-center"
                style={{ backgroundColor: bg }}
                accessible
                accessibilityLabel={`${c} ${g}: ${acc === null ? 'no answers' : `${Math.round(acc * 100)} percent of ${t.n}`}`}
              >
                <Text className="font-rubik-bold text-sm" style={{ color: fg }}>
                  {acc === null ? '–' : `${Math.round(acc * 100)}%`}
                </Text>
                {t.n > 0 && (
                  <Text className="font-rubik text-[10px]" style={{ color: fg }}>
                    {t.n}×
                  </Text>
                )}
              </Animated.View>
            );
          })}
        </View>
      ))}
    </View>
  );
};

export default Heatmap;
