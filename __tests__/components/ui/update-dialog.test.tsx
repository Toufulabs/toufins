import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render } from '@testing-library/react-native';
import { UpdateDialog } from '@/components/ui/update-dialog';
import { UpdateDialogHost } from '@/components/ui/update-dialog-host';
import { useAppUpdate } from '@/hooks/use-app-update';

jest.mock('@/hooks/use-app-update', () => ({ useAppUpdate: jest.fn() }));

const mockUseAppUpdate = jest.mocked(useAppUpdate);
const release = {
  version: '1.4.0',
  tag: 'v1.4.0',
  notes: '## Perubahan\n- **Fitur** baru\n- Perbaikan bug',
  releaseUrl: 'https://github.com/Toufulabs/toufins/releases/tag/v1.4.0',
  apkUrl: 'https://github.com/Toufulabs/toufins/releases/download/v1.4.0/toufins-v1.4.0.apk',
  publishedAt: '2026-12-19T00:00:00Z',
};

describe('UpdateDialog', () => {
  it('menampilkan versi, catatan rilis, dan aksi tombol', async () => {
    const onUpdate = jest.fn();
    const onDismiss = jest.fn();
    const { getByText } = await render(
      <UpdateDialog
        visible
        currentVersion="1.3.13"
        release={release}
        onUpdate={onUpdate}
        onDismiss={onDismiss}
      />,
    );

    expect(getByText('Pembaruan tersedia')).toBeTruthy();
    expect(getByText('Versi 1.4.0 sudah dirilis')).toBeTruthy();
    expect(getByText('1.3.13')).toBeTruthy();
    expect(getByText('Perubahan\n- Fitur baru\n- Perbaikan bug')).toBeTruthy();

    await fireEvent.press(getByText('Update Sekarang'));
    expect(onUpdate).toHaveBeenCalledTimes(1);
    await fireEvent.press(getByText('Nanti'));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it('menampilkan catatan cadangan bila notes kosong', async () => {
    const { getByText } = await render(
      <UpdateDialog
        visible
        currentVersion="1.3.13"
        release={{ ...release, notes: '   ' }}
        onUpdate={jest.fn()}
        onDismiss={jest.fn()}
      />,
    );
    expect(
      getByText('Catatan rilis belum tersedia. Buka halaman rilis GitHub untuk detailnya.'),
    ).toBeTruthy();
  });

  it('menampilkan status mengunduh dengan dan tanpa persentase', async () => {
    const { getByText, rerender } = await render(
      <UpdateDialog
        visible
        currentVersion="1.3.13"
        release={release}
        onUpdate={jest.fn()}
        onDismiss={jest.fn()}
        isDownloading
        downloadProgress={0.42}
      />,
    );
    expect(getByText('Mengunduh... 42%')).toBeTruthy();

    await rerender(
      <UpdateDialog
        visible
        currentVersion="1.3.13"
        release={release}
        onUpdate={jest.fn()}
        onDismiss={jest.fn()}
        isDownloading
        downloadProgress={null}
      />,
    );
    expect(getByText('Mengunduh pembaruan...')).toBeTruthy();
  });

  it('menampilkan status membuka installer dan pesan gagal', async () => {
    const { getByText } = await render(
      <UpdateDialog
        visible
        currentVersion="1.3.13"
        release={release}
        onUpdate={jest.fn()}
        onDismiss={jest.fn()}
        isInstalling
        downloadError="Pembaruan gagal diunduh. Coba lagi."
      />,
    );
    expect(getByText('Membuka pemasang...')).toBeTruthy();
    expect(getByText('Pembaruan gagal diunduh. Coba lagi.')).toBeTruthy();
  });
});

describe('UpdateDialogHost', () => {
  it('tidak merender apa pun saat belum ada rilis', async () => {
    mockUseAppUpdate.mockReturnValue({
      visible: false,
      release: null,
      currentVersion: '1.3.13',
      dismiss: jest.fn(),
      update: jest.fn(),
      isDownloading: false,
      isInstalling: false,
      downloadProgress: null,
      downloadError: null,
    });
    const { toJSON } = await render(<UpdateDialogHost />);
    expect(toJSON()).toBeNull();
  });

  it('merender dialog dan meneruskan aksi', async () => {
    const dismiss = jest.fn();
    const update = jest.fn();
    mockUseAppUpdate.mockReturnValue({
      visible: true,
      release,
      currentVersion: '1.3.13',
      dismiss,
      update,
      isDownloading: false,
      isInstalling: false,
      downloadProgress: null,
      downloadError: null,
    });
    const { getByText } = await render(<UpdateDialogHost />);
    await fireEvent.press(getByText('Update Sekarang'));
    expect(update).toHaveBeenCalledTimes(1);
    await fireEvent.press(getByText('Nanti'));
    expect(dismiss).toHaveBeenCalledTimes(1);
  });
});
