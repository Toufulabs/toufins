import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { CategoryForm } from '@/components/categories/category-form';
import { AppHeader } from '@/components/ui/app-header';
import { Screen } from '@/components/ui/screen';
import { useCreateCategory } from '@/hooks/use-categories';
import type { CategoryInput } from '@/types';

const NewCategoryScreen = () => {
  const router = useRouter();
  const { t } = useTranslation();
  const createCategory = useCreateCategory();

  const handleSubmit = async (input: CategoryInput) => {
    try {
      await createCategory.mutateAsync(input);
      router.back();
    } catch {
    }
  };

  return (
    <Screen>
      <AppHeader
        title={t('category.newTitle')}
        subtitle={t('category.autoColorSubtitle')}
        onBack={() => router.back()}
      />
      <CategoryForm
        category={null}
        isSubmitting={createCategory.isPending}
        onSubmit={handleSubmit}
      />
    </Screen>
  );
};

export default NewCategoryScreen;
