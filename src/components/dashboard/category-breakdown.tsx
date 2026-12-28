import Ionicons from '@expo/vector-icons/Ionicons';
import { useTranslation } from 'react-i18next';
import { ScrollView, Text, View } from 'react-native';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/states';
import { percentageOfTotal } from '@/lib/finance/summary';
import { hexToRgba } from '@/lib/utils/color';
import { formatCurrency, formatPercent } from '@/lib/utils/format';
import type { MonthlySummary } from '@/types';

interface CategoryBreakdownProps {
  summary: MonthlySummary;
}

export const CategoryBreakdownSkeleton = () => (
  <ScrollView
    horizontal
    showsHorizontalScrollIndicator={false}
    className="flex-grow-0"
    contentContainerClassName="items-stretch gap-3 px-5"
  >
    {[0, 1, 2].map((key) => (
      <View
        key={key}
        className="w-36 rounded-[1.5rem] border border-brand-100 bg-brand-50 p-4 dark:border-slate-800 dark:bg-slate-900"
      >
        <Skeleton className="h-9 w-9 rounded-2xl" />
        <Skeleton className="mt-6 h-3 w-20" />
        <Skeleton className="mt-2 h-4 w-24" />
      </View>
    ))}
  </ScrollView>
);

export const CategoryBreakdown = ({ summary }: CategoryBreakdownProps) => {
  const { t } = useTranslation();
  if (summary.totalExpenses === 0) {
    return (
      <Card className="mx-5">
        <EmptyState
          icon="pie-chart-outline"
          title={t('breakdown.emptyTitle')}
          description={t('breakdown.emptyDescription')}
        />
      </Card>
    );
  }

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      className="flex-grow-0"
      contentContainerClassName="items-stretch gap-3 px-5"
    >
      <View className="w-36 justify-between rounded-[1.5rem] bg-brand-500 p-4 dark:bg-slate-800">
        <View className="h-9 w-9 items-center justify-center rounded-2xl bg-white/15">
          <Ionicons name="pie-chart-outline" size={18} color="#FFFFFF" />
        </View>
        <View className="mt-5">
          <Text className="text-[10px] font-bold tracking-[0.08em] text-brand-50/75 uppercase">
            {t('breakdown.totalOut')}
          </Text>
          <Text className="mt-1 text-base font-extrabold text-white">
            {formatCurrency(summary.totalExpenses)}
          </Text>
        </View>
      </View>

      {summary.expensesByCategory.map((entry) => {
        const ratio = percentageOfTotal(entry.amount, summary.totalExpenses);
        return (
          <View
            key={entry.categoryId}
            className="w-36 justify-between rounded-[1.5rem] border border-brand-100 p-4 dark:border-slate-800"
            style={{ backgroundColor: hexToRgba(entry.categoryColor, 0.14) }}
          >
            <View className="flex-row items-center justify-between">
              <View
                className="h-9 w-9 items-center justify-center rounded-2xl"
                style={{ backgroundColor: entry.categoryColor }}
              >
                <Ionicons name="pricetag-outline" size={16} color="#FFFFFF" />
              </View>
              <Text className="text-[11px] font-bold text-brand-500 dark:text-brand-50">
                {formatPercent(ratio)}
              </Text>
            </View>
            <View className="mt-5">
              <Text
                numberOfLines={1}
                className="text-xs font-semibold text-brand-500/75 dark:text-brand-50/75"
              >
                {entry.categoryName}
              </Text>
              <Text className="mt-1 text-[15px] font-extrabold text-brand-500 dark:text-brand-50">
                {formatCurrency(entry.amount)}
              </Text>
            </View>
          </View>
        );
      })}
    </ScrollView>
  );
};
