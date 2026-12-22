import { describe, expect, it } from '@jest/globals';
import { AppConfig, isApiConfigured, isApiConfiguredWith, isSafeHttpsUrl } from '@/lib/config';
import { readEnv } from '@/lib/env';

describe('AppConfig', () => {
  it('memiliki identitas aplikasi', () => {
    expect(AppConfig.appName).toBe('Toufins');
    expect(AppConfig.scheme).toBe('toufinsrn');
    expect(AppConfig.requestTimeoutMs).toBe(15000);
  });

  it('membaca konfigurasi sebagai string', () => {
    expect(typeof AppConfig.apiBaseUrl).toBe('string');
  });

  it('isApiConfigured mengikuti apiBaseUrl', () => {
    expect(isApiConfigured).toBe(isApiConfiguredWith(AppConfig.apiBaseUrl));
  });
});

describe('isApiConfiguredWith', () => {
  it('true bila url berisi', () => {
    expect(isApiConfiguredWith('http://localhost:5000')).toBe(true);
    expect(isApiConfiguredWith('  http://10.0.2.2:5000  ')).toBe(true);
  });

  it('menolak http publik dan kredensial di URL', () => {
    expect(isApiConfiguredWith('http://api.example.com')).toBe(false);
    expect(isApiConfiguredWith('http://192.168.1.10:5000')).toBe(true);
    expect(isApiConfiguredWith('http://192.168.evil.example.com')).toBe(false);
    expect(isApiConfiguredWith('http://172.32.0.1:5000')).toBe(false);
    expect(isApiConfiguredWith('http://192.168.1.x:5000')).toBe(false);
    expect(isApiConfiguredWith('http://10.0.0.5:5000')).toBe(true);
    expect(isApiConfiguredWith('http://127.0.0.1:5000')).toBe(true);
    expect(isApiConfiguredWith('http://172.16.0.1:5000')).toBe(true);
    expect(isApiConfiguredWith('http://8.8.8.8:5000')).toBe(false);
    expect(isApiConfiguredWith('https://user:pass@api.example.com')).toBe(false);
    expect(isApiConfiguredWith('https://api.example.com')).toBe(true);
  });

  it('false bila url kosong atau spasi', () => {
    expect(isApiConfiguredWith('')).toBe(false);
    expect(isApiConfiguredWith('   ')).toBe(false);
  });
});

describe('readEnv', () => {
  it('memakai fallback saat nilai undefined', () => {
    expect(readEnv('isi')).toBe('isi');
    expect(readEnv(undefined)).toBe('');
    expect(readEnv(undefined, 'cadangan')).toBe('cadangan');
    expect(readEnv('isi', 'cadangan')).toBe('isi');
  });
});

describe('isSafeHttpsUrl', () => {
  it('hanya menerima https tanpa kredensial', () => {
    expect(isSafeHttpsUrl('https://github.com/Toufulabs/toufins/releases')).toBe(true);
    expect(isSafeHttpsUrl('http://example.com')).toBe(false);
    expect(isSafeHttpsUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeHttpsUrl('bukan-url')).toBe(false);
  });
});
