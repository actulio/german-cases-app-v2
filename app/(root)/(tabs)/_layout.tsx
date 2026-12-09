import { useTheme } from '@/hooks/useTheme';
import { Tabs } from 'expo-router';
import { BookOpen, ChartNoAxesColumn, Dumbbell, Settings } from 'lucide-react-native';
import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

const icons = {
  practice: Dumbbell,
  learn: BookOpen,
  stats: ChartNoAxesColumn,
  profile: Settings,
};

const TabIcon = ({
  focused,
  iconName,
  title,
}: {
  focused: boolean;
  iconName: keyof typeof icons;
  title: string;
}) => {
  const Icon = icons[iconName];
  const { colors, isDark } = useTheme();
  // Light purple reads on the dark bar; the deeper one on white.
  const active = colors[isDark ? '--color-primary-300' : '--color-primary-500'];
  const focus = useSharedValue(focused ? 1 : 0);

  useEffect(() => {
    focus.value = withTiming(focused ? 1 : 0, { duration: 220, easing: Easing.out(Easing.cubic) });
  }, [focused, focus]);

  // Same icon size always; it lifts a little and the label fades in, so nothing jumps.
  const iconStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: -3 * focus.value }, { scale: 1 + 0.08 * focus.value }],
  }));
  const labelStyle = useAnimatedStyle(() => ({
    opacity: focus.value,
    transform: [{ translateY: 4 * (1 - focus.value) }],
  }));

  return (
    <View className="flex-1 mt-3 items-center" accessibilityLabel={title}>
      <Animated.View style={iconStyle}>
        {/* Active icon gets a soft fill so the selected tab reads at a glance. */}
        <Icon
          size={22}
          color={focused ? active : colors['--color-text-inactive']}
          fill={focused ? active : 'transparent'}
          fillOpacity={focused ? 0.25 : 0}
        />
      </Animated.View>
      <Animated.Text
        numberOfLines={1}
        style={[{ color: active }, labelStyle]}
        className="font-rubik-medium text-xs w-full text-center"
      >
        {title}
      </Animated.Text>
    </View>
  );
};

const TabsLayout = () => {
  const { colors } = useTheme();

  return (
    <Tabs
      screenOptions={{
        tabBarShowLabel: false,
        // Scenes are painted with the app background; without this the 'shift' animation
        // shows React Navigation's default light background between tabs (white flash).
        sceneStyle: { backgroundColor: colors['--color-background-primary'] },
        tabBarStyle: {
          backgroundColor: colors['--color-tabbar'],
          borderTopWidth: 0,
          elevation: 0,
          shadowOpacity: 0,
          minHeight: 70,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Practice',
          headerShown: false,
          animation: 'shift',
          tabBarHideOnKeyboard: true,
          tabBarIcon: ({ focused }) => (
            <TabIcon focused={focused} iconName="practice" title="Practice" />
          ),
        }}
      />
      <Tabs.Screen
        name="learn"
        options={{
          title: 'Learn',
          headerShown: false,
          animation: 'shift',
          tabBarHideOnKeyboard: true,
          tabBarIcon: ({ focused }) => <TabIcon focused={focused} iconName="learn" title="Learn" />,
        }}
      />
      <Tabs.Screen
        name="stats"
        options={{
          title: 'Stats',
          headerShown: false,
          animation: 'shift',
          tabBarHideOnKeyboard: true,
          tabBarIcon: ({ focused }) => <TabIcon focused={focused} iconName="stats" title="Stats" />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Settings',
          headerShown: false,
          animation: 'shift',
          tabBarHideOnKeyboard: true,
          tabBarIcon: ({ focused }) => (
            <TabIcon focused={focused} iconName="profile" title="Settings" />
          ),
        }}
      />
    </Tabs>
  );
};

export default TabsLayout;
