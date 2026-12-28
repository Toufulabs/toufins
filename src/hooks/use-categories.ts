import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { errorMessage } from '@/lib/errors';
import { translate } from '@/lib/i18n';
import { queryKeys } from '@/lib/query-keys';
import { categoriesService } from '@/services/categories.service';
import { useAuthStore } from '@/stores/auth-store';
import { showToast } from '@/stores/toast-store';
import type { CategoryInput } from '@/types';

export const useCategories = () => {
  const userId = useAuthStore((state) => state.user?.id ?? null);

  return useQuery({
    queryKey: queryKeys.categories.list(userId),
    queryFn: () => categoriesService.list(),
    enabled: Boolean(userId),
  });
};

const useInvalidateCategories = () => {
  const queryClient = useQueryClient();
  const userId = useAuthStore((state) => state.user?.id ?? null);
  return async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.categories.list(userId) }),
      queryClient.invalidateQueries({ queryKey: queryKeys.summary.all }),
    ]);
  };
};

export const useCreateCategory = () => {
  const invalidate = useInvalidateCategories();

  return useMutation({
    mutationFn: (input: CategoryInput) => categoriesService.create(input),
    onSuccess: async (category) => {
      await invalidate();
      showToast(translate('toast.categoryAdded', { name: category.name }), 'success');
    },
    onError: (error: unknown) => showToast(errorMessage(error), 'error'),
  });
};

export const useUpdateCategory = () => {
  const invalidate = useInvalidateCategories();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Omit<CategoryInput, 'type'> }) =>
      categoriesService.update(id, input),
    onSuccess: async () => {
      await invalidate();
      showToast(translate('toast.categoryUpdated'), 'success');
    },
    onError: (error: unknown) => showToast(errorMessage(error), 'error'),
  });
};

export const useDeleteCategory = () => {
  const invalidate = useInvalidateCategories();

  return useMutation({
    mutationFn: (id: string) => categoriesService.remove(id),
    onSuccess: async () => {
      await invalidate();
      showToast(translate('toast.categoryDeleted'), 'success');
    },
    onError: (error: unknown) => showToast(errorMessage(error), 'error'),
  });
};
