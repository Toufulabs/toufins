import Ionicons from '@expo/vector-icons/Ionicons';
import { useTranslation } from 'react-i18next';
import { Pressable, Text, View } from 'react-native';
import type { Period } from '@/types';

interface PeriodItemProps {
  period: Period;
  onEdit: () => void;
  onDelete: () => void;
}

export const PeriodItem = ({ period, onEdit, onDelete }: PeriodItemProps) => {
  const { t } = useTranslation();

  return (
  <View className="flex-row items-center gap-3 border-b border-brand-100 py-3 dark:border-slate-800">
    <View className="h-11 w-11 items-center justify-center rounded-2xl bg-brand-50 dark:bg-slate-800">
      <Text className="text-sm font-extrabold text-brand-500 dark:text-brand-50">
        {period.sortOrder}
      </Text>
    </View>

    <Pressable accessibilityRole="button" onPress={onEdit} className="flex-1 active:opacity-70">
      <Text numberOfLines={1} className="text-[15px] font-bold text-brand-500 dark:text-brand-50">
        {period.name}
      </Text>
      <Text className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
        {t('period.grouping')}
      </Text>
    </Pressable>

    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('period.editA11y', { name: period.name })}
      onPress={onEdit}
      hitSlop={6}
      className="h-9 w-9 items-center justify-center rounded-xl bg-brand-50 dark:bg-slate-800"
    >
      <Ionicons name="pencil" size={15} color="#64748B" />
    </Pressable>

    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('period.deleteA11y', { name: period.name })}
      onPress={onDelete}
      hitSlop={6}
      className="h-9 w-9 items-center justify-center rounded-full bg-red-50 dark:bg-red-950/40"
    >
      <Ionicons name="trash-outline" size={15} color="#DC2626" />
    </Pressable>
  </View>
  );
};
