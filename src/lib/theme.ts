export const Palette = {
  brand: '#172B4D',
  brandStrong: '#0F1F38',
  brandDeep: '#0A265F',
  brandSoft: '#EAF2F8',
  accent: '#FF8A36',
  accentStrong: '#E56F1F',
  accentSoft: '#FFE3CF',
  income: '#16A34A',
  incomeSoft: '#DCFCE7',
  incomeDark: '#4ADE80',
  expense: '#DC2626',
  expenseSoft: '#FEE2E2',
  expenseDark: '#F87171',
  warning: '#FF8A36',
  neutral: '#5A6C87',
  background: { light: '#F8F9FB', dark: '#0B1120' },
  surface: { light: '#FFFFFF', dark: '#111C2E' },
  border: { light: '#DBE5F1', dark: '#1E293B' },
  text: { light: '#172B4D', dark: '#F1F5F9' },
  muted: { light: '#5A6C87', dark: '#94A3B8' },
} as const;

export const ChartColors = [
  '#172B4D',
  '#FF8A36',
  '#2B466B',
  '#8BB8E8',
  '#FFB26B',
  '#5A6C87',
  '#0A265F',
  '#E56F1F',
  '#B9D0E6',
  '#64748B',
] as const;

export const TabBarHeight = 58;
export const TabBarBottomOffset = 10;

export const IconColors = {
  light: {
    active: '#172B4D',
    checkmark: '#172B4D',
    spinner: '#172B4D',
    refresh: '#172B4D',
    accent: '#FF8A36',
  },
  dark: {
    active: '#FF8A36',
    checkmark: '#FF8A36',
    spinner: '#EAF2F8',
    refresh: '#EAF2F8',
    accent: '#FF8A36',
  },
} as const;

export const getIconColors = (isDark: boolean) => (isDark ? IconColors.dark : IconColors.light);

export const CardShadow = {
  shadowColor: '#172B4D',
  shadowOffset: { width: 0, height: 8 },
  shadowOpacity: 0.06,
  shadowRadius: 20,
  elevation: 3,
} as const;
