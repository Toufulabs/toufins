import Ionicons from '@expo/vector-icons/Ionicons';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Text, View } from 'react-native';
import { Button } from '@/components/ui/button';
import { useIsDarkMode } from '@/hooks/use-theme';
import { getIconColors } from '@/lib/theme';
import type { ReactNode } from 'react';

interface LoadingStateProps {
  message?: string;
}

export const LoadingState = ({ message }: LoadingStateProps) => {
  const colors = getIconColors(useIsDarkMode());
  const { t } = useTranslation();

  return (
    <View className="flex-1 items-center justify-center gap-3 py-16">
      <ActivityIndicator size="large" color={colors.spinner} />
      <Text className="text-sm text-slate-500 dark:text-slate-400">{message ?? t('ui.loading')}</Text>
    </View>
  );
};

interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  action?: ReactNode;
}

export const EmptyState = ({
  title,
  description,
  icon = 'file-tray-outline',
  action,
}: EmptyStateProps) => (
  <View className="items-center justify-center gap-3 px-6 py-12">
    <View className="h-16 w-16 items-center justify-center rounded-2xl bg-accent-50 dark:bg-slate-800">
      <Ionicons name={icon} size={28} color="#FF8A36" />
    </View>
    <Text className="text-center text-base font-extrabold text-brand-500 dark:text-brand-50">
      {title}
    </Text>
    {description ? (
      <Text className="text-center text-sm leading-5 text-slate-500 dark:text-slate-400">
        {description}
      </Text>
    ) : null}
    {action ? <View className="mt-2">{action}</View> : null}
  </View>
);

interface ErrorStateProps {
  message: string;
  onRetry?: () => void;
}

export const ErrorState = ({ message, onRetry }: ErrorStateProps) => {
  const { t } = useTranslation();

  return (
  <View className="items-center justify-center gap-4 px-6 py-12">
    <View className="h-16 w-16 items-center justify-center rounded-2xl bg-red-50 dark:bg-red-950/40">
      <Ionicons name="alert-circle-outline" size={30} color="#DC2626" />
    </View>
    <Text className="text-center text-sm leading-5 text-slate-600 dark:text-slate-300">
      {message}
    </Text>
    {onRetry ? <Button label={t('ui.retry')} variant="secondary" size="sm" onPress={onRetry} /> : null}
  </View>
  );
};
