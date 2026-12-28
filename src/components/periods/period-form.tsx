import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView } from 'react-native';
import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/text-field';
import type { Period, PeriodInput } from '@/types';

interface PeriodFormProps {
  period: Period | null;
  defaultSortOrder: number;
  isSubmitting: boolean;
  onSubmit: (input: PeriodInput) => void;
}

export const PeriodForm = ({
  period,
  defaultSortOrder,
  isSubmitting,
  onSubmit,
}: PeriodFormProps) => {
  const { t } = useTranslation();
  const [name, setName] = useState(period?.name ?? '');
  const [order, setOrder] = useState(String(period?.sortOrder ?? defaultSortOrder));
  const [errors, setErrors] = useState<{ name?: string; order?: string }>({});

  const handleSubmit = () => {
    const trimmed = name.trim();
    const parsedOrder = Number.parseInt(order.replace(/[^0-9]/g, ''), 10);
    const nextErrors: { name?: string; order?: string } = {};

    if (trimmed.length === 0) nextErrors.name = t('period.nameRequired');
    if (Number.isNaN(parsedOrder)) nextErrors.order = t('period.orderNumber');

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onSubmit({ name: trimmed, sortOrder: parsedOrder });
  };

  return (
    <ScrollView
      contentContainerClassName="gap-5 px-5 pt-6 pb-12"
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <TextField
        label={t('period.nameLabel')}
        value={name}
        onChangeText={(text) => {
          setName(text);
          if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
        }}
        placeholder={t('period.namePlaceholder')}
        maxLength={32}
        autoFocus
        error={errors.name}
      />
      <TextField
        label={t('period.orderLabel')}
        value={order}
        onChangeText={(text) => {
          setOrder(text);
          if (errors.order) setErrors((prev) => ({ ...prev, order: undefined }));
        }}
        keyboardType="number-pad"
        placeholder="1"
        error={errors.order}
        helper={t('period.orderHelper')}
      />
      <Button
        label={period ? t('common.saveChanges') : t('period.addButton')}
        onPress={handleSubmit}
        isLoading={isSubmitting}
        fullWidth
        size="lg"
        className="mt-2"
      />
    </ScrollView>
  );
};
