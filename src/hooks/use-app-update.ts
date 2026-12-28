import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Linking, Platform } from 'react-native';
import { APP_VERSION } from '@/lib/app-info';
import { isApiConfigured } from '@/lib/config';
import { translate } from '@/lib/i18n';
import { queryKeys } from '@/lib/query-keys';
import { isNewerVersion } from '@/lib/version';
import { downloadAndInstallApk } from '@/services/apk-installer.service';
import { appReleaseService } from '@/services/app-release.service';
import { useUpdateStore } from '@/stores/update-store';

const RELEASE_STALE_TIME_MS = 6 * 60 * 60 * 1000;

export const useAppUpdate = () => {
  const releaseQuery = useQuery({
    queryKey: queryKeys.appRelease.latest,
    queryFn: appReleaseService.getLatest,
    enabled: isApiConfigured,
    staleTime: RELEASE_STALE_TIME_MS,
    retry: 1,
  });
  const dismissedVersion = useUpdateStore((state) => state.dismissedVersion);
  const dismissVersion = useUpdateStore((state) => state.dismiss);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isInstalling, setIsInstalling] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState<number | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  const release = releaseQuery.data ?? null;
  const isAvailable = release !== null && isNewerVersion(release.version, APP_VERSION);
  const visible = release !== null && isAvailable && dismissedVersion !== release.version;

  const dismiss = () => {
    if (release !== null) dismissVersion(release.version);
  };

  const update = () => {
    if (release === null) return;
    if (Platform.OS !== 'android' || !release.apkUrl) {
      void Linking.openURL(release.releaseUrl);
      return;
    }

    setDownloadError(null);
    setIsDownloading(true);
    setIsInstalling(false);
    setDownloadProgress(null);

    void downloadAndInstallApk(release.apkUrl, {
      onProgress: (ratio) => setDownloadProgress(ratio),
      onInstalling: () => {
        setIsDownloading(false);
        setIsInstalling(true);
        setDownloadProgress(1);
      },
    })
      .then(() => {
        setIsInstalling(false);
        setDownloadProgress(null);
      })
      .catch(() => {
        setIsDownloading(false);
        setIsInstalling(false);
        setDownloadProgress(null);
        setDownloadError(translate('ui.updateFailed'));
      });
  };

  return {
    visible,
    release,
    currentVersion: APP_VERSION,
    dismiss,
    update,
    isDownloading,
    isInstalling,
    downloadProgress,
    downloadError,
  };
};
