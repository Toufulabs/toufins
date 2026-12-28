import Ionicons from '@expo/vector-icons/Ionicons';
import { useTranslation } from 'react-i18next';
import { Pressable, Text, View } from 'react-native';
import { Badge } from '@/components/ui/badge';
import { hexToRgba } from '@/lib/utils/color';
import type { Category } from '@/types';

interface CategoryItemProps {
  category: Category;
  onEdit: () => void;
  onDelete: () => void;
}

export const CategoryItem = ({ category, onEdit, onDelete }: CategoryItemProps) => {
  const { t } = useTranslation();
  const isIncome = category.type === 'income';
  const accent = isIncome ? '#16A34A' : category.color;

  return (
    <View className="flex-row items-center gap-3 border-b border-brand-100 py-3 dark:border-slate-800">
      <View
        className="h-11 w-11 items-center justify-center rounded-2xl"
        style={{ backgroundColor: hexToRgba(accent, 0.14) }}
      >
        <Text className="text-base font-bold" style={{ color: accent }}>
          {category.name.charAt(0).toUpperCase()}
        </Text>
      </View>

      <Pressable accessibilityRole="button" onPress={onEdit} className="flex-1 active:opacity-70">
        <Text numberOfLines={1} className="text-[15px] font-bold text-brand-500 dark:text-brand-50">
          {category.name}
        </Text>
        <View className="mt-1 flex-row items-center gap-2">
          <Text className="text-xs text-slate-500 dark:text-slate-400">
            {isIncome ? t('transaction.typeIncome') : t('transaction.typeExpense')}
          </Text>
          {category.isSystem ? <Badge label={t('category.systemBadge')} tone="neutral" /> : null}
        </View>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('category.editA11y', { name: category.name })}
        onPress={onEdit}
        hitSlop={6}
        className="h-9 w-9 items-center justify-center rounded-xl bg-brand-50 dark:bg-slate-800"
      >
        <Ionicons name="pencil" size={15} color="#475569" />
      </Pressable>

      {category.isSystem ? (
        <View className="h-9 w-9" />
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('category.deleteA11y', { name: category.name })}
          onPress={onDelete}
          hitSlop={6}
          className="h-9 w-9 items-center justify-center rounded-full bg-red-50 dark:bg-red-950/40"
        >
          <Ionicons name="trash-outline" size={15} color="#DC2626" />
        </Pressable>
      )}
    </View>
  );
};
