# Expend

Expend adalah aplikasi pencatat pengeluaran pribadi dalam rupiah. Ketik satu baris seperti `Kopi Kenangan 25000 BCA 2 gelas`, atau pilih gambar bukti transfer. Expend menampilkan hasil pembacaan untuk diperiksa. Transaksi masuk ke buku pengeluaran setelah Anda memilih **Simpan transaksi**.

Data tersimpan di browser perangkat Anda. Anda dapat mulai mencatat tanpa membuat akun. Untuk membawa data ke perangkat lain, unduh cadangan JSON dan pulihkan di perangkat tujuan.

![Tampilan Expend untuk mencatat pengeluaran dari teks dan bukti transfer](public/og-image.png)

## Mencatat pengeluaran pertama

1. Buka **Catat** dan isi kolom **Baris pengeluaran** dengan `Kopi Kenangan 25000 BCA 2 gelas`.
2. Pilih **Buat pratinjau transaksi**. Periksa tanggal, penerima **Kopi Kenangan**, nominal **Rp 25.000**, sumber dana **BCA**, dan keterangan **2 gelas**. Semua kolom dapat diedit.
3. Pilih **Simpan transaksi**. Catatan pertama mendapat nomor `EXP-000001` dan muncul di riwayat. Jika tanggal, penerima, nominal, dan sumber dana cocok dengan transaksi lain, Expend menampilkan peringatan duplikat. Anda tetap dapat menyimpan dua pembayaran yang memang berbeda.

| Menu | Kegunaan |
| --- | --- |
| Catat | Mencatat dari teks atau gambar, memeriksa pratinjau, dan melihat riwayat percakapan. Teks yang sedang disusun tetap tersedia saat berpindah menu. |
| Daftar | Mencari transaksi, menyaring berdasarkan tanggal atau sumber dana, mengurutkan, mengedit, dan menghapus catatan. |
| Dasbor | Melihat total bulan berjalan, perbandingan dengan periode setara bulan lalu, dan grafik pengeluaran. |
| Pengaturan | Mengubah tema, memeriksa penyimpanan browser, mengunduh data, memulihkan cadangan, dan melihat versi aplikasi. |

Tombol bergambar mata menyamarkan nominal di layar menjadi **•••••**. Berkas hasil ekspor tetap berisi nominal asli.

## Format input teks

Tulis satu transaksi per baris dengan urutan berikut. Bagian dalam kurung siku bersifat opsional.

```text
[tanggal] penerima nominal sumber_dana [keterangan]
```

| Contoh | Hasil yang perlu diperiksa |
| --- | --- |
| `Mitra 10 50000 BCA belanja bahan` | Penerima **Mitra 10**, nominal Rp 50.000, sumber dana BCA. |
| `12/11 Kopi 25 rb Tunai` | Tanggal 12 November pada tahun berjalan, nominal Rp 25.000. |
| `2026-01-05 Sewa 1,5jt Mandiri kos` | Tanggal 5 Januari 2026, nominal Rp 1.500.000, keterangan **kos**. |

- **Tanggal.** Letakkan tanggal di awal. Gunakan format hari/bulan, hari/bulan/tahun, atau `YYYY-MM-DD`. Tanpa tanggal, Expend memakai hari ini menurut WIB (Asia/Jakarta). Tanggal kalender yang keliru memunculkan peringatan. Tanggal di masa depan harus diperbaiki sebelum disimpan.
- **Nominal.** Masukkan rupiah bulat dari 1 sampai 999.999.999.999. Bentuk seperti `100000`, `Rp 100.000`, `50rb`, dan `1,5 jt` didukung. Hasil akhir harus berupa rupiah utuh. Misalnya, `1,5 jt` valid dan `100,50` menghasilkan pecahan rupiah.
- **Sumber dana.** Letakkan nama bank atau dompet tepat setelah nominal. Pilihan yang dikenali mencakup Mandiri, BCA, BRI, BNI, Jago, SeaBank, GoPay, OVO, DANA, ShopeePay, dan Tunai. Alias seperti `livin`, `brimo`, dan `cash` juga dikenali. Pilih **Lainnya** di pratinjau untuk mengisi sumber sendiri.
- **Penerima dan keterangan.** Nama penerima dapat mengandung spasi dan angka. Batasnya 80 karakter untuk penerima dan sumber dana, serta 200 karakter untuk keterangan. Jika ada beberapa pasangan nominal dan sumber dana, periksa peringatannya sebelum menyimpan.

## Membaca bukti transfer

Pilih tombol gambar di **Catat**, lalu pilih bukti transfer dari perangkat. Expend membaca teks pada gambar menggunakan Tesseract.js di browser. Gambar diproses secara lokal. Pada pemakaian pertama, browser perlu terhubung ke internet untuk mengambil mesin OCR dan data bahasa Indonesia serta Inggris dari host aplikasi.

Expend memiliki pembaca khusus untuk format Mandiri/Livin, BCA, BRI, Jago, SeaBank, dan GoPay. Untuk format lain, aplikasi mencoba mengenali label pada bukti. Periksa penerima, tanggal, total yang didebit, dan sumber dana. Bukti buram atau tata letak baru dapat menghasilkan kolom kosong. Jika muncul peringatan status gagal, tertunda, atau dikembalikan, pastikan dana benar-benar terdebit sebelum menyimpan.

## Menyimpan dan memulihkan data

Transaksi tersimpan di IndexedDB pada profil browser yang digunakan. Menghapus data situs juga menghapus buku pengeluaran dan snapshot pemulihan. Di **Pengaturan**, Anda dapat meminta penyimpanan permanen dan mengunduh salinan ke luar browser.

| Kebutuhan | Pilihan | Isi |
| --- | --- | --- |
| Membuat cadangan lengkap atau pindah perangkat | **Unduh backup JSON** | Seluruh transaksi beserta nomor, UUID, dan waktu pembuatan. Berkas JSON disimpan tanpa enkripsi. |
| Membuka transaksi di spreadsheet | **Unduh CSV** | Seluruh transaksi dalam enam kolom, termasuk transaksi di luar filter aktif. CSV menyimpan nomor transaksi. UUID dan waktu pembuatan hanya tersedia di JSON. |
| Membatalkan pemulihan terakhir | **Pulihkan snapshot sebelum restore** | Salinan lokal buku pengeluaran sebelum data diganti. Tersedia selama snapshot masih tersimpan di browser tersebut. |

**Pemulihan mengganti seluruh isi buku pengeluaran pada perangkat tujuan.** Untuk memulihkan, buka **Pengaturan**, pilih berkas CSV atau JSON hasil ekspor Expend, periksa ringkasannya, lalu pilih **Ganti semua data**. Aplikasi memvalidasi berkas dan menyimpan snapshot sebelum mengganti transaksi. Kesalahan validasi membatalkan impor. Simpan salinan JSON terpisah jika Anda perlu mempertahankan beberapa generasi cadangan.

Berkas CSV memakai UTF-8 dengan BOM, tanggal `YYYY-MM-DD`, nominal bulat tanpa pemisah ribuan, dan urutan kolom berikut.

```csv
nomor transaksi unik,tanggal,penerima,nominal,sumber dana,keterangan tambahan
```

Nomor seperti `EXP-000001` dapat digunakan kembali setelah transaksi dihapus. Gunakan UUID di cadangan JSON jika perlu mencocokkan identitas transaksi antarberkas.

## Instalasi dan penggunaan offline

Buka aplikasi melalui HTTPS. Pada browser yang mendukung instalasi PWA, gunakan perintah instalasi dari menu browser. Setelah kunjungan pertama ke versi produksi selesai dan service worker aktif, Anda dapat membuka aplikasi dan mencatat pengeluaran saat offline. Untuk membaca bukti transfer secara offline, gunakan fitur OCR terlebih dahulu saat terhubung agar aset yang dibutuhkan tersimpan.

Pada Android dengan browser yang mendukung berbagi ke PWA, pilih Expend dari menu berbagi gambar. Jika pilihan itu tidak tersedia, gunakan tombol gambar di **Catat**.

## Menjalankan proyek

Gunakan Node.js 22 sesuai `.nvmrc` dan npm. Dari direktori repositori, jalankan perintah berikut lalu buka alamat yang ditampilkan Vite. Aplikasi dapat dijalankan tanpa kunci API atau konfigurasi backend.

```sh
npm ci
npm run dev
```

Untuk mencoba perilaku produksi, termasuk cache offline, jalankan kedua perintah berikut.

```sh
npm run build
npm run preview
```

| Perintah | Fungsi |
| --- | --- |
| `npm run typecheck` | Memeriksa tipe TypeScript. |
| `npm test` | Menjalankan unit test Vitest untuk parser, validasi, dan pengolahan data. |
| `npm run build` | Memeriksa tipe, membuat aplikasi produksi di `dist/`, dan menyiapkan cache service worker. |
| `npm audit --audit-level=high` | Memeriksa dependensi dengan ambang kegagalan yang digunakan CI. |
| `npx playwright install chromium` | Memasang browser untuk pengujian end-to-end. |
| `npm run test:e2e` | Membangun dan menjalankan aplikasi produksi di port 4174, lalu menguji alur pengguna dengan Chromium. |

### Struktur dan deployment

Antarmuka menggunakan React dan TypeScript. Dexie mengelola IndexedDB, Vite membangun aset statis, dan service worker menangani cache offline serta gambar yang dibagikan ke aplikasi.

| Lokasi | Tanggung jawab |
| --- | --- |
| `src/components/` | Tampilan Catat, Daftar, Dasbor, dan dialog pengguna. |
| `src/lib/` | Parser teks dan struk, OCR, validasi, penyimpanan, impor, dan ekspor. |
| `public/` dan `scripts/` | Manifest PWA, service worker, data bahasa OCR, dan persiapan aset saat build. |
| `e2e/` | Pengujian browser untuk pencatatan, pemulihan, OCR, dan penggunaan offline. |

Untuk deployment pada Cloudflare Pages atau host statis lain, gunakan `npm run build` dan publikasikan isi `dist/` di root domain melalui HTTPS. Jalur aset dan service worker dimulai dari `/`. Navigasi antarmenu menggunakan hash URL.

### Versi aplikasi

Nomor versi SemVer berasal dari field `version` di [package.json](package.json). Dialog **Pengaturan** membaca nilai tersebut melalui [version.ts](src/lib/version.ts). Pengujian Playwright membandingkan teks yang tampil dengan versi paket. Saat mengubah versi, jalankan `npm version <versi> --no-git-tag-version` agar metadata paket dan lockfile diperbarui bersama.

## Referensi dan kredit

Kebutuhan produk dan keputusan desain terdokumentasi di [PRD](PRD.md) dan [panduan desain](DESIGN.md). Analisis kualitas kode tersedia di [SonarQube Cloud](https://sonarcloud.io/project/overview?id=eiaiproject_Expend).

Arah visual menggunakan [antislop](https://github.com/miqdadbadjuber/anti-slop) oleh miqdadbadjuber dan [unslop](https://heydamir.design/unslop) oleh Damir Sokolovsky (CC BY 4.0). Ikon berasal dari [Lucide](https://lucide.dev).
