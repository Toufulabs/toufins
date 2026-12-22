import { readEnv } from '@/lib/env';

export const AppConfig = {
  appName: 'Toufins',
  scheme: 'toufinsrn',
  apiBaseUrl: readEnv(process.env.EXPO_PUBLIC_API_BASE_URL),
  requestTimeoutMs: 15_000,
} as const;

const LOCAL_HOSTS = new Set(['localhost', '::1']);

const isPrivateIpv4 = (hostname: string): boolean => {
  const parts = hostname.split('.');
  if (parts.length !== 4) return false;
  const octets = parts.map((part) => (/^\d{1,3}$/.test(part) ? Number(part) : Number.NaN));
  if (octets.some((octet) => Number.isNaN(octet))) return false;
  const [first, second] = octets;
  return (
    first === 10 ||
    first === 127 ||
    (first === 172 && second >= 16 && second <= 31) ||
    (first === 192 && second === 168)
  );
};

export const isSafeHttpsUrl = (value: string): boolean => {
  try {
    const url = new URL(value.trim());
    return url.protocol === 'https:' && !url.username && !url.password;
  } catch {
    return false;
  }
};

export const isApiConfiguredWith = (url: string): boolean => {
  try {
    const parsed = new URL(url.trim());
    if (parsed.username || parsed.password) return false;
    if (parsed.protocol === 'https:') return true;
    return (
      parsed.protocol === 'http:' &&
      (LOCAL_HOSTS.has(parsed.hostname) || isPrivateIpv4(parsed.hostname))
    );
  } catch {
    return false;
  }
};

export const isApiConfigured = isApiConfiguredWith(AppConfig.apiBaseUrl);
