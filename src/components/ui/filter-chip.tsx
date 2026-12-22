import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, Text, View } from 'react-native';
import { useIsDarkMode } from '@/hooks/use-theme';
import { getIconColors } from '@/lib/theme';

interface FilterChipProps {
  label: string;
  icon?: keyof typeof Ionicons.glyphMap;
  isActive?: boolean;
  onPress: () => void;
}

export const FilterChip = ({ label, icon, isActive = false, onPress }: FilterChipProps) => {
  const activeColor = getIconColors(useIsDarkMode()).active;

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      className={`shrink-0 flex-row items-center gap-1 rounded-full border px-3.5 py-2 ${
        isActive
          ? 'border-brand-500 bg-brand-50 dark:border-brand-300 dark:bg-brand-50/15'
          : 'border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900'
      }`}
    >
      {icon ? <Ionicons name={icon} size={12} color={isActive ? activeColor : '#94A3B8'} /> : null}
      <Text
        className={`text-[13px] font-medium ${
          isActive ? 'text-brand-700 dark:text-brand-50' : 'text-slate-600 dark:text-slate-300'
        }`}
      >
        {label}
      </Text>
      <View>
        <Ionicons name="chevron-down" size={12} color={isActive ? activeColor : '#94A3B8'} />
      </View>
    </Pressable>
  );
};
