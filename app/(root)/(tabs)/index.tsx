import { Exercise, PracticeListItem } from '@/components/shared/PracticeListItem';
import { DRILL_IDS, DRILL_LABELS, DrillId } from '@/constants/drills';
import { IconName } from '@/constants/icons';
import { useTheme } from '@/hooks/useTheme';
import usePracticeStore from '@/store/practice';
import { useRouter } from 'expo-router';

import React from 'react';
import { FlatList, SafeAreaView, Text, View } from 'react-native';

const DRILL_INFO: Record<DrillId, { description: string; icon: IconName }> = {
  articles: { description: 'der, die, das · ein, eine, kein', icon: 'Book' },
  adjectives: {
    description: '-e, -en, -em, -er, -es after der, ein or nothing',
    icon: 'Highlighter',
  },
  pronouns: { description: 'mich, mir · meinen, deinem, eurer', icon: 'Users' },
  phrases: { description: 'Put it together: mit dem alten Mann', icon: 'MessageSquareText' },
};

const HomeScreen = () => {
  const router = useRouter();
  const { colors } = useTheme();
  const progress = usePracticeStore.use.progress();

  const exercises: Exercise[] = DRILL_IDS.map((id) => ({
    id,
    path: id,
    title: DRILL_LABELS[id],
    description: DRILL_INFO[id].description,
    icon: DRILL_INFO[id].icon,
    progress: progress[id],
    color: colors['--color-primary-500'],
  }));

  const handleLessonPress = (lesson: Exercise) => {
    router.push({ pathname: '/practice/[drill]', params: { drill: lesson.path } });
  };

  return (
    <SafeAreaView className="flex-1 bg-background-primary ">
      <View className="items-center py-5 mt-5">
        <Text className="text-text-primary text-2xl font-rubik-bold">List of exercises:</Text>
      </View>
      <FlatList
        data={exercises}
        renderItem={({ item }) => <PracticeListItem item={item} onPress={handleLessonPress} />}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: 20, paddingVertical: 20 }}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
};

export default HomeScreen;
