import Ionicons from '@expo/vector-icons/Ionicons';
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';
import { TransactionItem } from '@/components/transactions/transaction-item';
import { TransactionListSkeleton } from '@/components/transactions/transaction-list-skeleton';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/states';
import { useIsDarkMode } from '@/hooks/use-theme';
import { getIconColors } from '@/lib/theme';
import type { Category, Transaction } from '@/types';

interface RecentTransactionsProps {
  transactions: Transaction[];
  categories: Category[];
  onPressTransaction: (transaction: Transaction) => void;
  onSeeAll: () => void;
  limit?: number;
}

export const RecentTransactionsSkeleton = ({ count = 4 }: { count?: number }) => (
  <View className="mx-5">
    <TransactionListSkeleton count={count} />
  </View>
);

export const RecentTransactions = ({
  transactions,
  categories,
  onPressTransaction,
  onSeeAll,
  limit = 5,
}: RecentTransactionsProps) => {
  const { t } = useTranslation();
  const colors = getIconColors(useIsDarkMode());

  if (transactions.length === 0) {
    return (
      <Card className="mx-5">
        <EmptyState
          icon="receipt-outline"
          title={t('recent.emptyTitle')}
          description={t('recent.emptyDescription')}
        />
      </Card>
    );
  }

  const categoryById = new Map(categories.map((category) => [category.id, category]));
  const latest = transactions.slice(0, limit);

  return (
    <View className="mx-5">
      {latest.map((transaction) => (
        <TransactionItem
          key={transaction.id}
          transaction={transaction}
          category={transaction.categoryId ? categoryById.get(transaction.categoryId) : undefined}
          onPress={() => onPressTransaction(transaction)}
        />
      ))}

      <View className="mt-1 flex-row items-center justify-center gap-1 border-t border-brand-100 py-3 dark:border-slate-800">
        <Text
          accessibilityRole="button"
          onPress={onSeeAll}
          className="text-sm font-bold text-accent-700 dark:text-accent-300"
        >
          {t('recent.seeAll')}
        </Text>
        <Ionicons name="arrow-forward" size={14} color={colors.accent} />
      </View>
    </View>
  );
};
