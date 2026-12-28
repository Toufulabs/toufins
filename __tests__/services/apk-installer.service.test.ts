import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import * as IntentLauncher from 'expo-intent-launcher';
import { File } from 'expo-file-system';
import { downloadAndInstallApk } from '@/services/apk-installer.service';

jest.mock('expo-file-system', () => {
  class MockFile {
    static downloadFileAsync = jest.fn();
  }
  return { File: MockFile, Paths: { cache: '/cache' } };
});

jest.mock('expo-intent-launcher', () => ({ startActivityAsync: jest.fn() }));

const downloadMock = File.downloadFileAsync as unknown as jest.Mock<
  (...args: unknown[]) => Promise<{ contentUri: string }>
>;
const startActivityMock = IntentLauncher.startActivityAsync as unknown as jest.Mock<
  (...args: unknown[]) => Promise<unknown>
>;

describe('downloadAndInstallApk', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('mengunduh APK, melaporkan progress, lalu membuka installer', async () => {
    downloadMock.mockImplementation(async (_url, _dest, options) => {
      const opts = options as {
        idempotent: boolean;
        onProgress: (data: { bytesWritten: number; totalBytes: number }) => void;
      };
      expect(opts.idempotent).toBe(true);
      opts.onProgress({ bytesWritten: 50, totalBytes: 100 });
      opts.onProgress({ bytesWritten: 10, totalBytes: -1 });
      return { contentUri: 'content://com.toufins.app/file/toufins-update.apk' };
    });
    startActivityMock.mockResolvedValue({ resultCode: 0 });
    const onProgress = jest.fn();
    const onInstalling = jest.fn();

    await downloadAndInstallApk('https://example.com/toufins-v1.0.0.apk', {
      onProgress,
      onInstalling,
    });

    expect(downloadMock).toHaveBeenCalledTimes(1);
    expect(downloadMock.mock.calls[0][0]).toBe('https://example.com/toufins-v1.0.0.apk');
    expect(onProgress).toHaveBeenNthCalledWith(1, 0.5);
    expect(onProgress).toHaveBeenNthCalledWith(2, null);
    expect(onInstalling).toHaveBeenCalledTimes(1);
    expect(startActivityMock).toHaveBeenCalledWith('android.intent.action.VIEW', {
      data: 'content://com.toufins.app/file/toufins-update.apk',
      type: 'application/vnd.android.package-archive',
      flags: 1,
    });
  });

  it('meneruskan error saat unduhan gagal tanpa membuka installer', async () => {
    downloadMock.mockRejectedValue(new Error('jaringan gagal'));
    const onProgress = jest.fn();
    const onInstalling = jest.fn();

    await expect(
      downloadAndInstallApk('https://example.com/toufins-v1.0.0.apk', { onProgress, onInstalling }),
    ).rejects.toThrow('jaringan gagal');
    expect(onInstalling).not.toHaveBeenCalled();
    expect(startActivityMock).not.toHaveBeenCalled();
  });
});
