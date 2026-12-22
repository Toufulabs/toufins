import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, Text, View } from 'react-native';

interface FilterChipProps {
  label: string;
  icon?: keyof typeof Ionicons.glyphMap;
  isActive?: boolean;
  onPress: () => void;
}

export const FilterChip = ({ label, icon, isActive = false, onPress }: FilterChipProps) => (
  <Pressable
    accessibilityRole="button"
    onPress={onPress}
    className={`shrink-0 flex-row items-center gap-1 rounded-2xl border px-3.5 py-2 ${
      isActive ? 'border-accent bg-accent' : 'border-transparent bg-brand-50 dark:bg-slate-900'
    }`}
  >
    {icon ? <Ionicons name={icon} size={13} color={isActive ? '#172B4D' : '#64748B'} /> : null}
    <Text
      className={`text-[13px] ${
        isActive
          ? 'font-bold text-brand-900'
          : 'font-semibold text-brand-500/75 dark:text-slate-300'
      }`}
    >
      {label}
    </Text>
    <View>
      <Ionicons name="chevron-down" size={12} color={isActive ? '#172B4D' : '#64748B'} />
    </View>
  </Pressable>
);
