import { useTheme } from '@/hooks/useTheme';
import useSettingsStore from '@/store/settings';
import { useRouter } from 'expo-router';
import { ChevronRight, LucideIcon, Palette, RotateCcw } from 'lucide-react-native';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const THEME_LABEL = { light: 'Light', dark: 'Dark', system: 'System' } as const;

const SettingsItem = ({
  Icon,
  title,
  value,
  onPress,
}: {
  Icon: LucideIcon;
  title: string;
  value?: string;
  onPress: () => void;
}) => {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={value ? `${title}, ${value}` : title}
      className="flex-row items-center py-4 px-4 active:opacity-60"
    >
      <Icon size={22} color={colors['--color-text-primary']} />
      <Text className="flex-1 ml-3 text-base font-rubik-medium text-text-primary">{title}</Text>
      {value && <Text className="font-rubik text-text-inactive mr-1">{value}</Text>}
      <ChevronRight size={20} color={colors['--color-text-inactive']} />
    </Pressable>
  );
};

const Profile = () => {
  const router = useRouter();
  const theme = useSettingsStore((s) => s.theme);

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-background-primary">
      <ScrollView showsVerticalScrollIndicator={false} contentContainerClassName="pb-10 px-5">
        <Text
          accessibilityRole="header"
          className="font-rubik-bold text-3xl text-text-primary mt-6 mb-4"
        >
          Settings
        </Text>
        <View className="rounded-2xl bg-background-secondary overflow-hidden">
          <SettingsItem
            Icon={Palette}
            title="Theme"
            value={THEME_LABEL[theme]}
            onPress={() => router.push('/profile/theme')}
          />
          <View className="h-px mx-4 bg-background-tertiary" />
          <SettingsItem
            Icon={RotateCcw}
            title="Reset progress and stats"
            onPress={() => router.push('/profile/reset')}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default Profile;
