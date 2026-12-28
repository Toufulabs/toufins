import { Redirect, Tabs } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { AppTabBar } from '@/components/ui/tab-bar';
import { useAuthReady, useCurrentUser } from '@/hooks/use-auth';
import { useIsDarkMode } from '@/hooks/use-theme';
import { Palette } from '@/lib/theme';

const TabsLayout = () => {
  const isDark = useIsDarkMode();
  const { t } = useTranslation();
  const isReady = useAuthReady();
  const user = useCurrentUser();

  if (!isReady) return null;
  if (!user) return <Redirect href="/login" />;

  return (
    <Tabs
      tabBar={(props) => <AppTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: isDark ? Palette.background.dark : Palette.background.light },
      }}
    >
      <Tabs.Screen name="dashboard" options={{ title: t('tab.dashboard') }} />
      <Tabs.Screen name="transactions" options={{ title: t('tab.transactions') }} />
      <Tabs.Screen name="categories" options={{ title: t('tab.categories') }} />
      <Tabs.Screen name="settings" options={{ title: t('tab.settings') }} />
    </Tabs>
  );
};

export default TabsLayout;
