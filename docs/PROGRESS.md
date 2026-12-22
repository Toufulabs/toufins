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
  tambah, ubah, dan hapus transaksi.
- **Kategori dan periode** dapat dikelola dari aplikasi.
- **Pengaturan** berisi kartu profil, tema terang/gelap/sistem, versi aplikasi, dan logout.
- **Edit profil** untuk nama tampilan, nomor HP, tanggal lahir (lewat kalender), zona waktu,
  dan mata uang (pilihan lengkap dengan pencarian).
- **Notifikasi pembaruan aplikasi** saat rilis baru tersedia, lengkap dengan catatan rilis
  dan tombol menuju halaman rilis.
- **UI** mendukung mode gelap, loading skeleton, bottom sheet, toast, dan dialog konfirmasi.
- **Rebrand Toufins**: nama, logo, ikon, splash, palet navy/oranye/ice, package Android/iOS, scheme `toufinsrn`, dan kunci penyimpanan sudah memakai identitas Toufins.

## Rilis & lisensi

- Aplikasi Android dibagikan melalui APK di GitHub Releases. Build iOS masih ditunda.
- Kode sumber bersifat proprietary, bukan open source. Jangan menambahkan lisensi open source
  atau klaim "open source" pada dokumentasi.
- Jangan menulis nilai secret, kredensial, alamat internal, atau data pribadi di dokumen publik.

## Belum dikerjakan

- Build dan distribusi iOS setelah tersedia akun Apple Developer Program.
- Fitur lanjutan yang akan ditambahkan pada pembaruan berikutnya.
