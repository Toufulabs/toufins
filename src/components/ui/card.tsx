import { View } from 'react-native';
import type { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
}

export const Card = ({ children, className = '' }: CardProps) => (
  <View
    className={`rounded-[2rem] border border-brand-100 bg-white dark:border-slate-800 dark:bg-slate-900 ${className}`}
  >
    {children}
  </View>
);
