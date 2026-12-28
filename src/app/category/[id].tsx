import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { CategoryForm } from '@/components/categories/category-form';
import { AppHeader } from '@/components/ui/app-header';
import { Screen } from '@/components/ui/screen';
import { ErrorState, LoadingState } from '@/components/ui/states';
import { useCategories, useUpdateCategory } from '@/hooks/use-categories';
import type { Category, CategoryInput } from '@/types';

const EditCategoryScreen = () => {
  const router = useRouter();
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const categoriesQuery = useCategories();
  const updateCategory = useUpdateCategory();
  const category = categoriesQuery.data?.find((item) => item.id === id) ?? null;

  const submitCategory = async (target: Category, input: CategoryInput) => {
    try {
      await updateCategory.mutateAsync({
        id: target.id,
        input: { name: input.name, color: input.color, icon: input.icon },
      });
      router.back();
    } catch {
    }
  };

  const renderBody = () => {
    if (categoriesQuery.isLoading) return <LoadingState message={t('category.loading')} />;
    if (categoriesQuery.isError || !category) {
      return (
        <ErrorState
          message={t('category.notFound')}
          onRetry={() => void categoriesQuery.refetch()}
        />
      );
    }
    return (
      <CategoryForm
        category={category}
        isSubmitting={updateCategory.isPending}
        onSubmit={(input) => submitCategory(category, input)}
      />
    );
  };

  return (
    <Screen>
      <AppHeader
        title={t('category.editTitle')}
        subtitle={
          category?.isSystem
            ? t('category.systemSubtitle')
            : t('category.autoColorSubtitle')
        }
        onBack={() => router.back()}
      />
      {renderBody()}
    </Screen>
  );
};

export default EditCategoryScreen;
