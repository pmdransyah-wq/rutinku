# RUTINKU - PWA + Cloudflare D1

Aplikasi kendaraan dan tagihan berbasis **Cloudflare Pages Functions + D1**, source di GitHub. Data tidak disimpan di GitHub.

## Persiapan
1. Buat repository GitHub, unggah seluruh **isi folder proyek** ini (jangan ZIP-nya sebagai satu file).
2. Di Cloudflare, buat D1 database bernama `rutinku-db` (menu **Workers & Pages > D1 SQL Database** atau lokasi menu D1 yang berlaku).
3. Salin **database ID** D1 ke `wrangler.jsonc` menggantikan `GANTI_DENGAN_DATABASE_ID`.
4. Jalankan migrasi dengan Wrangler setelah login:

   ```sh
   npx wrangler login
   npx wrangler d1 migrations apply rutinku-db --remote
   ```

5. Cloudflare dashboard > Workers & Pages > Create > Pages > **Connect to Git** > pilih repo.
6. Pengaturan build: **Framework preset None**, **Build command kosong** (jika harus diisi gunakan `echo Ready`), **Build output directory `public`**, **Root directory repo root**. Pastikan dukungan Pages Functions aktif.
7. Periksa binding `DB` mengarah ke D1 `rutinku-db` di environment **production**. Jika wrangler.jsonc digunakan, database ID harus sesuai dan konfigurasi tersebut menjadi sumber kebenaran. Deploy ulang setelah binding diubah.
8. Buka alamat `https://<nama-proyek>.pages.dev` lalu uji tambah kendaraan, tagihan, servis, dan reload.
9. **WAJIB sebelum memasukkan data pribadi:** Proteksi seluruh hostname aplikasi, termasuk `/api/*`, dengan **Cloudflare Access (Zero Trust)**, misalnya autentikasi email satu orang. Tanpa Access, siapa saja dengan URL aplikasi bisa membaca atau mengubah data. Jangan menyimpan token rahasia di GitHub/frontend.

## Instal di HP
Buka situs HTTPS hasil deploy di Chrome Android > menu titik tiga > **Instal aplikasi** atau **Tambahkan ke layar utama**. Dukungan berbeda per browser. PWA dapat dibuka seperti aplikasi biasa, tetapi API D1 memerlukan koneksi internet; belum ada antrean tulis offline.

## Struktur
- `public/`: antarmuka + manifest + service worker + ikon.
- `functions/api/data.js`: API CRUD ke D1.
- `migrations/0001_init.sql`: struktur database.
- `wrangler.jsonc`: binding Cloudflare.

## Perhatian
- Versi awal: catat servis, daftar kendaraan, tagihan, lunasi/batalkan, hapus, ringkasan dan pengingat saat membuka aplikasi.
- Jika kendaraan dihapus, servis terkait ikut terhapus; kaitan tagihan dilepas.
- Belum tersedia login bawaan, foto nota, tagihan berulang otomatis, edit detail, atau notifikasi push. Gunakan Cloudflare Access.
- Perlu koneksi internet untuk menambah dan mengubah data. Backup D1 secara berkala.
- Semua data tersimpan di Cloudflare D1 sesudah deployment dan konfigurasi benar. GitHub hanya menyimpan **kode**.

Visual icon generated with Microsoft Copilot.
