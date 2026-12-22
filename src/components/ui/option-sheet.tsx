import Ionicons from '@expo/vector-icons/Ionicons';
import { memo, useCallback } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { BottomSheet } from '@/components/ui/bottom-sheet';
import { useIsDarkMode } from '@/hooks/use-theme';
import { getIconColors } from '@/lib/theme';

export interface SheetOption {
  value: string | null;
  label: string;
}

interface OptionSheetProps {
  visible: boolean;
  title: string;
  options: SheetOption[];
  selectedValue: string | null;
  onSelect: (value: string | null) => void;
  onClose: () => void;
}

interface OptionRowProps {
  option: SheetOption;
  isSelected: boolean;
  isLast: boolean;
  checkmarkColor: string;
  onPress: (value: string | null) => void;
}

const OptionRowBase = ({ option, isSelected, isLast, checkmarkColor, onPress }: OptionRowProps) => (
  <Pressable
    accessibilityRole="button"
    accessibilityState={{ selected: isSelected }}
    onPress={() => onPress(option.value)}
    className={`flex-row items-center justify-between py-3.5 ${
      isLast ? '' : 'border-b border-slate-100 dark:border-slate-800'
    }`}
  >
    <Text
      className={`text-[15px] ${
        isSelected
          ? 'font-semibold text-brand-600 dark:text-brand-300'
          : 'text-slate-700 dark:text-slate-200'
      }`}
    >
      {option.label}
    </Text>
    {isSelected ? (
      <View>
        <Ionicons name="checkmark-circle" size={20} color={checkmarkColor} />
      </View>
    ) : null}
  </Pressable>
);

const OptionRow = memo(OptionRowBase);

export const OptionSheet = ({
  visible,
  title,
  options,
  selectedValue,
  onSelect,
  onClose,
}: OptionSheetProps) => {
  const colors = getIconColors(useIsDarkMode());

  const handlePress = useCallback(
    (value: string | null) => {
      onSelect(value);
      onClose();
    },
    [onClose, onSelect],
  );

  const renderItem = useCallback(
    ({ item, index }: { item: SheetOption; index: number }) => (
      <OptionRow
        option={item}
        isSelected={item.value === selectedValue}
        isLast={index === options.length - 1}
        checkmarkColor={colors.checkmark}
        onPress={handlePress}
      />
    ),
    [colors.checkmark, handlePress, options.length, selectedValue],
  );

  return (
    <BottomSheet visible={visible} title={title} onClose={onClose}>
      <FlatList
        data={options}
        keyExtractor={(option) => option.value ?? 'all'}
        renderItem={renderItem}
        className="max-h-96"
        showsVerticalScrollIndicator={false}
        initialNumToRender={12}
        maxToRenderPerBatch={12}
        windowSize={5}
        removeClippedSubviews
      />
    </BottomSheet>
  );
};
