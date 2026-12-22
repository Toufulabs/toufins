import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, Pressable, RefreshControl, Text, View } from 'react-native';
import { CategoryItem } from '@/components/categories/category-item';
import { PeriodItem } from '@/components/periods/period-item';
import { AppHeader } from '@/components/ui/app-header';
import { Card } from '@/components/ui/card';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState, ErrorState } from '@/components/ui/states';
import { useCurrentUser } from '@/hooks/use-auth';
import { useCategories, useDeleteCategory } from '@/hooks/use-categories';
import { useDeletePeriod, usePeriods } from '@/hooks/use-periods';
import { useIsDarkMode } from '@/hooks/use-theme';
import { getIconColors } from '@/lib/theme';
import { confirm } from '@/stores/confirm-store';
import type { Category, Period } from '@/types';

type TabKey = 'categories' | 'periods';
type ListItem = Category | Period;

const TAB_OPTIONS: { value: TabKey; label: string }[] = [
  { value: 'categories', label: 'Kategori' },
  { value: 'periods', label: 'Periode' },
];

const ListSkeleton = ({ rows }: { rows: number }) => (
  <View className="gap-2.5 px-5">
    {Array.from({ length: rows }, (_, index) => (
      <Card key={index} className="flex-row items-center gap-3 px-4 py-3">
        <Skeleton className="h-11 w-11 rounded-2xl" />
        <View className="flex-1 gap-1.5">
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-3 w-1/3" />
        </View>
        <Skeleton className="h-10 w-10 rounded-xl" />
        <Skeleton className="h-10 w-10 rounded-xl" />
      </Card>
    ))}
  </View>
);

const ItemSeparator = () => <View className="h-2.5" />;

const CategoriesScreen = () => {
  const router = useRouter();
  const refreshColor = getIconColors(useIsDarkMode()).refresh;
  const [tab, setTab] = useState<TabKey>('categories');

  const currentUser = useCurrentUser();
  const isAdmin = currentUser?.role === 'admin';
  const categoriesQuery = useCategories();
  const periodsQuery = usePeriods();
  const deleteCategory = useDeleteCategory();
  const deletePeriod = useDeletePeriod();

  const categories = categoriesQuery.data ?? [];
  const periods = periodsQuery.data ?? [];
  const isCategories = tab === 'categories';
  const activeQuery = isCategories ? categoriesQuery : periodsQuery;
  const items: ListItem[] = isCategories ? categories : periods;

  const openCreateCategory = useCallback(() => {
    router.push('/category/new');
  }, [router]);

  const openEditCategory = useCallback(
    (category: Category) => {
      router.push({ pathname: '/category/[id]', params: { id: category.id } });
    },
    [router],
  );

  const removeCategory = useCallback(
    async (category: Category) => {
      const confirmed = await confirm({
        title: 'Hapus Kategori?',
        message: `Kategori "${category.name}" akan dihapus permanen. Kategori yang masih dipakai transaksi tidak dapat dihapus.`,
        confirmLabel: 'Hapus',
        cancelLabel: 'Batal',
        destructive: true,
      });
      if (!confirmed) return;
      try {
        await deleteCategory.mutateAsync(category.id);
      } catch {
      }
    },
    [deleteCategory],
  );

  const openCreatePeriod = useCallback(() => {
    router.push('/period/new');
  }, [router]);

  const openEditPeriod = useCallback(
    (period: Period) => {
      router.push({ pathname: '/period/[id]', params: { id: period.id } });
    },
    [router],
  );

  const removePeriod = useCallback(
    async (period: Period) => {
      const confirmed = await confirm({
        title: 'Hapus Periode?',
        message: `Periode "${period.name}" akan dihapus permanen. Periode yang masih dipakai transaksi tidak dapat dihapus.`,
        confirmLabel: 'Hapus',
        cancelLabel: 'Batal',
        destructive: true,
      });
      if (!confirmed) return;
      try {
        await deletePeriod.mutateAsync(period.id);
      } catch {
      }
    },
    [deletePeriod],
  );

  const handleRefresh = useCallback(() => {
    void categoriesQuery.refetch();
    void periodsQuery.refetch();
  }, [categoriesQuery, periodsQuery]);

  const renderItem = useCallback(
    ({ item }: { item: ListItem }) => (
      <Card className="mx-5 px-4">
        {isCategories ? (
          <CategoryItem
            category={item as Category}
            canDelete={isAdmin}
            isDeleting={
              deleteCategory.isPending && deleteCategory.variables === item.id
            }
            onEdit={openEditCategory}
            onDelete={removeCategory}
          />
        ) : (
          <PeriodItem
            period={item as Period}
            canDelete={isAdmin}
            isDeleting={deletePeriod.isPending && deletePeriod.variables === item.id}
            onEdit={openEditPeriod}
            onDelete={removePeriod}
          />
        )}
      </Card>
    ),
    [
      deleteCategory.isPending,
      deleteCategory.variables,
      deletePeriod.isPending,
      deletePeriod.variables,
      isAdmin,
      isCategories,
      openEditCategory,
      openEditPeriod,
      removeCategory,
      removePeriod,
    ],
  );

  const renderEmpty = () => {
    if (activeQuery.isLoading) return <ListSkeleton rows={isCategories ? 5 : 3} />;
    if (activeQuery.isError) {
      return (
        <ErrorState
          message={
            isCategories
              ? 'Gagal memuat kategori. Periksa koneksi internet Anda.'
              : 'Gagal memuat periode.'
          }
          onRetry={() => void activeQuery.refetch()}
        />
      );
    }
    return (
      <Card className="mx-5">
        <EmptyState
          icon={isCategories ? 'pricetags-outline' : 'calendar-outline'}
          title={isCategories ? 'Belum ada kategori' : 'Belum ada periode'}
          description={
            isCategories ? 'Tambahkan kategori pertama Anda.' : 'Tambahkan periode pertama Anda.'
          }
        />
      </Card>
    );
  };

  return (
    <View className="flex-1 bg-slate-50 dark:bg-slate-950">
      <AppHeader title="Kelola Data" subtitle="Kategori & periode transaksi" />

      <View className="px-5">
        <SegmentedControl options={TAB_OPTIONS} value={tab} onChange={setTab} />
      </View>

      <View className="mt-5 flex-row items-center justify-between gap-3 px-5">
        <View className="min-w-0 flex-1">
          <Text className="text-base font-bold text-slate-900 dark:text-slate-100">
            {isCategories ? 'Daftar Kategori' : 'Daftar Periode'}
            <Text className="text-sm font-semibold text-slate-400">  {items.length}</Text>
          </Text>
          <Text className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {isAdmin
              ? 'Mode admin: tombol hapus tersedia.'
              : 'Tombol hapus hanya untuk admin.'}
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isCategories ? 'Tambah kategori' : 'Tambah periode'}
          onPress={isCategories ? openCreateCategory : openCreatePeriod}
          className="shrink-0 flex-row items-center gap-1.5 rounded-full bg-accent px-4 py-2.5 active:bg-accent-600"
        >
          <Ionicons name="add" size={18} color="#172B4D" />
          <Text className="text-sm font-semibold text-brand-900">Tambah</Text>
        </Pressable>
      </View>

      <FlatList
        data={activeQuery.isLoading || activeQuery.isError ? [] : items}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ItemSeparatorComponent={ItemSeparator}
        ListEmptyComponent={renderEmpty}
        ListFooterComponent={
          <View className="mx-5 mt-6 flex-row items-start gap-2 rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <Ionicons name="information-circle-outline" size={16} color="#94A3B8" />
            <Text className="flex-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
              {isCategories
                ? 'Kategori bawaan ditandai label Bawaan. Penghapusan hanya untuk admin dan tetap ditolak bila kategori masih dipakai transaksi.'
                : 'Urutan periode menentukan posisi pada pilihan transaksi dan dashboard. Penghapusan hanya untuk admin.'}
            </Text>
          </View>
        }
        contentContainerClassName="pt-4 pb-32"
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={7}
        removeClippedSubviews
        refreshControl={
          <RefreshControl
            refreshing={categoriesQuery.isRefetching || periodsQuery.isRefetching}
            onRefresh={handleRefresh}
            tintColor={refreshColor}
            colors={[refreshColor]}
          />
        }
      />

    </View>
  );
};

export default CategoriesScreen;
