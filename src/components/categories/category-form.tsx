import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, Text, View } from 'react-native';
import { Button } from '@/components/ui/button';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { TextField } from '@/components/ui/text-field';
import { autoColorFor } from '@/lib/utils/color';
import type { Category, CategoryInput, TransactionType } from '@/types';

interface CategoryFormProps {
  category: Category | null;
  isSubmitting: boolean;
  onSubmit: (input: CategoryInput) => void;
}

export const CategoryForm = ({ category, isSubmitting, onSubmit }: CategoryFormProps) => {
  const { t } = useTranslation();
  const typeOptions = [
    { value: 'expense' as const, label: t('transaction.typeExpense') },
    { value: 'income' as const, label: t('transaction.typeIncome') },
  ];
  const [name, setName] = useState(category?.name ?? '');
  const [type, setType] = useState<TransactionType>(category?.type ?? 'expense');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = () => {
    const trimmed = name.trim();
    if (trimmed.length === 0) {
      setError(t('category.nameRequired'));
      return;
    }
    if (trimmed.length > 32) {
      setError(t('category.nameMax'));
      return;
    }
    onSubmit({
      name: trimmed,
      type,
      icon: category?.icon ?? 'label',
      color: category?.color ?? autoColorFor(trimmed),
    });
  };

  return (
    <ScrollView
      contentContainerClassName="gap-5 px-5 pt-6 pb-12"
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <TextField
        label={t('category.nameLabel')}
        value={name}
        onChangeText={(text) => {
          setName(text);
          if (error) setError(null);
        }}
        placeholder={t('category.namePlaceholder')}
        maxLength={32}
        autoFocus
        error={error}
      />

      {category ? null : (
        <View>
          <Text className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            {t('category.typeLabel')}
          </Text>
          <SegmentedControl options={typeOptions} value={type} onChange={setType} />
        </View>
      )}

      <Button
        label={category ? t('common.saveChanges') : t('category.addButton')}
        onPress={handleSubmit}
        isLoading={isSubmitting}
        fullWidth
        size="lg"
        className="mt-2"
      />
    </ScrollView>
  );
};
