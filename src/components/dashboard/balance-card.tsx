import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, Text, View } from 'react-native';
import { Skeleton } from '@/components/ui/skeleton';
import { useIsDarkMode } from '@/hooks/use-theme';
import { percentageOfTotal } from '@/lib/finance/summary';
import { getIconColors } from '@/lib/theme';
import { formatCurrency, formatPercent } from '@/lib/utils/format';

interface BalanceCardProps {
  balance: number;
  totalIncome: number;
  totalExpenses: number;
  periodName: string | null;
  allPeriodsBalance?: number;
  allPeriodsLoading?: boolean;
}

export const BalanceCardSkeleton = () => (
  <View className="mx-5">
    <View className="flex-row items-center justify-between">
      <Skeleton className="h-3 w-32" />
      <Skeleton className="h-10 w-10 rounded-2xl" />
    </View>
    <Skeleton className="mt-3 h-9 w-48" />
    <View className="mt-5 flex-row gap-5">
      {[0, 1].map((key) => (
        <View key={key} className="flex-1 gap-2">
          <Skeleton className="h-2.5 w-16" />
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-5 w-12 rounded-full" />
        </View>
      ))}
    </View>
    <View className="mt-5 flex-row items-center justify-between border-t border-brand-100 pt-3 dark:border-slate-800">
      <Skeleton className="h-3 w-28" />
      <Skeleton className="h-4 w-24" />
    </View>
  </View>
);

export const BalanceCard = ({
  balance,
  totalIncome,
  totalExpenses,
  periodName,
  allPeriodsBalance,
  allPeriodsLoading = false,
}: BalanceCardProps) => {
  const [hidden, setHidden] = useState(true);
  const colors = getIconColors(useIsDarkMode());
  const { t } = useTranslation();
  const isNegative = balance < 0;
  const totalFlow = totalIncome + totalExpenses;
  const incomeShare = totalFlow === 0 ? 0 : percentageOfTotal(totalIncome, totalFlow);
  const expenseShare = totalFlow === 0 ? 0 : percentageOfTotal(totalExpenses, totalFlow);
  const balanceText = hidden ? '••••••' : formatCurrency(balance);

  return (
    <View className="mx-5">
      <View className="flex-row items-start justify-between gap-3">
        <View className="flex-1">
          <Text className="text-[11px] font-semibold tracking-[0.06em] text-slate-500 uppercase dark:text-slate-400">
            {t('balance.remaining')} {periodName ? `· ${periodName}` : ''}
          </Text>
          <View className="mt-2 flex-row items-center gap-2">
            <Text
              numberOfLines={1}
              className={`flex-shrink text-[34px] font-extrabold tracking-tight ${
                isNegative ? 'text-expense' : 'text-brand-500 dark:text-brand-50'
              }`}
            >
              {balanceText}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={hidden ? t('balance.show') : t('balance.hide')}
              onPress={() => setHidden((previous) => !previous)}
              hitSlop={6}
              className="h-10 w-10 items-center justify-center rounded-2xl bg-brand-50 active:bg-brand-100 dark:bg-slate-900"
            >
              <Ionicons
                name={hidden ? 'eye-off-outline' : 'eye-outline'}
                size={19}
                color={colors.active}
              />
            </Pressable>
          </View>
        </View>
      </View>

      <View className="mt-5 flex-row gap-5">
        <View className="flex-1">
          <Text className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {t('balance.income')}
          </Text>
          <Text className="mt-1 text-[17px] font-extrabold tracking-tight text-brand-500 dark:text-brand-50">
            {formatCurrency(totalIncome)}
          </Text>
          <View className="mt-2 self-start rounded-full bg-emerald-50 px-2 py-0.5 dark:bg-emerald-500/15">
            <Text className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
              {formatPercent(incomeShare)}
            </Text>
          </View>
        </View>
        <View className="flex-1">
          <Text className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {t('balance.expense')}
          </Text>
          <Text className="mt-1 text-[17px] font-extrabold tracking-tight text-brand-500 dark:text-brand-50">
            {formatCurrency(totalExpenses)}
          </Text>
          <View className="mt-2 self-start rounded-full bg-red-50 px-2 py-0.5 dark:bg-red-500/15">
            <Text className="text-[10px] font-bold text-red-600 dark:text-red-300">
              {formatPercent(expenseShare)}
            </Text>
          </View>
        </View>
      </View>

      <View className="mt-5 flex-row items-center justify-between border-t border-brand-100 pt-3 dark:border-slate-800">
        <Text className="text-[10px] font-bold tracking-[0.12em] text-slate-500 uppercase dark:text-slate-400">
          {t('balance.totalAllPeriods')}
        </Text>
        {allPeriodsLoading ? (
          <View className="h-4 w-24 rounded-md bg-brand-50 dark:bg-slate-800" />
        ) : (
          <Text className="text-sm font-extrabold text-brand-500 dark:text-brand-50">
            {allPeriodsBalance === undefined ? '—' : formatCurrency(allPeriodsBalance)}
          </Text>
        )}
      </View>
    </View>
  );
};
