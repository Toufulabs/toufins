import { RefreshControl, ScrollView, View } from 'react-native';
import { useIsDarkMode } from '@/hooks/use-theme';
import { getIconColors } from '@/lib/theme';
import type { ReactNode } from 'react';

interface ScreenProps {
  children: ReactNode;
  className?: string;
}

export const Screen = ({ children, className = '' }: ScreenProps) => (
  <View className={`flex-1 bg-slate-50 dark:bg-slate-950 ${className}`}>{children}</View>
);

interface ScreenScrollProps {
  children: ReactNode;
  className?: string;
  contentClassName?: string;
  hasTabBar?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
}

export const ScreenScroll = ({
  children,
  className = '',
  contentClassName = '',
  hasTabBar = true,
  refreshing = false,
  onRefresh,
}: ScreenScrollProps) => {
  const refreshColor = getIconColors(useIsDarkMode()).refresh;

  return (
    <ScrollView
      className={`flex-1 bg-slate-50 dark:bg-slate-950 ${className}`}
      contentContainerClassName={`${hasTabBar ? 'pb-48' : 'pb-10'} ${contentClassName}`}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      refreshControl={
        onRefresh ? (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={refreshColor}
            colors={[refreshColor]}
          />
        ) : undefined
      }
    >
      {children}
    </ScrollView>
  );
};
