import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, Pressable, ScrollView, View } from 'react-native';
import { TransactionItem } from '@/components/transactions/transaction-item';
import { TransactionListSkeleton } from '@/components/transactions/transaction-list-skeleton';
import { AppHeader } from '@/components/ui/app-header';
import { IconButton } from '@/components/ui/button';
import { Fab } from '@/components/ui/fab';
import { FilterChip } from '@/components/ui/filter-chip';
import { OptionSheet } from '@/components/ui/option-sheet';
import { EmptyState, ErrorState } from '@/components/ui/states';
import { TextField } from '@/components/ui/text-field';
import { useCategories } from '@/hooks/use-categories';
import { usePeriods } from '@/hooks/use-periods';
import { useInfiniteTransactions } from '@/hooks/use-transactions';
import { formatCurrency } from '@/lib/utils/format';
import type { Transaction, TransactionType } from '@/types';

type ActiveSheet = 'period' | 'category' | 'type' | null;

const TransactionsScreen = () => {
  const router = useRouter();
  const { t } = useTranslation();
  const periodsQuery = usePeriods();
  const categoriesQuery = useCategories();

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [periodId, setPeriodId] = useState<string | null>(null);
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [type, setType] = useState<TransactionType | null>(null);
  const [ascending, setAscending] = useState(false);
  const [activeSheet, setActiveSheet] = useState<ActiveSheet>(null);

  useEffect(() => {
    const timeout = setTimeout(() => setDebouncedSearch(search), 350);
    return () => clearTimeout(timeout);
  }, [search]);

  const filter = useMemo(
    () => ({ periodId, categoryId, type, search: debouncedSearch, ascending }),
    [periodId, categoryId, type, debouncedSearch, ascending],
  );

  const transactionsQuery = useInfiniteTransactions(filter);
  const transactions = useMemo(
    () => transactionsQuery.data?.pages.flatMap((page) => page.items) ?? [],
    [transactionsQuery.data],
  );
  const categories = categoriesQuery.data ?? [];
  const periods = periodsQuery.data ?? [];
  const categoryById = new Map(categories.map((category) => [category.id, category]));

  const totalAmount = transactions.reduce(
    (sum, transaction) =>
      sum + (transaction.type === 'income' ? transaction.amount : -transaction.amount),
    0,
  );

  const periodLabel =
    periods.find((period) => period.id === periodId)?.name ?? t('transaction.periodLabel');
  const categoryLabel =
    categories.find((category) => category.id === categoryId)?.name ?? t('transaction.categoryLabel');
  const typeLabel = type
    ? type === 'income'
      ? t('transaction.typeIncome')
      : t('transaction.typeExpense')
    : t('transaction.typeLabel');

  const openTransaction = (transaction: Transaction) =>
    router.push({ pathname: '/transaction/[id]', params: { id: transaction.id } });

  return (
    <View className="flex-1 bg-brand-500 dark:bg-slate-950">
      <AppHeader
        title={t('transactions.title')}
        subtitle={
          transactionsQuery.isLoading
            ? t('transactions.loading')
            : t('transactions.count', {
                count: transactions.length,
                amount: formatCurrency(totalAmount),
              })
        }
        right={
          <IconButton
            accessibilityLabel={t('transactions.sortDate')}
            onPress={() => setAscending((previous) => !previous)}
            icon={
              <Ionicons name={ascending ? 'arrow-up' : 'arrow-down'} size={19} color="#FFFFFF" />
            }
          />
        }
      />

      <View className="-mt-6 flex-1 overflow-hidden rounded-t-[2rem] bg-white dark:bg-slate-950">
        <View className="px-5 pt-10">
          <TextField
            value={search}
            onChangeText={setSearch}
            placeholder={t('transactions.searchPlaceholder')}
            leftAdornment={<Ionicons name="search" size={16} color="#94A3B8" />}
            rightAdornment={
              search.length > 0 ? (
                <Pressable accessibilityLabel={t('transactions.clearSearch')} onPress={() => setSearch('')}>
                  <Ionicons name="close-circle" size={16} color="#94A3B8" />
                </Pressable>
              ) : null
            }
          />
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          className="mt-3 flex-grow-0"
          contentContainerClassName="flex-row items-center gap-2 px-5"
        >
          <FilterChip
            icon="calendar-outline"
            label={periodLabel}
            isActive={Boolean(periodId)}
            onPress={() => setActiveSheet('period')}
          />
          <FilterChip
            icon="pricetag-outline"
            label={categoryLabel}
            isActive={Boolean(categoryId)}
            onPress={() => setActiveSheet('category')}
          />
          <FilterChip
            icon="swap-vertical"
            label={typeLabel}
            isActive={Boolean(type)}
            onPress={() => setActiveSheet('type')}
          />
        </ScrollView>

        <View className="mt-2 flex-1">
          {transactionsQuery.isLoading ? (
            <View className="px-5 pt-2">
              <TransactionListSkeleton count={7} />
            </View>
          ) : transactionsQuery.isError ? (
            <ErrorState
              message={t('transactions.loadError')}
              onRetry={() => void transactionsQuery.refetch()}
            />
          ) : (
            <FlatList
              testID="transactions-list"
              data={transactions}
              keyExtractor={(item) => item.id}
              contentContainerClassName="px-5 pb-48 pt-2"
              ItemSeparatorComponent={() => (
                <View className="h-px bg-brand-100 dark:bg-slate-800" />
              )}
              ListEmptyComponent={
                <EmptyState
                  icon="receipt-outline"
                  title={t('transactions.emptyTitle')}
                  description={t('transactions.emptyDescription')}
                />
              }
              renderItem={({ item }) => (
                <TransactionItem
                  transaction={item}
                  category={item.categoryId ? categoryById.get(item.categoryId) : undefined}
                  onPress={() => openTransaction(item)}
                />
              )}
              onRefresh={() => void transactionsQuery.refetch()}
              refreshing={transactionsQuery.isRefetching}
              onEndReached={() => {
                if (transactionsQuery.hasNextPage && !transactionsQuery.isFetchingNextPage) {
                  void transactionsQuery.fetchNextPage();
                }
              }}
              onEndReachedThreshold={0.5}
              ListFooterComponent={
                transactionsQuery.isFetchingNextPage ? (
                  <View className="pt-2">
                    <TransactionListSkeleton count={2} />
                  </View>
                ) : undefined
              }
            />
          )}
        </View>
      </View>

      <Fab
        accessibilityLabel={t('dashboard.addTransaction')}
        label={t('dashboard.fabTransaction')}
        onPress={() => router.push('/transaction/new')}
      />

      <OptionSheet
        visible={activeSheet === 'period'}
        title={t('transactions.filterPeriod')}
        options={[
          { value: null, label: t('transactions.allPeriods') },
          ...periods.map((period) => ({ value: period.id, label: period.name })),
        ]}
        selectedValue={periodId}
        onSelect={setPeriodId}
        onClose={() => setActiveSheet(null)}
      />

      <OptionSheet
        visible={activeSheet === 'category'}
        title={t('transactions.filterCategory')}
        options={[
          { value: null, label: t('transactions.allCategories') },
          ...categories.map((category) => ({ value: category.id, label: category.name })),
        ]}
        selectedValue={categoryId}
        onSelect={setCategoryId}
        onClose={() => setActiveSheet(null)}
      />

      <OptionSheet
        visible={activeSheet === 'type'}
        title={t('transactions.filterType')}
        options={[
          { value: null, label: t('transactions.allTypes') },
          { value: 'expense', label: t('transaction.typeExpense') },
          { value: 'income', label: t('transaction.typeIncome') },
        ]}
        selectedValue={type}
        onSelect={(value) => setType(value as TransactionType | null)}
        onClose={() => setActiveSheet(null)}
      />
    </View>
  );
};

export default TransactionsScreen;
