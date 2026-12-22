import { Keyboard, Pressable, Text, View } from 'react-native';

interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

interface SegmentedControlProps<T extends string> {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}

export const SegmentedControl = <T extends string>({
  options,
  value,
  onChange,
  className = '',
}: SegmentedControlProps<T>) => (
  <View className={`flex-row rounded-2xl bg-brand-50 p-1 dark:bg-slate-800 ${className}`}>
    {options.map((option) => {
      const isActive = option.value === value;
      return (
        <Pressable
          key={option.value}
          accessibilityRole="button"
          accessibilityState={{ selected: isActive }}
          onPress={() => {
            Keyboard.dismiss();
            onChange(option.value);
          }}
          className={`flex-1 items-center rounded-xl py-2 ${
            isActive ? 'bg-brand-500 dark:bg-accent' : 'bg-transparent'
          }`}
        >
          <Text
            className={`text-[13px] ${
              isActive
                ? 'font-bold text-white dark:text-brand-900'
                : 'font-semibold text-brand-500/70 dark:text-slate-400'
            }`}
          >
            {option.label}
          </Text>
        </Pressable>
      );
    })}
  </View>
);
