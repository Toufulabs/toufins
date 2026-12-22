import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { Image, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import logoDark from '@/assets/images/logo.png';
import { Button } from '@/components/ui/button';
import { useCurrentUser, useSignIn } from '@/hooks/use-auth';
import { useIsDarkMode } from '@/hooks/use-theme';

const FEATURES = [
  { icon: 'wallet-outline', label: 'Catat pemasukan & pengeluaran harian' },
  { icon: 'pie-chart-outline', label: 'Ringkasan otomatis per periode' },
  { icon: 'cloud-done-outline', label: 'Tersinkron dengan akun Google Anda' },
] as const;

const LoginScreen = () => {
  const router = useRouter();
  const signIn = useSignIn();
  const user = useCurrentUser();
  const isDark = useIsDarkMode();
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (user) router.replace('/dashboard');
  }, [user, router]);

  return (
    <View className="flex-1 bg-white dark:bg-slate-950">
      <ScrollView
        contentContainerClassName="flex-grow"
        bounces={false}
        showsVerticalScrollIndicator={false}
      >
        <View
          className="relative overflow-hidden bg-brand-500 px-7 pb-20 dark:bg-brand-600"
          style={{ paddingTop: insets.top + 40 }}
        >
          <View
            pointerEvents="none"
            className="absolute -top-12 -right-14 h-56 w-56 rounded-full bg-accent"
          />
          <View
            pointerEvents="none"
            className="absolute top-28 -left-16 h-44 w-44 rounded-full bg-brand-50/10"
          />
          <View
            pointerEvents="none"
            className="absolute top-14 right-10 h-20 w-20 rotate-12 rounded-[1.5rem] bg-accent/80"
          />
          <View className="relative">
            <View className="h-24 w-24 items-center justify-center rounded-[1.75rem] border border-white/15 bg-white/10">
              <Image source={logoDark} style={{ width: 76, height: 76 }} resizeMode="contain" />
            </View>
            <Text className="mt-5 text-[38px] font-extrabold tracking-tight text-white">
              toufins<Text className="text-accent">.</Text>
            </Text>
            <Text className="mt-1 text-sm font-semibold text-brand-50/85">
              Keuangan rapi, hidup lebih tenang.
            </Text>
          </View>
        </View>

        <View className="-mt-8 flex-1 rounded-t-[2rem] bg-white px-6 pt-7 pb-12 dark:bg-slate-950">
          <Text className="text-[26px] leading-[1.15] font-extrabold tracking-tight text-brand-500 dark:text-brand-50">
            Kelola uang bulanan, tanpa ribet.
          </Text>
          <Text className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
            Catat, atur, dan pantau keuangan bulananmu dengan mudah dan rapi.
          </Text>

          <View className="mt-7 gap-4">
            {FEATURES.map((feature) => (
              <View key={feature.label} className="flex-row items-center gap-3">
                <View className="h-11 w-11 items-center justify-center rounded-2xl bg-brand-50 dark:bg-slate-900">
                  <Ionicons name={feature.icon} size={19} color={isDark ? '#FF8A36' : '#172B4D'} />
                </View>
                <Text className="flex-1 text-sm leading-5 font-semibold text-brand-500 dark:text-brand-50">
                  {feature.label}
                </Text>
              </View>
            ))}
          </View>

          <View className="mt-8 gap-3">
            <Button
              label={signIn.isPending ? 'Sedang masuk...' : 'Masuk dengan Google'}
              onPress={() => signIn.mutate()}
              isLoading={signIn.isPending}
              size="lg"
              fullWidth
              icon={
                <Ionicons name="logo-google" size={18} color={isDark ? '#172B4D' : '#FFFFFF'} />
              }
            />
          </View>

          <Text className="mt-5 text-center text-xs font-medium text-slate-500 dark:text-slate-400">
            Dikembangkan oleh Komunitas Toufulabs
          </Text>
        </View>
      </ScrollView>
    </View>
  );
};

export default LoginScreen;
