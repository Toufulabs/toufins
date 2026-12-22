import { Text, TextInput, View } from 'react-native';
import type { ReactNode } from 'react';
import type { TextInputProps } from 'react-native';

interface TextFieldProps extends TextInputProps {
  label?: string;
  error?: string | null;
  helper?: string;
  leftAdornment?: ReactNode;
  rightAdornment?: ReactNode;
  containerClassName?: string;
}

export const TextField = ({
  label,
  error,
  helper,
  leftAdornment,
  rightAdornment,
  containerClassName = '',
  className = '',
  ...inputProps
}: TextFieldProps) => (
  <View className={containerClassName}>
    {label ? (
      <Text className="mb-1.5 text-[10px] font-extrabold tracking-[0.14em] text-brand-500/70 uppercase dark:text-slate-400">
        {label}
      </Text>
    ) : null}
    <View
      className={`flex-row items-center gap-2 rounded-2xl border bg-white px-4 py-3 dark:bg-slate-900 ${
        error ? 'border-red-400 dark:border-red-500' : 'border-brand-100 dark:border-slate-700'
      }`}
    >
      {leftAdornment}
      <TextInput
        accessibilityLabel={inputProps.accessibilityLabel ?? label ?? inputProps.placeholder}
        accessibilityHint={error ?? helper}
        className={`flex-1 py-0 text-base font-semibold text-brand-500 dark:text-brand-50 ${className}`}
        placeholderTextColor="#94A3B8"
        {...inputProps}
      />
      {rightAdornment}
    </View>
    {error ? (
      <Text accessibilityLiveRegion="polite" className="mt-1 text-[11px] font-medium text-red-600 dark:text-red-400">{error}</Text>
    ) : helper ? (
      <Text className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">{helper}</Text>
    ) : null}
  </View>
);
