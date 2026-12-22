import Ionicons from '@expo/vector-icons/Ionicons';
import { memo, useCallback, useMemo, useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { BottomSheet } from '@/components/ui/bottom-sheet';
import { SelectField } from '@/components/ui/select-field';
import { TextField } from '@/components/ui/text-field';
import { useIsDarkMode } from '@/hooks/use-theme';
import { getIconColors } from '@/lib/theme';

export interface SearchSelectOption {
  value: string;
  label: string;
}

interface SearchSelectFieldProps {
  label: string;
  value: string | null;
  placeholder: string;
  options: SearchSelectOption[];
  onChange: (value: string) => void;
  icon?: keyof typeof Ionicons.glyphMap;
  error?: string | null;
  searchPlaceholder?: string;
  emptyText?: string;
}


interface SearchSelectRowProps {
  option: SearchSelectOption;
  isSelected: boolean;
  isLast: boolean;
  checkmarkColor: string;
  onPress: (value: string) => void;
}

const SearchSelectRowBase = ({
  option,
  isSelected,
  isLast,
  checkmarkColor,
  onPress,
}: SearchSelectRowProps) => (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: isSelected }}
      onPress={() => onPress(option.value)}
      className={`flex-row items-center justify-between py-3.5 ${
        isLast ? '' : 'border-b border-slate-100 dark:border-slate-800'
      }`}
    >
      <Text
        className={`flex-1 pr-2 text-[15px] ${
          isSelected
            ? 'font-semibold text-brand-600 dark:text-brand-300'
            : 'text-slate-700 dark:text-slate-200'
        }`}
      >
        {option.label}
      </Text>
      {isSelected ? (
        <Ionicons name="checkmark-circle" size={20} color={checkmarkColor} />
      ) : null}
    </Pressable>
);

const SearchSelectRow = memo(SearchSelectRowBase);

export const SearchSelectField = ({
  label,
  value,
  placeholder,
  options,
  onChange,
  icon,
  error,
  searchPlaceholder = 'Cari...',
  emptyText = 'Tidak ada pilihan yang cocok.',
}: SearchSelectFieldProps) => {
  const colors = getIconColors(useIsDarkMode());
  const [visible, setVisible] = useState(false);
  const [query, setQuery] = useState('');
  const normalized = query.trim().toLowerCase();
  const filtered = useMemo(
    () =>
      normalized.length === 0
        ? options
        : options.filter((option) => option.label.toLowerCase().includes(normalized)),
    [normalized, options],
  );

  const close = useCallback(() => {
    setVisible(false);
    setQuery('');
  }, []);

  const select = useCallback(
    (nextValue: string) => {
      onChange(nextValue);
      close();
    },
    [close, onChange],
  );

  const renderItem = useCallback(
    ({ item, index }: { item: SearchSelectOption; index: number }) => (
      <SearchSelectRow
        option={item}
        isSelected={item.value === value}
        isLast={index === filtered.length - 1}
        checkmarkColor={colors.checkmark}
        onPress={select}
      />
    ),
    [colors.checkmark, filtered.length, select, value],
  );

  return (
    <>
      <SelectField
        label={label}
        value={value}
        placeholder={placeholder}
        icon={icon}
        error={error}
        onPress={() => setVisible(true)}
      />
      <BottomSheet visible={visible} title={label} onClose={close}>
        <View className="gap-3">
          <TextField
            value={query}
            onChangeText={setQuery}
            placeholder={searchPlaceholder}
            autoCorrect={false}
            autoCapitalize="none"
            leftAdornment={<Ionicons name="search-outline" size={16} color="#94A3B8" />}
          />
          <FlatList
            data={filtered}
            keyExtractor={(option) => option.value}
            renderItem={renderItem}
            ListEmptyComponent={
              <Text className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
                {emptyText}
              </Text>
            }
            className="max-h-80"
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            initialNumToRender={12}
            maxToRenderPerBatch={12}
            windowSize={5}
            removeClippedSubviews
          />
        </View>
      </BottomSheet>
    </>
  );
};
