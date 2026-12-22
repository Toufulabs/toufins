import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { Image, Pressable, Text, View } from 'react-native';
import { AppHeader } from '@/components/ui/app-header';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ScreenScroll } from '@/components/ui/screen';
import { SectionHeader } from '@/components/ui/section-header';
import { useCurrentUser, useSignOut } from '@/hooks/use-auth';
import { useIsDarkMode, useThemeMode } from '@/hooks/use-theme';
import { APP_VERSION } from '@/lib/app-info';
import { isSafeHttpsUrl } from '@/lib/config';
import { getIconColors } from '@/lib/theme';
import { confirm } from '@/stores/confirm-store';
import type { ThemeMode } from '@/types';

const THEME_OPTIONS: { value: ThemeMode; label: string }[] = [
  { value: 'light', label: 'Terang' },
  { value: 'dark', label: 'Gelap' },
  { value: 'system', label: 'Sistem' },
];

const THEME_ICON: Record<ThemeMode, keyof typeof Ionicons.glyphMap> = {
  light: 'sunny-outline',
  dark: 'moon-outline',
  system: 'phone-portrait-outline',
};

const SettingsScreen = () => {
  const router = useRouter();
  const user = useCurrentUser();
  const signOut = useSignOut();
  const { themeMode, setThemeMode } = useThemeMode();
  const colors = getIconColors(useIsDarkMode());

  const handleSignOut = async () => {
    const confirmed = await confirm({
      title: 'Keluar?',
      message: 'Data di server tetap aman dan tersinkron saat Anda login kembali.',
      confirmLabel: 'Keluar',
      destructive: true,
    });
    if (!confirmed) return;
    signOut.mutate();
  };

  const initial = user?.displayName?.charAt(0)?.toUpperCase() ?? 'D';

  return (
    <View className="flex-1 bg-brand-500 dark:bg-slate-950">
      <AppHeader title="Pengaturan" subtitle="Akun & preferensi aplikasi" />

      <ScreenScroll className="-mt-6 overflow-hidden rounded-t-[2rem]" contentClassName="pt-10">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Ubah profil"
          onPress={() => router.push('/profile')}
          className="mx-5 active:opacity-80"
        >
          <Card className="flex-row items-center gap-3.5 p-4">
            {user?.avatarUrl && isSafeHttpsUrl(user.avatarUrl) ? (
              <Image
                source={{ uri: user.avatarUrl }}
                className="h-14 w-14 rounded-2xl bg-brand-50"
              />
            ) : (
              <View className="h-14 w-14 items-center justify-center rounded-2xl bg-accent-100">
                <Text className="text-xl font-extrabold text-accent-800">{initial}</Text>
              </View>
            )}
            <View className="flex-1">
              <Text
                numberOfLines={1}
                className="text-[15px] font-extrabold text-brand-500 dark:text-brand-50"
              >
                {user?.displayName ?? 'Pengguna Toufins'}
              </Text>
              <Text numberOfLines={1} className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {user?.email && user.email.length > 0 ? user.email : 'Belum masuk dengan Google'}
              </Text>
            </View>
            <View className="h-9 w-9 items-center justify-center rounded-xl bg-brand-50 dark:bg-slate-800">
              <Ionicons name="chevron-forward" size={17} color={colors.active} />
            </View>
          </Card>
        </Pressable>

        <View className="mx-5 mt-7">
          <SectionHeader title="Tampilan" />
          <View className="flex-row gap-2.5">
            {THEME_OPTIONS.map((option) => {
              const isActive = option.value === themeMode;
              return (
                <Pressable
                  key={option.value}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isActive }}
                  onPress={() => setThemeMode(option.value)}
                  className={`flex-1 items-center gap-2 rounded-[1.25rem] border px-3 py-3.5 ${
                    isActive
                      ? 'border-brand-500 bg-brand-500'
                      : 'border-brand-100 bg-brand-50 dark:border-slate-800 dark:bg-slate-900'
                  }`}
                >
                  <Ionicons
                    name={THEME_ICON[option.value]}
                    size={20}
                    color={isActive ? '#FFFFFF' : colors.active}
                  />
                  <Text
                    className={`text-[13px] font-bold ${
                      isActive ? 'text-white' : 'text-brand-500 dark:text-brand-50'
                    }`}
                  >
                    {option.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View className="mx-5 mt-7">
          <SectionHeader title="Aplikasi" />
          <View className="flex-row items-center justify-between border-b border-brand-100 py-4 dark:border-slate-800">
            <View className="flex-row items-center gap-2.5">
              <Ionicons name="information-circle-outline" size={18} color={colors.active} />
              <Text className="text-sm font-semibold text-brand-500 dark:text-brand-50">
                Versi aplikasi
              </Text>
            </View>
            <Text className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-bold text-brand-500 dark:bg-slate-800 dark:text-brand-50">
              {APP_VERSION}
            </Text>
          </View>
        </View>

        <View className="mx-5 mt-8">
          <Button
            label="Keluar"
            variant="danger"
            size="lg"
            fullWidth
            isLoading={signOut.isPending}
            onPress={handleSignOut}
            icon={<Ionicons name="log-out-outline" size={18} color="#FFFFFF" />}
          />
        </View>
      </ScreenScroll>
    </View>
  );
};

export default SettingsScreen;
