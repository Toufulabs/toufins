import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';
import { CategoryItem } from '@/components/categories/category-item';
import { PeriodItem } from '@/components/periods/period-item';
import { AppHeader } from '@/components/ui/app-header';
import { Card } from '@/components/ui/card';
import { Fab } from '@/components/ui/fab';
import { ScreenScroll } from '@/components/ui/screen';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState, ErrorState } from '@/components/ui/states';
import { useCategories, useDeleteCategory } from '@/hooks/use-categories';
import { useDeletePeriod, usePeriods } from '@/hooks/use-periods';
import { confirm } from '@/stores/confirm-store';
import type { Category, Period } from '@/types';

type TabKey = 'categories' | 'periods';

const ListSkeleton = ({ rows = 5 }: { rows?: number }) => (
  <Card className="mx-5 px-4">
    {Array.from({ length: rows }, (_, index) => (
      <View key={index} className="flex-row items-center gap-3 py-3">
        <Skeleton className="h-11 w-11 rounded-2xl" />
        <View className="flex-1 gap-1.5">
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-3 w-1/3" />
        </View>
        <Skeleton className="h-9 w-9 rounded-full" />
        <Skeleton className="h-9 w-9 rounded-full" />
      </View>
    ))}
  </Card>
);

const CategoriesScreen = () => {
  const router = useRouter();
  const { t } = useTranslation();
  const [tab, setTab] = useState<TabKey>('categories');
  const tabOptions = [
    { value: 'categories' as const, label: t('categories.tabCategories') },
    { value: 'periods' as const, label: t('categories.tabPeriods') },
  ];

  const categoriesQuery = useCategories();
  const periodsQuery = usePeriods();
  const deleteCategory = useDeleteCategory();
  const deletePeriod = useDeletePeriod();

  const categories = categoriesQuery.data ?? [];
  const periods = periodsQuery.data ?? [];

  const openCreateCategory = () => {
    router.push('/category/new');
  };

  const openEditCategory = (category: Category) => {
    router.push({ pathname: '/category/[id]', params: { id: category.id } });
  };

  const removeCategory = async (category: Category) => {
    const confirmed = await confirm({
      title: t('categories.deleteCategoryTitle'),
      message: t('categories.deleteCategoryMessage', { name: category.name }),
      confirmLabel: t('common.delete'),
      destructive: true,
    });
    if (!confirmed) return;
    try {
      await deleteCategory.mutateAsync(category.id);
    } catch {}
  };

  const openCreatePeriod = () => {
    router.push('/period/new');
  };

  const openEditPeriod = (period: Period) => {
    router.push({ pathname: '/period/[id]', params: { id: period.id } });
  };

  const removePeriod = async (period: Period) => {
    const confirmed = await confirm({
      title: t('categories.deletePeriodTitle'),
      message: t('categories.deletePeriodMessage', { name: period.name }),
      confirmLabel: t('common.delete'),
      destructive: true,
    });
    if (!confirmed) return;
    try {
      await deletePeriod.mutateAsync(period.id);
    } catch {}
  };

  const handleRefresh = () => {
    void categoriesQuery.refetch();
    void periodsQuery.refetch();
  };

  const renderCategories = () => {
    if (categoriesQuery.isLoading) return <ListSkeleton />;
    if (categoriesQuery.isError) {
      return (
        <ErrorState
          message={t('categories.loadError')}
          onRetry={() => void categoriesQuery.refetch()}
        />
      );
    }
    if (categories.length === 0) {
      return (
        <Card className="mx-5">
          <EmptyState
            icon="pricetags-outline"
            title={t('categories.emptyTitle')}
            description={t('categories.emptyDescription')}
          />
        </Card>
      );
    }
    return (
      <View className="mx-5">
        {categories.map((category) => (
          <CategoryItem
            key={category.id}
            category={category}
            onEdit={() => openEditCategory(category)}
            onDelete={() => void removeCategory(category)}
          />
        ))}
      </View>
    );
  };

  const renderPeriods = () => {
    if (periodsQuery.isLoading) return <ListSkeleton rows={3} />;
    if (periodsQuery.isError) {
      return (
        <ErrorState message={t('categories.periodLoadError')} onRetry={() => void periodsQuery.refetch()} />
      );
    }
    if (periods.length === 0) {
      return (
        <Card className="mx-5">
          <EmptyState
            icon="calendar-outline"
            title={t('categories.periodEmptyTitle')}
            description={t('categories.periodEmptyDescription')}
          />
        </Card>
      );
    }
    return (
      <View className="mx-5">
        {periods.map((period) => (
          <PeriodItem
            key={period.id}
            period={period}
            onEdit={() => openEditPeriod(period)}
            onDelete={() => void removePeriod(period)}
          />
        ))}
      </View>
    );
  };

  return (
    <View className="flex-1 bg-brand-500 dark:bg-slate-950">
      <AppHeader title={t('categories.headerTitle')} subtitle={t('categories.headerSubtitle')} />

      <ScreenScroll
        className="-mt-6 overflow-hidden rounded-t-[2rem]"
        contentClassName="pt-10"
        refreshing={categoriesQuery.isRefetching || periodsQuery.isRefetching}
        onRefresh={handleRefresh}
      >
        <View className="px-5 pb-4">
          <SegmentedControl options={tabOptions} value={tab} onChange={setTab} />
        </View>
        {tab === 'categories' ? renderCategories() : renderPeriods()}

        <View className="mx-5 mt-6 flex-row items-start gap-2 rounded-2xl bg-brand-50 p-3.5 dark:bg-slate-900">
          <Ionicons name="information-circle-outline" size={16} color="#64748B" />
          <Text className="flex-1 text-xs leading-5 text-brand-500/70 dark:text-slate-400">
            {tab === 'categories'
              ? t('categories.infoCategories')
              : t('categories.infoPeriods')}
          </Text>
        </View>
      </ScreenScroll>

      <Fab
        accessibilityLabel={tab === 'categories' ? t('categories.addCategory') : t('categories.addPeriod')}
        label={tab === 'categories' ? t('categories.fabCategory') : t('categories.fabPeriod')}
        onPress={tab === 'categories' ? openCreateCategory : openCreatePeriod}
      />
    </View>
  );
};

export default CategoriesScreen;
