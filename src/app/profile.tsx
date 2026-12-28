import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ProfileForm } from '@/components/profile/profile-form';
import { AppHeader } from '@/components/ui/app-header';
import { Screen } from '@/components/ui/screen';
import { useCurrentUser, useUpdateProfile } from '@/hooks/use-auth';
import { useCurrencyOptions } from '@/hooks/use-currencies';
import type { ProfileInput } from '@/types';

const ProfileScreen = () => {
  const router = useRouter();
  const { t } = useTranslation();
  const user = useCurrentUser();
  const updateProfile = useUpdateProfile();
  const currencyOptions = useCurrencyOptions();

  const handleSubmit = async (input: ProfileInput) => {
    try {
      await updateProfile.mutateAsync(input);
      router.back();
    } catch {
    }
  };

  return (
    <Screen>
      <AppHeader
        title={t('profile.title')}
        subtitle={t('profile.subtitle')}
        onBack={() => router.back()}
      />
      <ProfileForm
        initialDisplayName={user?.displayName ?? ''}
        initialPhoneNumber={user?.phoneNumber ?? ''}
        initialBirthDate={user?.birthDate ?? ''}
        initialTimezone={user?.timezone ?? 'Asia/Jakarta'}
        initialCurrency={user?.currency ?? 'IDR'}
        currencyOptions={currencyOptions}
        isSubmitting={updateProfile.isPending}
        onSubmit={handleSubmit}
      />
    </Screen>
  );
};

export default ProfileScreen;
