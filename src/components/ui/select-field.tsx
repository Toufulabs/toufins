import Ionicons from '@expo/vector-icons/Ionicons';
import { Keyboard, Pressable, Text, View } from 'react-native';

interface SelectFieldProps {
  label?: string;
  value: string | null;
  placeholder: string;
  icon?: keyof typeof Ionicons.glyphMap;
  error?: string | null;
  onPress: () => void;
}

export const SelectField = ({
  label,
  value,
  placeholder,
  icon,
  error,
  onPress,
}: SelectFieldProps) => {
  const hasValue = Boolean(value);

  return (
    <View>
      {label ? (
        <Text className="mb-1.5 text-[10px] font-extrabold tracking-[0.14em] text-brand-500/70 uppercase dark:text-slate-400">
          {label}
        </Text>
      ) : null}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        onPress={() => {
          Keyboard.dismiss();
          onPress();
        }}
        className={`flex-row items-center gap-2 rounded-2xl border bg-white px-4 py-3.5 active:bg-brand-50 dark:bg-slate-900 dark:active:bg-slate-800 ${
          error ? 'border-red-400 dark:border-red-500' : 'border-brand-100 dark:border-slate-700'
        }`}
      >
        {icon ? <Ionicons name={icon} size={17} color="#5A6C87" /> : null}
        <Text
          numberOfLines={1}
          className={`flex-1 text-base ${
            hasValue
              ? 'font-semibold text-brand-500 dark:text-brand-50'
              : 'text-slate-400 dark:text-slate-500'
          }`}
        >
          {value ?? placeholder}
        </Text>
        <Ionicons name="chevron-down" size={17} color="#94A3B8" />
      </Pressable>
      {error ? (
        <Text className="mt-1 text-[11px] font-medium text-red-600 dark:text-red-400">{error}</Text>
      ) : null}
    </View>
  );
};
