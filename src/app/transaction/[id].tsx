import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { TransactionForm } from '@/components/transactions/transaction-form';
import { AppHeader } from '@/components/ui/app-header';
import { Screen } from '@/components/ui/screen';
import { ErrorState, LoadingState } from '@/components/ui/states';
import { useTransaction } from '@/hooks/use-transactions';

const EditTransactionScreen = () => {
  const router = useRouter();
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const transactionQuery = useTransaction(id ?? null);

  const renderBody = () => {
    if (transactionQuery.isLoading) return <LoadingState message={t('transaction.loading')} />;
    if (transactionQuery.isError || !transactionQuery.data) {
      return (
        <ErrorState
          message={t('transaction.notFound')}
          onRetry={() => void transactionQuery.refetch()}
        />
      );
    }
    return <TransactionForm transaction={transactionQuery.data} />;
  };

  return (
    <Screen>
      <AppHeader title={t('transaction.editTitle')} onBack={() => router.back()} />
      {renderBody()}
    </Screen>
  );
};

export default EditTransactionScreen;
