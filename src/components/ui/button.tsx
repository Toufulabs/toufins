import { ActivityIndicator, Keyboard, Pressable, Text, View } from 'react-native';
import { useIsDarkMode } from '@/hooks/use-theme';
import type { ReactNode } from 'react';

export type ButtonVariant =
  'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'dangerOutline';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: ReactNode;
  isLoading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  className?: string;
}

const CONTAINER_BY_VARIANT: Record<ButtonVariant, string> = {
  primary:
    'bg-brand-500 active:bg-brand-600 border border-brand-500 dark:bg-accent dark:active:bg-accent-600 dark:border-accent',
  secondary:
    'bg-brand-50 active:bg-brand-100 border border-brand-100 dark:bg-slate-800 dark:active:bg-slate-700 dark:border-slate-700',
  outline:
    'bg-transparent border border-brand-200 dark:border-slate-700 active:bg-brand-50 dark:active:bg-slate-800',
  ghost: 'bg-transparent border border-transparent active:bg-brand-50 dark:active:bg-slate-800',
  danger: 'bg-red-600 active:bg-red-700 border border-red-600',
  dangerOutline:
    'bg-red-50 active:bg-red-100 border border-red-200 dark:bg-red-950/40 dark:border-red-900',
};

const LABEL_BY_VARIANT: Record<ButtonVariant, string> = {
  primary: 'text-white dark:text-brand-900',
  secondary: 'text-brand-500 dark:text-slate-100',
  outline: 'text-brand-500 dark:text-slate-100',
  ghost: 'text-brand-500 dark:text-brand-300',
  danger: 'text-white',
  dangerOutline: 'text-red-600 dark:text-red-400',
};

const PADDING_BY_SIZE: Record<ButtonSize, string> = {
  sm: 'px-4 py-2 rounded-xl',
  md: 'px-4 py-3 rounded-2xl',
  lg: 'px-5 py-3.5 rounded-2xl',
};

const TEXT_SIZE_BY_SIZE: Record<ButtonSize, string> = {
  sm: 'text-[13px]',
  md: 'text-[13px]',
  lg: 'text-[15px]',
};

export const Button = ({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  icon,
  isLoading = false,
  disabled = false,
  fullWidth = false,
  className = '',
}: ButtonProps) => {
  const isDark = useIsDarkMode();
  const isDisabled = disabled || isLoading;
  const spinnerColor =
    variant === 'primary'
      ? isDark
        ? '#172B4D'
        : '#FFFFFF'
      : variant === 'danger'
        ? '#FFFFFF'
        : isDark
          ? '#EAF2F8'
          : '#172B4D';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: isLoading }}
      disabled={isDisabled}
      onPress={() => {
        Keyboard.dismiss();
        onPress();
      }}
      className={`flex-row items-center justify-center gap-1.5 ${PADDING_BY_SIZE[size]} ${CONTAINER_BY_VARIANT[variant]} ${fullWidth ? 'w-full' : ''} ${isDisabled ? 'opacity-60' : ''} ${className}`}
    >
      {isLoading ? <ActivityIndicator size="small" color={spinnerColor} /> : icon}
      <Text className={`font-bold ${TEXT_SIZE_BY_SIZE[size]} ${LABEL_BY_VARIANT[variant]}`}>
        {label}
      </Text>
    </Pressable>
  );
};

interface IconButtonProps {
  icon: ReactNode;
  onPress: () => void;
  accessibilityLabel: string;
  className?: string;
  variant?: 'plain' | 'surface' | 'danger';
}

export const IconButton = ({
  icon,
  onPress,
  accessibilityLabel,
  className = '',
  variant = 'surface',
}: IconButtonProps) => {
  const surface =
    variant === 'surface'
      ? 'bg-white/15 active:bg-white/25'
      : variant === 'danger'
        ? 'bg-red-50 dark:bg-red-950/40'
        : 'bg-transparent';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      hitSlop={8}
      className={`h-11 w-11 items-center justify-center rounded-2xl ${surface} ${className}`}
    >
      <View>{icon}</View>
    </Pressable>
  );
};
