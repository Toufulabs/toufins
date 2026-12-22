import Ionicons from '@expo/vector-icons/Ionicons';
import { memo, useMemo } from 'react';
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
  <Card className="mx-5 px-3 py-2">
    <TransactionListSkeleton count={count} />
  </Card>
);

const RecentTransactionsBase = ({
  transactions,
  categories,
  onPressTransaction,
  onSeeAll,
  limit = 5,
}: RecentTransactionsProps) => {
  const colors = getIconColors(useIsDarkMode());
  const categoryById = useMemo(
    () => new Map(categories.map((category) => [category.id, category])),
    [categories],
  );
  const latest = useMemo(() => transactions.slice(0, limit), [limit, transactions]);

  if (transactions.length === 0) {
    return (
      <Card className="mx-5">
        <EmptyState
          icon="receipt-outline"
          title="Belum ada transaksi"
          description="Transaksi yang Anda catat akan muncul di sini."
        />
      </Card>
    );
  }

  return (
    <Card className="mx-5 px-3 py-2">
      {latest.map((transaction) => (
        <TransactionItem
          key={transaction.id}
          transaction={transaction}
          category={transaction.categoryId ? categoryById.get(transaction.categoryId) : undefined}
          onPress={onPressTransaction}
        />
      ))}

      <View className="mt-1 flex-row items-center justify-center gap-1 border-t border-slate-100 py-3 dark:border-slate-800">
        <Text
          accessibilityRole="button"
          onPress={onSeeAll}
          className="text-sm font-semibold text-brand-600 dark:text-brand-300"
        >
          Lihat semua transaksi
        </Text>
        <Ionicons name="arrow-forward" size={14} color={colors.active} />
      </View>
    </Card>
  );
};

export const RecentTransactions = memo(RecentTransactionsBase);
