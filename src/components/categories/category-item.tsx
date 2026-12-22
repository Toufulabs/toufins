import Ionicons from '@expo/vector-icons/Ionicons';
import { memo } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Badge } from '@/components/ui/badge';
import { hexToRgba } from '@/lib/utils/color';
import type { Category } from '@/types';

interface CategoryItemProps {
  category: Category;
  canDelete?: boolean;
  isDeleting?: boolean;
  onEdit: (category: Category) => void;
  onDelete: (category: Category) => void;
}

const CategoryItemBase = ({
  category,
  canDelete = false,
  isDeleting = false,
  onEdit,
  onDelete,
}: CategoryItemProps) => {
  const isIncome = category.type === 'income';
  const accent = isIncome ? '#16A34A' : category.color;

  return (
    <View className="min-h-[68px] flex-row items-center gap-3 py-3">
      <View
        className="h-11 w-11 shrink-0 items-center justify-center rounded-2xl"
        style={{ backgroundColor: hexToRgba(accent, 0.14) }}
      >
        <Text className="text-base font-bold" style={{ color: accent }}>
          {category.name.charAt(0).toUpperCase()}
        </Text>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Edit ${category.name}`}
        onPress={() => onEdit(category)}
        className="min-w-0 flex-1 py-1 active:opacity-70"
      >
        <View className="flex-row items-center gap-2">
          <Text
            numberOfLines={1}
            className="shrink text-[15px] font-semibold text-slate-900 dark:text-slate-100"
          >
            {category.name}
          </Text>
          {category.isSystem ? <Badge label="Bawaan" tone="neutral" /> : null}
        </View>
        <Text className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          {isIncome ? 'Pemasukan' : 'Pengeluaran'}
        </Text>
      </Pressable>

      <View className="shrink-0 flex-row items-center gap-2">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Ubah ${category.name}`}
          onPress={() => onEdit(category)}
          hitSlop={4}
          className="h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 active:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:active:bg-slate-700"
        >
          <Ionicons name="pencil-outline" size={17} color="#475569" />
        </Pressable>

        {canDelete ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Hapus ${category.name}`}
            accessibilityState={{ disabled: isDeleting, busy: isDeleting }}
            disabled={isDeleting}
            onPress={() => onDelete(category)}
            hitSlop={4}
            className={`h-10 w-10 items-center justify-center rounded-xl border border-red-200 bg-red-50 active:bg-red-100 dark:border-red-900/60 dark:bg-red-950/40 dark:active:bg-red-950/70 ${
              isDeleting ? 'opacity-50' : ''
            }`}
          >
            <Ionicons name="trash-outline" size={17} color="#DC2626" />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
};

export const CategoryItem = memo(CategoryItemBase);
