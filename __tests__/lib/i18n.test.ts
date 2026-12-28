import { afterEach, beforeEach, describe, expect, it } from '@jest/globals';
import i18n, { getLanguage, translate } from '@/lib/i18n';

describe('i18n', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('id');
  });

  afterEach(async () => {
    await i18n.changeLanguage('id');
  });

  it('memakai bahasa Indonesia sebagai default', () => {
    expect(getLanguage()).toBe('id');
    expect(translate('settings.title')).toBe('Pengaturan');
    expect(translate('settings.logout')).toBe('Keluar');
  });

  it('mendukung bahasa Inggris dan interpolasi', async () => {
    await i18n.changeLanguage('en');
    expect(getLanguage()).toBe('en');
    expect(translate('settings.title')).toBe('Settings');
    expect(translate('toast.categoryAdded', { name: 'Kopi' })).toBe('Category "Kopi" added.');
  });
});
