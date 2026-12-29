# Catatan Pengembangan Toufins

Dokumen ringkas status produk dan fitur aplikasi Toufins.

## Ringkasan

Toufins adalah aplikasi mobile pencatat pemasukan dan pengeluaran bulanan dengan dukungan
beberapa periode. Aplikasi dibangun dengan Expo/React Native, TypeScript, dan NativeWind.
Data pengguna disimpan dan dihitung oleh backend REST terpisah.

- Nama aplikasi: Toufins
- Paket Android: `com.toufins.app`
- Ikon & splash: tema navy Toufins dengan mark putih/oranye
- Skema tautan aplikasi: `toufinsrn://`
- Versi aplikasi mengikuti `package.json`

## Fitur saat ini

- **Login Google** melalui backend, dengan sesi yang tetap aktif saat aplikasi dibuka kembali.
- **Beranda** berisi sapaan pengguna, avatar profil, pemilih periode, ringkasan saldo, total
  seluruh periode, kartu statistik, rincian kategori, dan transaksi terbaru.
- **Transaksi** mendukung pencarian, filter periode/kategori/tipe, infinite scroll, serta
  tambah, ubah, dan hapus transaksi. Setiap transaksi punya jumlah barang (`quantity`,
  minimal 1) yang bisa diisi di formulir dan ditampilkan sebagai penanda seperti `3x`;
  nominal `amount` tetap menjadi total transaksi.
- **Kategori dan periode** dapat dikelola dari aplikasi.
- **Pengaturan** berisi kartu profil, tema terang/gelap/sistem, pilihan bahasa Indonesia/English, versi aplikasi, dan logout.
- **Edit profil** untuk nama tampilan, nomor HP, tanggal lahir (lewat kalender), zona waktu,
  dan mata uang (pilihan lengkap dengan pencarian).
- **Pembaruan aplikasi di dalam aplikasi (Android)**: saat rilis baru tersedia, pengguna bisa
  mengunduh APK universal langsung dari dialog pembaruan dengan progres unduhan, lalu sistem
  Android membuka layar pemasangan sehingga cukup konfirmasi Install/Update tanpa mencari file
  manual. Backend menyertakan `apkUrl` dari aset rilis universal; bila tidak tersedia atau di
  platform lain, tombol tetap membuka halaman rilis.
- **UI** mendukung mode gelap, loading skeleton, bottom sheet, toast, dan dialog konfirmasi.
- **Multi-bahasa**: dukungan Indonesia dan English memakai `i18next` + `react-i18next`; semua teks UI, validasi, toast, dialog, accessibility label, nama bulan/hari, serta format angka/mata uang mengikuti bahasa aktif. Bahasa disimpan di preferensi pengguna dan dipilih dari Pengaturan. Pesan mentah dari backend dan nama data pengguna tetap ditampilkan apa adanya.
- **Rebrand Toufins**: nama, logo, ikon, splash, palet navy/oranye/ice, package Android/iOS, scheme `toufinsrn`, dan kunci penyimpanan sudah memakai identitas Toufins.
- **Redesign UI**: gaya visual diperbarui mengikuti referensi kartu/blok warna tebal dengan palet Toufins tetap (navy, oranye, ice): header hero navy dengan bentuk dekoratif dan garis diagonal halus, label kecil di atas judul header, sheet konten putih membulat yang menumpuk header di semua tab, ringkasan arus kas putih dengan saldo besar + tombol sembunyikan saldo, pill persentase pemasukan/pengeluaran, kartu kategori horizontal berwarna, daftar transaksi polos, chip filter/periode pill lembut, kartu tema berikon di Pengaturan, daftar kategori/periode tanpa kartu berat, tipografi ekstra tebal, squircle ikon, dan komponen UI yang konsisten di terang dan gelap.

## Rilis & lisensi

- Aplikasi Android dibagikan melalui APK di GitHub Releases. Build iOS masih ditunda.
- Kode sumber bersifat proprietary, bukan open source. Jangan menambahkan lisensi open source
  atau klaim "open source" pada dokumentasi.
- Jangan menulis nilai secret, kredensial, alamat internal, atau data pribadi di dokumen publik.

## Belum dikerjakan

- Build dan distribusi iOS setelah tersedia akun Apple Developer Program.
- Fitur lanjutan yang akan ditambahkan pada pembaruan berikutnya.
