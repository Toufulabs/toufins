import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useCallback, useMemo } from 'react';
import { Image, Text, View } from 'react-native';
import { BalanceCard, BalanceCardSkeleton } from '@/components/dashboard/balance-card';
import {
  CategoryBreakdown,
  CategoryBreakdownSkeleton,
} from '@/components/dashboard/category-breakdown';
import {
  RecentTransactions,
  RecentTransactionsSkeleton,
} from '@/components/dashboard/recent-transactions';
import { PeriodPicker } from '@/components/periods/period-picker';
import { AppHeader } from '@/components/ui/app-header';
import { Fab } from '@/components/ui/fab';
import { ScreenScroll } from '@/components/ui/screen';
import { SectionHeader } from '@/components/ui/section-header';
import { Skeleton } from '@/components/ui/skeleton';
import { ErrorState } from '@/components/ui/states';
import { useCurrentUser } from '@/hooks/use-auth';
import { useCategories } from '@/hooks/use-categories';
import { useActivePeriod, useMonthlySummary, useTotalSummary } from '@/hooks/use-summary';
import { useIsDarkMode } from '@/hooks/use-theme';
import { useTransactions } from '@/hooks/use-transactions';
import { isSafeHttpsUrl } from '@/lib/config';
import { getIconColors } from '@/lib/theme';
import { formatMonthYear } from '@/lib/utils/format';
import type { AuthUser, Transaction } from '@/types';

interface HeaderAvatarProps {
  user: AuthUser | null;
}

const HeaderAvatar = ({ user }: HeaderAvatarProps) => {
  const initial = user?.displayName?.charAt(0)?.toUpperCase() ?? 'D';

  return (
    <View className="rounded-2xl border border-white/20 bg-white/15 p-1">
      {user?.avatarUrl && isSafeHttpsUrl(user.avatarUrl) ? (
        <Image
          testID="dashboard-avatar"
          source={{ uri: user.avatarUrl }}
          className="h-10 w-10 rounded-full bg-white/10"
        />
      ) : (
        <View
          testID="dashboard-avatar-fallback"
          className="h-10 w-10 items-center justify-center rounded-full bg-brand-100"
        >
          <Text className="text-sm font-extrabold text-brand-500">{initial}</Text>
        </View>
      )}
    </View>
  );
};

const DashboardScreen = () => {
  const router = useRouter();
  const user = useCurrentUser();
  const { periods, activePeriod, setPeriodId, isLoading, isError, refetch } = useActivePeriod();
  const {
    summary,
    isLoading: isSummaryLoading,
    isError: isSummaryError,
    refetch: refetchSummary,
  } = useMonthlySummary(activePeriod?.id ?? null);
  const totalQuery = useTotalSummary();
  const transactionsQuery = useTransactions(
    { periodId: activePeriod?.id ?? null },
    { enabled: Boolean(activePeriod?.id) },
  );
  const categoriesQuery = useCategories();
  const colors = getIconColors(useIsDarkMode());

  const transactions = useMemo(() => transactionsQuery.data ?? [], [transactionsQuery.data]);
  const categories = useMemo(() => categoriesQuery.data ?? [], [categoriesQuery.data]);
  const isRefreshing = transactionsQuery.isRefetching;

  const handleRefresh = () => {
    void refetch();
    void transactionsQuery.refetch();
    void categoriesQuery.refetch();
    totalQuery.refetch();
  };

  const openTransaction = useCallback(
    (transaction: Transaction) =>
      router.push({ pathname: '/transaction/[id]', params: { id: transaction.id } }),
    [router],
  );
  const openTransactions = useCallback(() => router.push('/transactions'), [router]);

  if (isLoading) {
    return (
      <View className="flex-1 bg-brand-500 dark:bg-slate-950">
        <AppHeader
          title="Toufins"
          subtitle="Ringkasan keuangan bulanan"
          right={<HeaderAvatar user={user} />}
        />
        <ScreenScroll className="-mt-6 overflow-hidden rounded-t-[2rem]" contentClassName="pt-10">
          <View className="mb-5 flex-row gap-2 px-5">
            <Skeleton className="h-9 w-24 rounded-full" />
            <Skeleton className="h-9 w-24 rounded-full" />
          </View>
          <BalanceCardSkeleton />
          <View className="mt-7 px-5">
            <SectionHeader title="Pengeluaran per Kategori" />
          </View>
          <CategoryBreakdownSkeleton />
          <View className="mt-7 px-5">
            <SectionHeader title="Transaksi Terakhir" />
          </View>
          <RecentTransactionsSkeleton />
        </ScreenScroll>
      </View>
    );
  }

  if (isError || isSummaryError) {
    return (
      <View className="flex-1 bg-brand-500 dark:bg-slate-950">
        <AppHeader
          title="Toufins"
          subtitle="Ringkasan keuangan bulanan"
          right={<HeaderAvatar user={user} />}
        />
        <View className="-mt-6 flex-1 overflow-hidden rounded-t-[2rem] bg-white pt-10 dark:bg-slate-950">
          <ErrorState
            message="Gagal memuat ringkasan. Periksa koneksi internet Anda."
            onRetry={() => {
              void refetch();
              void refetchSummary();
            }}
          />
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-brand-500 dark:bg-slate-950">
      <AppHeader
        title={`Halo, ${user?.displayName.split(' ')[0] ?? 'Pengguna'}`}
        subtitle={formatMonthYear(new Date())}
        right={<HeaderAvatar user={user} />}
      />

      <ScreenScroll
        className="-mt-6 overflow-hidden rounded-t-[2rem]"
        contentClassName="pt-10"
        refreshing={isRefreshing}
        onRefresh={handleRefresh}
      >
        <View className="mb-5">
          <PeriodPicker
            periods={periods}
            activeId={activePeriod?.id ?? null}
            onSelect={setPeriodId}
          />
        </View>

        {isSummaryLoading ? (
          <BalanceCardSkeleton />
        ) : (
          <BalanceCard
            balance={summary.remainingBalance}
            totalIncome={summary.totalIncome}
            totalExpenses={summary.totalExpenses}
            periodName={activePeriod?.name ?? null}
            allPeriodsBalance={totalQuery.isError ? undefined : totalQuery.summary.remainingBalance}
            allPeriodsLoading={totalQuery.isLoading}
          />
        )}

        <View className="mt-7 px-5">
          <SectionHeader title="Pengeluaran per Kategori" />
        </View>
        {isSummaryLoading ? <CategoryBreakdownSkeleton /> : <CategoryBreakdown summary={summary} />}

        <View className="mt-7 px-5">
          <SectionHeader
            title="Transaksi Terakhir"
            action={
              <View className="flex-row items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1.5 dark:bg-slate-900">
                <Ionicons name="swap-vertical-outline" size={13} color={colors.active} />
                <Text className="text-xs font-bold text-brand-500 dark:text-brand-50">Terbaru</Text>
              </View>
            }
          />
        </View>
        {transactionsQuery.isLoading || categoriesQuery.isLoading ? (
          <RecentTransactionsSkeleton />
        ) : (
          <RecentTransactions
            transactions={transactions}
            categories={categories}
            onPressTransaction={openTransaction}
            onSeeAll={openTransactions}
          />
        )}
      </ScreenScroll>

      <Fab
        accessibilityLabel="Tambah transaksi"
        label="Transaksi"
        onPress={() => router.push('/transaction/new')}
      />
    </View>
  );
};

export default DashboardScreen;
