import { IconName, Icons } from '@/constants/icons';
import { Pressable, Text, View } from 'react-native';
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

export type Exercise = {
  id: string;
  path: string;
  title: string;
  description: string;
  progress: { current: number; max: number };
  icon: IconName;
  color: string;
};

type PracticeListItemProps = {
  item: Exercise;
  index: number;
  onPress: (exercise: Exercise) => void;
};

export const PracticeListItem = ({ item, index, onPress }: PracticeListItemProps) => {
  const { progress } = item;
  const Icon = Icons[item.icon];
  const scale = useSharedValue(1);
  const pressStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const ratio = progress.max ? progress.current / progress.max : 0;

  return (
    <Animated.View
      entering={FadeInDown.delay(80 + index * 70)
        .springify()
        .damping(18)
        .stiffness(100)
        .mass(1)}
    >
      <Animated.View style={pressStyle}>
        <Pressable
          className="flex flex-row items-center p-4 rounded-3xl mb-4"
          style={{ backgroundColor: item.color }}
          onPress={() => onPress(item)}
          onPressIn={() => (scale.value = withTiming(0.97, { duration: 90 }))}
          onPressOut={() => (scale.value = withSpring(1, { damping: 14, stiffness: 100, mass: 1 }))}
          accessibilityRole="button"
          accessibilityLabel={`${item.title}. ${item.description}. Streak ${progress.current} of best ${progress.max}`}
        >
          <View className="mr-3 justify-center items-center rounded-full w-[60px] h-[60px] bg-white/30">
            <Icon size={30} className="text-text-active" />
          </View>

          <View className="flex-1 gap-1">
            <Text className="text-xl font-rubik-bold mb-1 text-text-active">{item.title}</Text>
            <Text className="text-md font-rubik-medium text-secondary-300 mb-2">
              {item.description}
            </Text>
            <View className="h-1 rounded-full overflow-hidden bg-text-inactive">
              <View
                className="h-full bg-success-300 rounded-full"
                style={{ width: `${ratio * 100}%` }}
              />
            </View>
          </View>

          <View className="px-3 py-2 ml-3 rounded-2xl bg-text-active">
            <Text className="font-rubik-bold text-success-700">
              {progress.max === 0 ? 'Start' : 'Continue'}
            </Text>
          </View>
        </Pressable>
      </Animated.View>
    </Animated.View>
  );
};
