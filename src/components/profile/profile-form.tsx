import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, Text, View } from 'react-native';
import { BirthDatePickerSheet } from '@/components/ui/birth-date-picker-sheet';
import { Button } from '@/components/ui/button';
import { SearchSelectField } from '@/components/ui/search-select-field';
import { SelectField } from '@/components/ui/select-field';
import { TextField } from '@/components/ui/text-field';
import { TIMEZONE_OPTIONS } from '@/lib/profile-options';
import type { ProfileOption } from '@/lib/profile-options';
import { formatDate } from '@/lib/utils/format';
import type { ProfileInput } from '@/types';

interface ProfileFormProps {
  initialDisplayName: string;
  initialPhoneNumber: string;
  initialBirthDate: string;
  initialTimezone: string;
  initialCurrency: string;
  currencyOptions: ProfileOption[];
  isSubmitting: boolean;
  onSubmit: (input: ProfileInput) => void;
}

const PHONE_PATTERN = /^\+?[0-9]{8,15}$/;

export const ProfileForm = ({
  initialDisplayName,
  initialPhoneNumber,
  initialBirthDate,
  initialTimezone,
  initialCurrency,
  currencyOptions,
  isSubmitting,
  onSubmit,
}: ProfileFormProps) => {
  const { t } = useTranslation();
  const [name, setName] = useState(initialDisplayName);
  const [phoneNumber, setPhoneNumber] = useState(initialPhoneNumber);
  const [birthDate, setBirthDate] = useState(initialBirthDate);
  const [timezone, setTimezone] = useState(initialTimezone);
  const [currency, setCurrency] = useState(initialCurrency);
  const [nameError, setNameError] = useState<string | null>(null);
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [birthPickerVisible, setBirthPickerVisible] = useState(false);

  const handleSubmit = () => {
    const trimmedName = name.trim();
    if (trimmedName.length === 0) {
      setNameError(t('profile.nameRequired'));
      return;
    }
    if (trimmedName.length > 80) {
      setNameError(t('profile.nameMax'));
      return;
    }

    const compactPhone = phoneNumber.trim().replace(/[\s-]/g, '');
    if (compactPhone.length > 0 && !PHONE_PATTERN.test(compactPhone)) {
      setPhoneError(t('profile.phoneInvalid'));
      return;
    }

    onSubmit({
      displayName: trimmedName,
      phoneNumber: compactPhone,
      birthDate,
      timezone,
      currency,
    });
  };

  return (
    <View className="flex-1">
      <ScrollView
        contentContainerClassName="gap-5 px-5 pt-6 pb-12"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <TextField
          label={t('profile.nameLabel')}
          value={name}
          onChangeText={(text) => {
            setName(text);
            setNameError(null);
          }}
          placeholder={t('profile.namePlaceholder')}
          maxLength={80}
          autoFocus
          helper={t('profile.nameHelper')}
          error={nameError}
        />

        <TextField
          label={t('profile.phoneLabel')}
          value={phoneNumber}
          onChangeText={(text) => {
            setPhoneNumber(text);
            setPhoneError(null);
          }}
          placeholder="08123456789"
          keyboardType="phone-pad"
          helper={t('profile.phoneHelper')}
          error={phoneError}
        />

        <View className="gap-1">
          <SelectField
            label={t('profile.birthDateLabel')}
            value={birthDate ? formatDate(birthDate) : null}
            placeholder={t('profile.birthDatePlaceholder')}
            icon="calendar-outline"
            onPress={() => setBirthPickerVisible(true)}
          />
          <Text className="text-[11px] text-slate-500 dark:text-slate-400">
            {t('profile.birthDateHelper')}
          </Text>
        </View>

        <SearchSelectField
          label={t('profile.timezoneLabel')}
          value={timezone}
          placeholder={t('profile.timezonePlaceholder')}
          icon="time-outline"
          options={TIMEZONE_OPTIONS}
          onChange={setTimezone}
          searchPlaceholder={t('profile.timezoneSearch')}
        />

        <SearchSelectField
          label={t('profile.currencyLabel')}
          value={currency}
          placeholder={t('profile.currencyPlaceholder')}
          icon="cash-outline"
          options={currencyOptions}
          onChange={setCurrency}
          searchPlaceholder={t('profile.currencySearch')}
        />

        <Button
          label={t('common.saveChanges')}
          onPress={handleSubmit}
          isLoading={isSubmitting}
          fullWidth
          size="lg"
          className="mt-2"
        />
      </ScrollView>

      <BirthDatePickerSheet
        visible={birthPickerVisible}
        value={birthDate || null}
        onSelect={setBirthDate}
        onClose={() => setBirthPickerVisible(false)}
      />
    </View>
  );
};
