import { readEnv } from '@/lib/env';

export const AppConfig = {
  appName: 'Toufins',
  scheme: 'toufinsrn',
  apiBaseUrl: readEnv(process.env.EXPO_PUBLIC_API_BASE_URL),
  requestTimeoutMs: 15_000,
} as const;

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '10.0.2.2', '::1']);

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
      (LOCAL_HOSTS.has(parsed.hostname) || parsed.hostname.startsWith('192.168.'))
    );
  } catch {
    return false;
  }
};

export const isApiConfigured = isApiConfiguredWith(AppConfig.apiBaseUrl);
