import { beforeEach, describe, expect, it, jest } from '@jest/globals';

jest.mock('react-native', () => ({
  Platform: { OS: 'ios' },
}));

const ACCESS_TOKEN_KEY = 'toufins.accessToken';
const REFRESH_TOKEN_KEY = 'toufins.refreshToken';

const secureValues = new Map<string, string>();
const legacyValues = new Map<string, string>();
let platformOS = 'ios';
let secureAvailability: boolean | 'error' = true;
let legacyEntriesEmpty = false;
let isAvailableAsync: jest.Mock<() => Promise<boolean>>;
let getItemAsync: jest.Mock<(key: string) => Promise<string | null>>;
let deleteItemAsync: jest.Mock<(key: string) => Promise<void>>;
let multiGet: jest.Mock<
  (keys: readonly string[]) => Promise<[string, string | null][]>
>;
let multiRemove: jest.Mock<(keys: readonly string[]) => Promise<void>>;

const loadTokenStore = () => {
  jest.resetModules();
  jest.clearAllMocks();
  const asyncStorageModule = jest.requireMock<
    typeof import('@react-native-async-storage/async-storage')
  >('@react-native-async-storage/async-storage');
  const asyncStorage = asyncStorageModule.default ?? asyncStorageModule;
  const secureStore =
    jest.requireMock<typeof import('expo-secure-store')>('expo-secure-store');
  const reactNative = jest.requireMock<typeof import('react-native')>('react-native');

  reactNative.Platform.OS = platformOS as typeof reactNative.Platform.OS;
  isAvailableAsync = jest.mocked(secureStore.isAvailableAsync) as typeof isAvailableAsync;
  getItemAsync = jest.mocked(secureStore.getItemAsync) as typeof getItemAsync;
  deleteItemAsync = jest.mocked(secureStore.deleteItemAsync) as typeof deleteItemAsync;
  multiGet = jest.mocked(asyncStorage.multiGet) as typeof multiGet;
  multiRemove = jest.mocked(asyncStorage.multiRemove) as typeof multiRemove;

  isAvailableAsync.mockImplementation(async () => {
    if (secureAvailability === 'error') throw new Error('tidak tersedia');
    return secureAvailability;
  });
  getItemAsync.mockImplementation(async (key: string) => secureValues.get(key) ?? null);
  jest
    .mocked(secureStore.setItemAsync)
    .mockImplementation(async (key: string, value: string) => {
      secureValues.set(key, value);
    });
  deleteItemAsync.mockImplementation(async (key: string) => {
    secureValues.delete(key);
  });
  multiGet.mockImplementation(async (keys: readonly string[]) =>
    legacyEntriesEmpty
      ? []
      : keys.map((key) => [key, legacyValues.get(key) ?? null] as [string, string | null]),
  );
  jest
    .mocked(asyncStorage.multiSet)
    .mockImplementation(async (pairs: readonly (readonly [string, string])[]) => {
      pairs.forEach(([key, value]) => legacyValues.set(key, value));
    });
  multiRemove.mockImplementation(async (keys: readonly string[]) => {
    keys.forEach((key) => legacyValues.delete(key));
  });

  const module = jest.requireActual<typeof import('@/lib/token-store')>('@/lib/token-store');
  return module.tokenStore;
};

describe('tokenStore', () => {
  beforeEach(() => {
    secureValues.clear();
    legacyValues.clear();
    platformOS = 'ios';
    secureAvailability = true;
    legacyEntriesEmpty = false;
  });

  it('membaca token dari secure store dan memakai cache', async () => {
    secureValues.set(ACCESS_TOKEN_KEY, 'access-aman');
    secureValues.set(REFRESH_TOKEN_KEY, 'refresh-aman');
    const tokenStore = loadTokenStore();

    const [accessToken, refreshToken] = await Promise.all([
      tokenStore.getAccessToken(),
      tokenStore.getRefreshToken(),
    ]);

    expect(accessToken).toBe('access-aman');
    expect(refreshToken).toBe('refresh-aman');
    expect(getItemAsync).toHaveBeenCalledTimes(2);
    expect(multiGet).not.toHaveBeenCalled();
  });

  it('memigrasikan token lama ke secure store dan menghapus salinan plaintext', async () => {
    secureValues.set(ACCESS_TOKEN_KEY, 'access-sebagian');
    legacyValues.set(ACCESS_TOKEN_KEY, 'access-lama');
    legacyValues.set(REFRESH_TOKEN_KEY, 'refresh-lama');
    const tokenStore = loadTokenStore();

    expect(await tokenStore.getAccessToken()).toBe('access-lama');
    expect(secureValues.get(ACCESS_TOKEN_KEY)).toBe('access-lama');
    expect(secureValues.get(REFRESH_TOKEN_KEY)).toBe('refresh-lama');
    expect(legacyValues.size).toBe(0);
  });

  it('menghapus token lama yang tidak lengkap', async () => {
    legacyValues.set(REFRESH_TOKEN_KEY, 'refresh-sebagian');
    const tokenStore = loadTokenStore();

    expect(await tokenStore.getRefreshToken()).toBeNull();
    expect(legacyValues.size).toBe(0);
  });

  it('mengembalikan null bila tidak ada token tersimpan', async () => {
    legacyEntriesEmpty = true;
    const tokenStore = loadTokenStore();

    expect(await tokenStore.getAccessToken()).toBeNull();
    expect(multiRemove).not.toHaveBeenCalled();
  });

  it('memakai AsyncStorage di web', async () => {
    platformOS = 'web';
    legacyValues.set(ACCESS_TOKEN_KEY, 'access-web');
    legacyValues.set(REFRESH_TOKEN_KEY, 'refresh-web');
    const tokenStore = loadTokenStore();

    expect(await tokenStore.getAccessToken()).toBe('access-web');
    expect(isAvailableAsync).not.toHaveBeenCalled();

    await tokenStore.setTokens({ accessToken: 'access-baru', refreshToken: 'refresh-baru' });
    expect(legacyValues.get(ACCESS_TOKEN_KEY)).toBe('access-baru');
    expect(legacyValues.get(REFRESH_TOKEN_KEY)).toBe('refresh-baru');

    await tokenStore.clear();
    expect(legacyValues.size).toBe(0);
    expect(deleteItemAsync).not.toHaveBeenCalled();
  });

  it('memakai AsyncStorage bila secure store tidak tersedia atau error', async () => {
    secureAvailability = 'error';
    legacyValues.set(ACCESS_TOKEN_KEY, 'access-cadangan');
    legacyValues.set(REFRESH_TOKEN_KEY, 'refresh-cadangan');
    const tokenStore = loadTokenStore();

    expect(await tokenStore.getRefreshToken()).toBe('refresh-cadangan');

    secureAvailability = false;
    await tokenStore.setTokens({ accessToken: 'access-lain', refreshToken: 'refresh-lain' });
    expect(legacyValues.get(ACCESS_TOKEN_KEY)).toBe('access-lain');

    await tokenStore.clear();
    expect(legacyValues.size).toBe(0);
  });

  it('menyimpan dan menghapus token di secure store', async () => {
    legacyValues.set(ACCESS_TOKEN_KEY, 'access-plaintext');
    legacyValues.set(REFRESH_TOKEN_KEY, 'refresh-plaintext');
    const tokenStore = loadTokenStore();

    await tokenStore.setTokens({ accessToken: 'access-1', refreshToken: 'refresh-1' });
    expect(secureValues.get(ACCESS_TOKEN_KEY)).toBe('access-1');
    expect(secureValues.get(REFRESH_TOKEN_KEY)).toBe('refresh-1');
    expect(legacyValues.size).toBe(0);
    expect(await tokenStore.getAccessToken()).toBe('access-1');

    await tokenStore.clear();
    expect(secureValues.size).toBe(0);
    expect(await tokenStore.getAccessToken()).toBeNull();
    expect(await tokenStore.getRefreshToken()).toBeNull();
  });

  it('menolak token kosong', async () => {
    const tokenStore = loadTokenStore();

    await expect(
      tokenStore.setTokens({ accessToken: '', refreshToken: 'refresh-1' }),
    ).rejects.toThrow('Token tidak valid.');
    await expect(
      tokenStore.setTokens({ accessToken: 'access-1', refreshToken: '' }),
    ).rejects.toThrow('Token tidak valid.');
  });
});
