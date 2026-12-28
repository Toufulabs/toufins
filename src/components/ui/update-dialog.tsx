import Ionicons from '@expo/vector-icons/Ionicons';
import { useTranslation } from 'react-i18next';
import { ScrollView, Text, View } from 'react-native';
import { BottomSheet } from '@/components/ui/bottom-sheet';
import { Button } from '@/components/ui/button';
import { ProgressBar } from '@/components/ui/progress-bar';
import { useIsDarkMode } from '@/hooks/use-theme';
import { getIconColors } from '@/lib/theme';
import type { AppRelease } from '@/types';

const formatNotes = (raw: string): string =>
  raw
    .split('\n')
    .map((line) => line.replace(/^#+\s*/, '').replace(/\*\*/g, ''))
    .join('\n')
    .trim();

interface UpdateDialogProps {
  visible: boolean;
  currentVersion: string;
  release: AppRelease;
  onUpdate: () => void;
  onDismiss: () => void;
  isDownloading?: boolean;
  isInstalling?: boolean;
  downloadProgress?: number | null;
  downloadError?: string | null;
}

export const UpdateDialog = ({
  visible,
  currentVersion,
  release,
  onUpdate,
  onDismiss,
  isDownloading = false,
  isInstalling = false,
  downloadProgress = null,
  downloadError = null,
}: UpdateDialogProps) => {
  const { t } = useTranslation();
  const colors = getIconColors(useIsDarkMode());
  const notes = formatNotes(release.notes);
  const isBusy = isDownloading || isInstalling;
  const updateLabel = isInstalling
    ? t('ui.openingInstaller')
    : isDownloading
      ? downloadProgress === null
        ? t('ui.downloading')
        : t('ui.downloadingPercent', { percent: Math.round(downloadProgress * 100) })
      : t('ui.updateNow');

  return (
    <BottomSheet
      visible={visible}
      title={t('ui.updateTitle')}
      subtitle={t('ui.updateSubtitle', { version: release.version })}
      onClose={onDismiss}
    >
      <View className="gap-4">
        <View className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/60">
          <Text className="text-xs font-semibold tracking-wide uppercase text-slate-500 dark:text-slate-400">
            {t('ui.installedVersion')}
          </Text>
          <Text className="mt-1 text-base font-bold text-slate-900 dark:text-slate-100">
            {currentVersion}
          </Text>
        </View>

        <View>
          <Text className="text-xs font-semibold tracking-wide uppercase text-slate-500 dark:text-slate-400">
            {t('ui.releaseNotes')}
          </Text>
          <ScrollView className="mt-2 max-h-52">
            <Text className="text-sm leading-6 text-slate-700 dark:text-slate-300">
              {notes.length > 0
                ? notes
                : t('ui.noReleaseNotes')}
            </Text>
          </ScrollView>
        </View>

        {isDownloading && downloadProgress !== null ? (
          <ProgressBar value={downloadProgress} color={colors.active} />
        ) : null}

        {downloadError ? (
          <Text className="text-sm font-semibold text-red-600 dark:text-red-400">
            {downloadError}
          </Text>
        ) : null}

        <View className="gap-2">
          <Button
            label={updateLabel}
            size="lg"
            fullWidth
            isLoading={isBusy}
            disabled={isBusy}
            onPress={onUpdate}
            icon={
              isBusy ? undefined : (
                <Ionicons name="download-outline" size={18} color="#FFFFFF" />
              )
            }
          />
          <Button
            label={t('ui.later')}
            variant="ghost"
            size="lg"
            fullWidth
            disabled={isBusy}
            onPress={onDismiss}
          />
        </View>
      </View>
    </BottomSheet>
  );
};
