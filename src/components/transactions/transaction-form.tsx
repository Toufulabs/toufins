import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import { AmountField } from '@/components/ui/amount-field';
import { Button } from '@/components/ui/button';
import { DatePickerSheet } from '@/components/ui/date-picker-sheet';
import { OptionSheet } from '@/components/ui/option-sheet';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { SelectField } from '@/components/ui/select-field';
import { TextField } from '@/components/ui/text-field';
import { useCategories } from '@/hooks/use-categories';
import { usePeriods } from '@/hooks/use-periods';
import { useActivePeriod } from '@/hooks/use-summary';
import {
  useCreateTransaction,
  useDeleteTransaction,
  useUpdateTransaction,
} from '@/hooks/use-transactions';
import { formatDate } from '@/lib/utils/format';
import { confirm } from '@/stores/confirm-store';
import type { Transaction, TransactionInput, TransactionType } from '@/types';

interface TransactionFormProps {
  transaction?: Transaction | null;
}

export const TransactionForm = ({ transaction }: TransactionFormProps) => {
  const { t } = useTranslation();
  const router = useRouter();
  const isEditing = Boolean(transaction);
  const typeOptions = [
    { value: 'expense' as const, label: t('transaction.typeExpense') },
    { value: 'income' as const, label: t('transaction.typeIncome') },
  ];

  const { activePeriod } = useActivePeriod();
  const periodsQuery = usePeriods();
  const categoriesQuery = useCategories();
  const createTransaction = useCreateTransaction();
  const updateTransaction = useUpdateTransaction();
  const deleteTransaction = useDeleteTransaction();

  const periods = periodsQuery.data ?? [];
  const categories = useMemo(() => categoriesQuery.data ?? [], [categoriesQuery.data]);

  const [type, setType] = useState<TransactionType>(transaction?.type ?? 'expense');
  const [amount, setAmount] = useState(transaction?.amount ?? 0);
  const [quantity, setQuantity] = useState(String(transaction?.quantity ?? 1));
  const [description, setDescription] = useState(transaction?.description ?? '');
  const [periodId, setPeriodId] = useState<string | null>(transaction?.periodId ?? null);
  const [categoryId, setCategoryId] = useState<string | null>(transaction?.categoryId ?? null);
  const [date, setDate] = useState<Date>(transaction?.transactionDate ?? new Date());
  const [errors, setErrors] = useState<{
    amount?: string;
    quantity?: string;
    description?: string;
    category?: string;
  }>({});
  const [activeSheet, setActiveSheet] = useState<'period' | 'category' | 'date' | null>(null);

  const categoriesForType = useMemo(
    () => categories.filter((category) => category.type === type),
    [categories, type],
  );

  const resolvedPeriodId = periodId ?? activePeriod?.id ?? null;
  const selectedCategory = categories.find((category) => category.id === categoryId) ?? null;
  const selectedPeriod = periods.find((period) => period.id === resolvedPeriodId) ?? null;
  const isSaving = createTransaction.isPending || updateTransaction.isPending;

  const validate = (): boolean => {
    const nextErrors: typeof errors = {};
    const parsedQuantity = Number.parseInt(quantity, 10);
    if (quantity.length === 0 || parsedQuantity <= 0) {
      nextErrors.quantity = t('transaction.quantityRequired');
    } else if (parsedQuantity > 1_000_000) {
      nextErrors.quantity = t('transaction.quantityMax');
    }
    if (amount <= 0) nextErrors.amount = t('transaction.amountRequired');
    if (description.trim().length < 2) nextErrors.description = t('transaction.descriptionMin');
    if (!categoryId) nextErrors.category = t('transaction.categoryRequired');
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    const input: TransactionInput = {
      periodId: resolvedPeriodId as string,
      categoryId,
      type,
      description: description.trim(),
      amount,
      quantity: Number.parseInt(quantity, 10),
      transactionDate: date,
    };

    try {
      if (transaction) {
        await updateTransaction.mutateAsync({ id: transaction.id, input });
      } else {
        await createTransaction.mutateAsync(input);
      }
      router.back();
    } catch {}
  };

  const handleDelete = async (id: string) => {
    const confirmed = await confirm({
      title: t('transaction.deleteTitle'),
      message: t('transaction.deleteMessage'),
      confirmLabel: t('common.delete'),
      destructive: true,
    });
    if (!confirmed) return;

    try {
      await deleteTransaction.mutateAsync(id);
      router.back();
    } catch {}
  };

  return (
    <View className="flex-1 bg-white dark:bg-slate-950">
      <ScrollView
        contentContainerClassName="gap-5 px-5 pt-6 pb-12"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <SegmentedControl
          options={typeOptions}
          value={type}
          onChange={(nextType) => {
            setType(nextType);
            setCategoryId(null);
          }}
        />

        <AmountField
          value={amount}
          onChange={setAmount}
          error={errors.amount}
          helper={t('transaction.amountHelper')}
        />

        <TextField
          label={t('transaction.quantityLabel')}
          value={quantity}
          onChangeText={(text) => {
            setQuantity(text.replace(/[^\d]/g, ''));
            if (errors.quantity) setErrors((prev) => ({ ...prev, quantity: undefined }));
          }}
          placeholder={t('transaction.quantityPlaceholder')}
          keyboardType="number-pad"
          maxLength={7}
          error={errors.quantity}
          helper={t('transaction.quantityHelper')}
        />

        <TextField
          label={t('transaction.descriptionLabel')}
          value={description}
          onChangeText={(text) => {
            setDescription(text);
            if (errors.description) setErrors((prev) => ({ ...prev, description: undefined }));
          }}
          placeholder={t('transaction.descriptionPlaceholder')}
          maxLength={140}
          error={errors.description}
        />

        <SelectField
          label={t('transaction.periodLabel')}
          icon="calendar-outline"
          value={selectedPeriod?.name ?? null}
          placeholder={t('transaction.periodPlaceholder')}
          onPress={() => setActiveSheet('period')}
        />

        <SelectField
          label={t('transaction.categoryLabel')}
          icon="pricetag-outline"
          value={selectedCategory?.name ?? null}
          placeholder={t('transaction.categoryPlaceholder')}
          error={errors.category}
          onPress={() => setActiveSheet('category')}
        />

        <SelectField
          label={t('transaction.dateLabel')}
          icon="calendar-clear-outline"
          value={formatDate(date)}
          placeholder={t('transaction.datePlaceholder')}
          onPress={() => setActiveSheet('date')}
        />

        <Button
          label={isEditing ? t('common.saveChanges') : t('transaction.saveNew')}
          onPress={handleSubmit}
          isLoading={isSaving}
          size="lg"
          fullWidth
          className="mt-2"
        />

        {transaction ? (
          <Button
            label={t('transaction.deleteButton')}
            variant="ghost"
            onPress={() => handleDelete(transaction.id)}
            isLoading={deleteTransaction.isPending}
            fullWidth
          />
        ) : null}
      </ScrollView>

      <OptionSheet
        visible={activeSheet === 'period'}
        title={t('transaction.choosePeriod')}
        options={periods.map((period) => ({ value: period.id, label: period.name }))}
        selectedValue={resolvedPeriodId}
        onSelect={setPeriodId}
        onClose={() => setActiveSheet(null)}
      />

      <OptionSheet
        visible={activeSheet === 'category'}
        title={t('transaction.chooseCategory')}
        options={categoriesForType.map((category) => ({
          value: category.id,
          label: category.name,
        }))}
        selectedValue={categoryId}
        onSelect={setCategoryId}
        onClose={() => setActiveSheet(null)}
      />

      <DatePickerSheet
        visible={activeSheet === 'date'}
        value={date}
        onSelect={setDate}
        onClose={() => setActiveSheet(null)}
      />
    </View>
  );
};
