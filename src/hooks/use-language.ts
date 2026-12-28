import { useEffect } from 'react';
import { getLanguage, i18n } from '@/lib/i18n';
import { usePreferencesStore } from '@/stores/preferences-store';
import type { Language } from '@/types';

export const useLanguageSync = (): Language => {
  const language = usePreferencesStore((state) => state.language);

  useEffect(() => {
    void i18n.changeLanguage(language);
  }, [language]);

  return getLanguage();
};

export const useLanguageMode = () => {
  const language = usePreferencesStore((state) => state.language);
  const setLanguage = usePreferencesStore((state) => state.setLanguage);
  return { language, setLanguage };
};
