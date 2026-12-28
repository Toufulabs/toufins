import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { TransactionForm } from '@/components/transactions/transaction-form';
import { AppHeader } from '@/components/ui/app-header';
import { Screen } from '@/components/ui/screen';

const NewTransactionScreen = () => {
  const router = useRouter();
  const { t } = useTranslation();

  return (
    <Screen>
      <AppHeader title={t('transaction.newTitle')} onBack={() => router.back()} />
      <TransactionForm />
    </Screen>
  );
};

export default NewTransactionScreen;
