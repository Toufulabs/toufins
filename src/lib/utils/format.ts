import { getLanguage, i18n } from '@/lib/i18n';

const MONTH_NAMES_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
] as const;

const MONTH_NAMES_EN = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

const SHORT_MONTH_NAMES_ID = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
] as const;

const SHORT_MONTH_NAMES_EN = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

const DAY_NAMES_ID = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'] as const;
const DAY_NAMES_EN = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;

export const getMonthNames = (): readonly string[] =>
  i18n.language === 'en' ? MONTH_NAMES_EN : MONTH_NAMES_ID;

export const getShortMonthNames = (): readonly string[] =>
  i18n.language === 'en' ? SHORT_MONTH_NAMES_EN : SHORT_MONTH_NAMES_ID;

export const getDayNames = (): readonly string[] =>
  i18n.language === 'en' ? DAY_NAMES_EN : DAY_NAMES_ID;

const groupThousands = (digits: string, separator: string): string => {
  const groups: string[] = [];
  for (let end = digits.length; end > 0; end -= 3) {
    groups.unshift(digits.slice(Math.max(0, end - 3), end));
  }
  return groups.join(separator);
};

const decimalSeparator = (): string => (getLanguage() === 'en' ? '.' : ',');

export const formatCurrency = (amount: number): string => {
  const rounded = Math.round(Number.isFinite(amount) ? amount : 0);
  const sign = rounded < 0 ? '-' : '';
  const grouped = groupThousands(Math.abs(rounded).toString(), getLanguage() === 'en' ? ',' : '.');
  return `${sign}Rp${grouped}`;
};

export const formatCompactCurrency = (amount: number): string => {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';
  const sep = decimalSeparator();
  if (abs >= 1_000_000_000) {
    const value = (abs / 1_000_000_000).toFixed(1).replace('.', sep);
    return `${sign}Rp${value} ${getLanguage() === 'en' ? 'B' : 'M'}`;
  }
  if (abs >= 1_000_000) {
    const value = (abs / 1_000_000).toFixed(1).replace('.', sep);
    return `${sign}Rp${value} ${getLanguage() === 'en' ? 'M' : 'jt'}`;
  }
  if (abs >= 10_000) {
    const suffix = getLanguage() === 'en' ? 'K' : 'rb';
    return `${sign}Rp${Math.round(abs / 1_000)} ${suffix}`;
  }
  return formatCurrency(amount);
};

export const parseCurrencyInput = (value: string): number => {
  const digits = value.replace(/[^\d]/g, '');
  return digits.length === 0 ? 0 : Number.parseInt(digits, 10);
};

export const formatAmountInput = (value: string): string => {
  const digits = value.replace(/[^\d]/g, '');
  if (digits.length === 0) return '';
  return groupThousands(digits, getLanguage() === 'en' ? ',' : '.');
};

export const formatDate = (value: Date | string): string => {
  const date = typeof value === 'string' ? parseDateOnly(value) : value;
  return `${pad2(date.getDate())} ${getShortMonthNames()[date.getMonth()]} ${date.getFullYear()}`;
};

export const formatMonthYear = (value: Date | string): string => {
  const date = typeof value === 'string' ? parseDateOnly(value) : value;
  return `${getMonthNames()[date.getMonth()]} ${date.getFullYear()}`;
};

export const toDateOnly = (date: Date): string =>
  `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;

export const parseDateOnly = (value: string): Date => {
  const [year, month, day] = value.slice(0, 10).split('-').map(Number);
  return new Date(year, (month ?? 1) - 1, day ?? 1);
};

export const formatDayDate = (value: Date | string): string => {
  const date = typeof value === 'string' ? parseDateOnly(value) : value;
  const weekday = getDayNames()[(date.getDay() + 6) % 7];
  return `${weekday}, ${formatDate(date)}`;
};

export const formatPercent = (ratio: number): string =>
  `${(ratio * 100).toFixed(1).replace('.', decimalSeparator())}%`;

export const pad2 = (value: number): string => value.toString().padStart(2, '0');
