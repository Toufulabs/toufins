import Ionicons from '@expo/vector-icons/Ionicons';
import { memo } from 'react';
import { Pressable, Text, View } from 'react-native';
import type { Period } from '@/types';

interface PeriodItemProps {
  period: Period;
  canDelete?: boolean;
  isDeleting?: boolean;
  onEdit: (period: Period) => void;
  onDelete: (period: Period) => void;
}

const PeriodItemBase = ({
  period,
  canDelete = false,
  isDeleting = false,
  onEdit,
  onDelete,
}: PeriodItemProps) => (
  <View className="flex-row items-center gap-3 border-b border-brand-100 py-3 dark:border-slate-800">
    <View className="h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-50 dark:bg-slate-800">
      <Text className="text-sm font-extrabold text-brand-500 dark:text-brand-50">
        {period.sortOrder}
      </Text>
    </View>

    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Edit ${period.name}`}
      onPress={() => onEdit(period)}
      className="min-w-0 flex-1 active:opacity-70"
    >
      <Text numberOfLines={1} className="text-[15px] font-bold text-brand-500 dark:text-brand-50">
        {period.name}
      </Text>
      <Text className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
        Mengelompokkan transaksi
      </Text>
    </Pressable>

    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Ubah ${period.name}`}
      onPress={() => onEdit(period)}
      hitSlop={6}
      className="h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 active:bg-brand-100 dark:bg-slate-800 dark:active:bg-slate-700"
    >
      <Ionicons name="pencil" size={15} color="#64748B" />
    </Pressable>

    {canDelete ? (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Hapus ${period.name}`}
        accessibilityState={{ disabled: isDeleting, busy: isDeleting }}
        disabled={isDeleting}
        onPress={() => onDelete(period)}
        hitSlop={6}
        className={`h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-50 active:bg-red-100 dark:bg-red-950/40 dark:active:bg-red-950/70 ${
          isDeleting ? 'opacity-50' : ''
        }`}
      >
        <Ionicons name="trash-outline" size={15} color="#DC2626" />
      </Pressable>
    ) : null}
  </View>
);

export const PeriodItem = memo(PeriodItemBase);
