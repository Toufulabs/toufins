import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Animated, Easing, Pressable, Text, View } from 'react-native';
import { useKeyboardVisible } from '@/hooks/use-keyboard-visible';
import { CardShadow, TabBarBottomOffset, TabBarHeight } from '@/lib/theme';
import type { BottomTabBarProps } from 'expo-router/build/layouts/Tabs';

interface TabMeta {
  labelKey: 'tab.dashboard' | 'tab.transactions' | 'tab.categories' | 'tab.settings';
  icon: keyof typeof Ionicons.glyphMap;
  activeIcon: keyof typeof Ionicons.glyphMap;
}

const TAB_META: Record<string, TabMeta> = {
  dashboard: { labelKey: 'tab.dashboard', icon: 'grid-outline', activeIcon: 'grid' },
  transactions: {
    labelKey: 'tab.transactions',
    icon: 'receipt-outline',
    activeIcon: 'receipt',
  },
  categories: {
    labelKey: 'tab.categories',
    icon: 'pricetags-outline',
    activeIcon: 'pricetags',
  },
  settings: { labelKey: 'tab.settings', icon: 'settings-outline', activeIcon: 'settings' },
};

export const AppTabBar = ({ state, navigateToTab, insets }: BottomTabBarProps) => {
  const isKeyboardVisible = useKeyboardVisible();
  const { t } = useTranslation();
  const [progress] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.timing(progress, {
      toValue: isKeyboardVisible ? 1 : 0,
      duration: 180,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [isKeyboardVisible, progress]);

  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, TabBarHeight + 40],
  });

  return (
    <Animated.View
      pointerEvents={isKeyboardVisible ? 'none' : 'auto'}
      style={[
        CardShadow,
        {
          position: 'absolute',
          left: 16,
          right: 16,
          bottom: Math.max(insets.bottom, TabBarBottomOffset),
          height: TabBarHeight,
          transform: [{ translateY }],
        },
      ]}
    >
      <View className="h-full flex-row items-center rounded-[1.75rem] border border-brand-100 bg-white px-2 py-1.5 dark:border-slate-800 dark:bg-slate-900">
        {state.routes.map((route, index) => {
          const isFocused = state.index === index;
          const meta = TAB_META[route.name];
          const label = meta ? t(meta.labelKey) : route.name;
          const icon = meta?.icon ?? ('ellipse-outline' as const);
          const activeIcon = meta?.activeIcon ?? ('ellipse' as const);

          return (
            <Pressable
              key={route.key}
              accessibilityRole="button"
              accessibilityLabel={label}
              accessibilityState={{ selected: isFocused }}
              onPress={() => {
                if (!isFocused) navigateToTab(route.key);
              }}
              className={`flex-1 items-center justify-center gap-0.5 rounded-full py-1.5 ${
                isFocused ? 'bg-accent' : ''
              }`}
            >
              <Ionicons
                name={isFocused ? activeIcon : icon}
                size={18}
                color={isFocused ? '#172B4D' : '#64748B'}
              />
              <Text
                className={`text-[10px] ${
                  isFocused ? 'font-extrabold text-brand-900' : 'font-semibold text-slate-500'
                }`}
              >
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </Animated.View>
  );
};
