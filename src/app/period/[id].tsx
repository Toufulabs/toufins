import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { PeriodForm } from '@/components/periods/period-form';
import { AppHeader } from '@/components/ui/app-header';
import { Screen } from '@/components/ui/screen';
import { ErrorState, LoadingState } from '@/components/ui/states';
import { usePeriods, useUpdatePeriod } from '@/hooks/use-periods';
import type { Period, PeriodInput } from '@/types';

const EditPeriodScreen = () => {
  const router = useRouter();
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const periodsQuery = usePeriods();
  const updatePeriod = useUpdatePeriod();
  const period = periodsQuery.data?.find((item) => item.id === id) ?? null;

  const submitPeriod = async (target: Period, input: PeriodInput) => {
    try {
      await updatePeriod.mutateAsync({ id: target.id, input });
      router.back();
    } catch {
    }
  };

  const renderBody = () => {
    if (periodsQuery.isLoading) return <LoadingState message={t('period.loading')} />;
    if (periodsQuery.isError || !period) {
      return (
        <ErrorState
          message={t('period.notFound')}
          onRetry={() => void periodsQuery.refetch()}
        />
      );
    }
    return (
      <PeriodForm
        period={period}
        defaultSortOrder={period.sortOrder}
        isSubmitting={updatePeriod.isPending}
        onSubmit={(input) => submitPeriod(period, input)}
      />
    );
  };

  return (
    <Screen>
      <AppHeader
        title={t('period.editTitle')}
        subtitle={t('period.subtitle')}
        onBack={() => router.back()}
      />
      {renderBody()}
    </Screen>
  );
};

export default EditPeriodScreen;
