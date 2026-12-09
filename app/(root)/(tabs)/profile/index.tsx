import { Icons } from '@/constants/icons';
import { useRouter } from 'expo-router';
import { ArrowRight, LucideIcon } from 'lucide-react-native';
import { SafeAreaView, ScrollView, Text, TouchableOpacity, View } from 'react-native';

interface SettingsItemProp {
  Icon: LucideIcon;
  title: string;
  onPress?: () => void;
  color?: string;
  showArrow?: boolean;
}

const SettingsItem = ({ Icon, title, onPress, color, showArrow = true }: SettingsItemProp) => (
  <TouchableOpacity onPress={onPress} className="flex flex-row items-center justify-between py-3 ">
    <View className="flex flex-row items-center gap-3">
      <Icon className={`${color || 'text-text-primary'} size-6`} />
      <Text className={`${color || 'text-text-primary'} text-md font-rubik-medium `}>{title}</Text>
    </View>

    {showArrow && <ArrowRight className={`${color || 'text-text-primary'} size-5`} />}
  </TouchableOpacity>
);

const Profile = () => {
  const router = useRouter();

  return (
    <SafeAreaView className="h-full bg-background-primary">
      <ScrollView showsVerticalScrollIndicator={false} contentContainerClassName="pb-32 px-7">
        <View className="flex flex-row items-center justify-between mt-5">
          <Text className="text-xl font-rubik-bold text-text-primary">Profile</Text>
          <Icons.Bell className="text-5 text-text-primary" />
        </View>

        <View className="flex flex-col mt-10">
          <SettingsItem Icon={Icons.Languages} title="App language" />
          <SettingsItem
            Icon={Icons.RotateCcw}
            title="Reset progress"
            onPress={() => router.push('/profile/reset')}
          />
        </View>

        <View className="flex flex-col mt-5 border-t border-text-primary pt-5 border-primary-200">
          <SettingsItem
            Icon={Icons.Palette}
            title="Theme"
            onPress={() => router.push('/profile/theme')}
          />
        </View>

      </ScrollView>
    </SafeAreaView>
  );
};

export default Profile;
