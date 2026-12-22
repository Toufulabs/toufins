import { Text, View } from 'react-native';
import type { ReactNode } from 'react';

interface SectionHeaderProps {
  title: string;
  action?: ReactNode;
  className?: string;
}

export const SectionHeader = ({ title, action, className = '' }: SectionHeaderProps) => (
  <View className={`mb-3 flex-row items-center justify-between ${className}`}>
    <Text className="text-lg font-extrabold tracking-tight text-brand-500 dark:text-brand-50">
      {title}
    </Text>
    {action}
  </View>
);
