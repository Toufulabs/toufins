import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import { Linking, Platform } from 'react-native';
import { useAppUpdate } from '@/hooks/use-app-update';
import { downloadAndInstallApk } from '@/services/apk-installer.service';
import { appReleaseService } from '@/services/app-release.service';
import { useUpdateStore } from '@/stores/update-store';
import { createQueryWrapper } from '../test-utils/query-wrapper';

let mockApiConfigured = true;

jest.mock('@/lib/config', () => ({
  get isApiConfigured() {
    return mockApiConfigured;
  },
}));
jest.mock('@/lib/app-info', () => ({ APP_VERSION: '1.3.13' }));
jest.mock('@/services/app-release.service', () => ({ appReleaseService: { getLatest: jest.fn() } }));
jest.mock('@/services/apk-installer.service', () => ({ downloadAndInstallApk: jest.fn() }));

const getLatestMock = jest.mocked(appReleaseService.getLatest);
const downloadAndInstallMock = jest.mocked(downloadAndInstallApk);
const release = {
  version: '1.4.0',
  tag: 'v1.4.0',
  notes: '- Fitur baru',
  releaseUrl: 'https://github.com/Toufulabs/toufins/releases/tag/v1.4.0',
  publishedAt: '2026-12-19T00:00:00Z',
};
const releaseWithApk = {
  ...release,
  apkUrl: 'https://github.com/Toufulabs/toufins/releases/download/v1.4.0/toufins-v1.4.0.apk',
};
const originalPlatformOS = Platform.OS;
const setPlatformOS = (value: typeof Platform.OS) => {
  Object.defineProperty(Platform, 'OS', { value, configurable: true });
};

describe('useAppUpdate', () => {
  let openURLSpy: jest.SpiedFunction<typeof Linking.openURL>;

  beforeEach(() => {
    jest.clearAllMocks();
    useUpdateStore.setState({ dismissedVersion: null });
    mockApiConfigured = true;
    openURLSpy = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
    setPlatformOS('ios');
  });

  afterEach(() => {
    openURLSpy.mockRestore();
    setPlatformOS(originalPlatformOS);
  });

  it('aman saat rilis belum termuat', async () => {
    mockApiConfigured = false;
    const { Wrapper: wrapper } = createQueryWrapper();
    const { result } = await renderHook(() => useAppUpdate(), { wrapper });

    expect(result.current.release).toBeNull();
    expect(result.current.visible).toBe(false);
    await act(async () => {
      result.current.update();
      result.current.dismiss();
    });
    expect(openURLSpy).not.toHaveBeenCalled();
  });

  it('menampilkan pembaruan baru, membuka URL rilis, dan menyimpan Nanti', async () => {
    getLatestMock.mockResolvedValue(release);
    const { Wrapper: wrapper } = createQueryWrapper();
    const { result } = await renderHook(() => useAppUpdate(), { wrapper });

    await waitFor(() => expect(result.current.release).toEqual(release));
    expect(result.current.visible).toBe(true);
    expect(result.current.currentVersion).toBe('1.3.13');

    await act(async () => {
      result.current.update();
    });
    expect(openURLSpy).toHaveBeenCalledWith(release.releaseUrl);

    await act(async () => {
      result.current.dismiss();
    });
    expect(useUpdateStore.getState().dismissedVersion).toBe('1.4.0');
    expect(result.current.visible).toBe(false);
  });

  it('tidak menampilkan dialog untuk versi yang sudah di-lewati', async () => {
    useUpdateStore.setState({ dismissedVersion: '1.4.0' });
    getLatestMock.mockResolvedValue(release);
    const { Wrapper: wrapper } = createQueryWrapper();
    const { result } = await renderHook(() => useAppUpdate(), { wrapper });

    await waitFor(() => expect(result.current.release).toEqual(release));
    expect(result.current.visible).toBe(false);
  });

  it('tidak menampilkan dialog jika rilis tidak lebih baru', async () => {
    getLatestMock.mockResolvedValue({ ...release, version: '1.3.13' });
    const { Wrapper: wrapper } = createQueryWrapper();
    const { result } = await renderHook(() => useAppUpdate(), { wrapper });

    await waitFor(() => expect(result.current.release?.version).toBe('1.3.13'));
    expect(result.current.visible).toBe(false);

    await act(async () => {
      result.current.update();
    });
    expect(openURLSpy).toHaveBeenCalledWith(release.releaseUrl);
    await act(async () => {
      result.current.dismiss();
    });
    expect(useUpdateStore.getState().dismissedVersion).toBe('1.3.13');
  });

  it('jatuh ke browser saat rilis punya APK tapi platform bukan Android', async () => {
    getLatestMock.mockResolvedValue(releaseWithApk);
    const { Wrapper: wrapper } = createQueryWrapper();
    const { result } = await renderHook(() => useAppUpdate(), { wrapper });
    await waitFor(() => expect(result.current.release).toEqual(releaseWithApk));

    await act(async () => {
      result.current.update();
    });
    expect(openURLSpy).toHaveBeenCalledWith(release.releaseUrl);
    expect(downloadAndInstallMock).not.toHaveBeenCalled();
  });

  it('jatuh ke browser di Android bila backend belum mengirim apkUrl', async () => {
    setPlatformOS('android');
    getLatestMock.mockResolvedValue(release);
    const { Wrapper: wrapper } = createQueryWrapper();
    const { result } = await renderHook(() => useAppUpdate(), { wrapper });
    await waitFor(() => expect(result.current.release).toEqual(release));

    await act(async () => {
      result.current.update();
    });
    expect(openURLSpy).toHaveBeenCalledWith(release.releaseUrl);
    expect(downloadAndInstallMock).not.toHaveBeenCalled();
  });

  it('mengunduh dan membuka installer Android dengan progress', async () => {
    setPlatformOS('android');
    getLatestMock.mockResolvedValue(releaseWithApk);
    let progressCallback: ((ratio: number | null) => void) | null = null;
    let installingCallback: (() => void) | null = null;
    let resolveInstall: (() => void) | null = null;
    downloadAndInstallMock.mockImplementation((_url, callbacks) => {
      progressCallback = callbacks.onProgress;
      installingCallback = callbacks.onInstalling;
      return new Promise<void>((resolve) => {
        resolveInstall = resolve;
      });
    });
    const { Wrapper: wrapper } = createQueryWrapper();
    const { result } = await renderHook(() => useAppUpdate(), { wrapper });
    await waitFor(() => expect(result.current.release).toEqual(releaseWithApk));

    await act(async () => {
      result.current.update();
    });
    expect(downloadAndInstallMock).toHaveBeenCalledWith(
      releaseWithApk.apkUrl,
      expect.objectContaining({ onProgress: expect.any(Function), onInstalling: expect.any(Function) }),
    );
    expect(result.current.isDownloading).toBe(true);

    await act(async () => {
      progressCallback?.(0.4);
    });
    expect(result.current.downloadProgress).toBe(0.4);

    await act(async () => {
      installingCallback?.();
    });
    expect(result.current.isDownloading).toBe(false);
    expect(result.current.isInstalling).toBe(true);
    expect(result.current.downloadProgress).toBe(1);

    await act(async () => {
      resolveInstall?.();
      await Promise.resolve();
    });
    expect(result.current.isInstalling).toBe(false);
    expect(result.current.downloadProgress).toBeNull();
  });

  it('menampilkan error saat unduhan APK gagal', async () => {
    setPlatformOS('android');
    getLatestMock.mockResolvedValue(releaseWithApk);
    downloadAndInstallMock.mockRejectedValue(new Error('gagal'));
    const { Wrapper: wrapper } = createQueryWrapper();
    const { result } = await renderHook(() => useAppUpdate(), { wrapper });
    await waitFor(() => expect(result.current.release).toEqual(releaseWithApk));

    await act(async () => {
      result.current.update();
    });
    await waitFor(() =>
      expect(result.current.downloadError).toBe('Pembaruan gagal diunduh. Coba lagi.'),
    );
    expect(result.current.isDownloading).toBe(false);
    expect(result.current.isInstalling).toBe(false);
    expect(result.current.downloadProgress).toBeNull();
  });
});
