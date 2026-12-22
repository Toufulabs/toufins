import AsyncStorage from '@react-native-async-storage/async-storage';

const ACCESS_TOKEN_KEY = 'toufins.accessToken';
const REFRESH_TOKEN_KEY = 'toufins.refreshToken';

export interface StoredTokens {
  accessToken: string;
  refreshToken: string;
}

const getAccessToken = async (): Promise<string | null> =>
  AsyncStorage.getItem(ACCESS_TOKEN_KEY);

const getRefreshToken = async (): Promise<string | null> =>
  AsyncStorage.getItem(REFRESH_TOKEN_KEY);

const setTokens = async (tokens: StoredTokens): Promise<void> => {
  await AsyncStorage.multiSet([
    [ACCESS_TOKEN_KEY, tokens.accessToken],
    [REFRESH_TOKEN_KEY, tokens.refreshToken],
  ]);
};

const clear = async (): Promise<void> => {
  await AsyncStorage.multiRemove([ACCESS_TOKEN_KEY, REFRESH_TOKEN_KEY]);
};

export const tokenStore = {
  getAccessToken,
  getRefreshToken,
  setTokens,
  clear,
};
