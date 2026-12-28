import Ionicons from '@expo/vector-icons/Ionicons';
import { useTranslation } from 'react-i18next';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { ReactNode } from 'react';

interface AppHeaderProps {
  title: string;
  subtitle?: string;
  right?: ReactNode;
  onBack?: () => void;
}

export const AppHeader = ({ title, subtitle, right, onBack }: AppHeaderProps) => {
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();

  return (
    <View
      className="relative overflow-hidden bg-brand-500 pb-10 dark:bg-brand-600"
      style={{ paddingTop: insets.top + 12 }}
    >
      <View
        pointerEvents="none"
        className="absolute -right-14 -top-16 h-44 w-44 rounded-full bg-accent"
      />
      <View
        pointerEvents="none"
        className="absolute -left-24 top-4 h-36 w-64 -rotate-12 rounded-[2rem] bg-brand-50/10"
      />
      <View
        pointerEvents="none"
        className="absolute right-8 bottom-0 h-24 w-44 rotate-12 rounded-[1.75rem] bg-brand-50/5"
      />
      <View className="flex-row items-center gap-3 px-5">
        {onBack ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('ui.back')}
            onPress={onBack}
            hitSlop={8}
            className="h-11 w-11 items-center justify-center rounded-2xl border border-white/20 bg-white/15 active:bg-white/25"
          >
            <Ionicons name="chevron-back" size={21} color="#FFFFFF" />
          </Pressable>
        ) : null}
        <View className="flex-1">
          {subtitle ? (
            <Text className="mb-0.5 text-xs font-semibold text-brand-50/80">{subtitle}</Text>
          ) : null}
          <Text className="text-2xl font-extrabold tracking-tight text-white">{title}</Text>
        </View>
        {right}
      </View>
    </View>
  );
};
