import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const ACCESS_TOKEN_KEY = 'toufins.accessToken';
const REFRESH_TOKEN_KEY = 'toufins.refreshToken';

export interface StoredTokens {
  accessToken: string;
  refreshToken: string;
}

const SECURE_STORE_OPTIONS = {
  keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
};

let cachedTokens: StoredTokens | null | undefined;
let loadPromise: Promise<StoredTokens | null> | null = null;

const isSecureStoreAvailable = async (): Promise<boolean> => {
  if (Platform.OS === 'web') return false;
  try {
    return await SecureStore.isAvailableAsync();
  } catch {
    return false;
  }
};

const clearLegacyTokens = async (): Promise<void> => {
  await AsyncStorage.multiRemove([ACCESS_TOKEN_KEY, REFRESH_TOKEN_KEY]);
};

const readStoredTokens = async (): Promise<StoredTokens | null> => {
  const secure = await isSecureStoreAvailable();
  if (secure) {
    const [accessToken, refreshToken] = await Promise.all([
      SecureStore.getItemAsync(ACCESS_TOKEN_KEY),
      SecureStore.getItemAsync(REFRESH_TOKEN_KEY),
    ]);
    if (accessToken && refreshToken) return { accessToken, refreshToken };
    if (accessToken || refreshToken) {
      await Promise.all([
        SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY),
        SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY),
      ]);
    }
  }

  const entries = await AsyncStorage.multiGet([ACCESS_TOKEN_KEY, REFRESH_TOKEN_KEY]);
  const accessToken = entries[0]?.[1] ?? null;
  const refreshToken = entries[1]?.[1] ?? null;
  if (!accessToken || !refreshToken) {
    if (accessToken || refreshToken) await clearLegacyTokens();
    return null;
  }

  const tokens = { accessToken, refreshToken };
  if (secure) {
    await Promise.all([
      SecureStore.setItemAsync(ACCESS_TOKEN_KEY, accessToken, SECURE_STORE_OPTIONS),
      SecureStore.setItemAsync(REFRESH_TOKEN_KEY, refreshToken, SECURE_STORE_OPTIONS),
    ]);
    await clearLegacyTokens();
  }
  return tokens;
};

const loadTokens = (): Promise<StoredTokens | null> => {
  if (cachedTokens !== undefined) return Promise.resolve(cachedTokens);
  loadPromise ??= readStoredTokens()
    .then((tokens) => {
      cachedTokens = tokens;
      return tokens;
    })
    .finally(() => {
      loadPromise = null;
    });
  return loadPromise;
};

const getAccessToken = async (): Promise<string | null> =>
  (await loadTokens())?.accessToken ?? null;

const getRefreshToken = async (): Promise<string | null> =>
  (await loadTokens())?.refreshToken ?? null;

const setTokens = async (tokens: StoredTokens): Promise<void> => {
  if (!tokens.accessToken || !tokens.refreshToken) {
    throw new Error('Token tidak valid.');
  }
  if (await isSecureStoreAvailable()) {
    await Promise.all([
      SecureStore.setItemAsync(ACCESS_TOKEN_KEY, tokens.accessToken, SECURE_STORE_OPTIONS),
      SecureStore.setItemAsync(REFRESH_TOKEN_KEY, tokens.refreshToken, SECURE_STORE_OPTIONS),
    ]);
    await clearLegacyTokens();
  } else {
    await AsyncStorage.multiSet([
      [ACCESS_TOKEN_KEY, tokens.accessToken],
      [REFRESH_TOKEN_KEY, tokens.refreshToken],
    ]);
  }
  cachedTokens = tokens;
};

const clear = async (): Promise<void> => {
  cachedTokens = null;
  const removals: Promise<unknown>[] = [clearLegacyTokens()];
  if (await isSecureStoreAvailable()) {
    removals.push(
      SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY),
      SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY),
    );
  }
  await Promise.all(removals);
};

export const tokenStore = {
  getAccessToken,
  getRefreshToken,
  setTokens,
  clear,
};
