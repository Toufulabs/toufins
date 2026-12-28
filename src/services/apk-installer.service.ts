import { File, Paths } from 'expo-file-system';
import * as IntentLauncher from 'expo-intent-launcher';

const APK_FILE_NAME = 'toufins-update.apk';
const ANDROID_PACKAGE_MIME = 'application/vnd.android.package-archive';
const ANDROID_VIEW_ACTION = 'android.intent.action.VIEW';
const FLAG_GRANT_READ_URI_PERMISSION = 1;

export interface InstallApkCallbacks {
  onProgress: (ratio: number | null) => void;
  onInstalling: () => void;
}

export const downloadAndInstallApk = async (
  url: string,
  { onProgress, onInstalling }: InstallApkCallbacks,
): Promise<void> => {
  const destination = new File(Paths.cache, APK_FILE_NAME);
  const file = await File.downloadFileAsync(url, destination, {
    idempotent: true,
    onProgress: ({ bytesWritten, totalBytes }) => {
      onProgress(totalBytes > 0 ? Math.min(1, bytesWritten / totalBytes) : null);
    },
  });

  onInstalling();
  await IntentLauncher.startActivityAsync(ANDROID_VIEW_ACTION, {
    data: file.contentUri,
    type: ANDROID_PACKAGE_MIME,
    flags: FLAG_GRANT_READ_URI_PERMISSION,
  });
};
