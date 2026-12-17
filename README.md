# RUTINKU v2 - pembaruan tanpa menghapus data

Aplikasi Cloudflare Pages + Pages Functions + Cloudflare D1 + PWA. GitHub menyimpan kode, D1 menyimpan data.

## Cara memperbarui aplikasi YANG SUDAH BERJALAN
1. **Jangan hapus database `rutinku-db`!** Semua tabel v2 tetap menggunakan struktur awal (`vehicles`, `services`, `bills`). Tidak ada migrasi tambahan.
2. Di repository GitHub `rutinku`, unggah/replace `public/index.html`, `public/sw.js`, `public/manifest.webmanifest`, `public/_headers`, kedua file `public/icons/*`, serta `functions/api/data.js`. Pertahankan `wrangler.jsonc` milik Anda yang punya ID D1 asli. `migrations/0001_init.sql` hanya untuk instalasi baru.
3. Commit ke branch `main`. Cloudflare Pages yang sudah terhubung akan mengerjakan deploy otomatis. Pastikan output directory `public` dan binding D1 bernama `DB`, database `rutinku-db`.
4. Setelah selesai, buka situs lalu lakukan refresh. Bila tampilan lama masih muncul, tutup-tab, buka ulang, atau hapus cache situs (service worker terbaru otomatis mengambil versi baru).
5. Uji melihat data lama, mengedit 1 catatan, menandai lunas, dan mengekspor CSV.

## FITUR
- Tambah / edit / hapus kendaraan, perawatan, dan tagihan.
- Pengingat jatuh tempo servis dan tagihan saat membuka aplikasi, jangka 3/7/14/30 hari (pengaturan disimpan di browser).
- Status tagihan lunas, terlambat, belum lunas. Riwayat tanggal pembayaran.
- Duplikasi tagihan untuk bulan berikutnya 1 klik (bukan penjadwalan otomatis di server).
- Laporan pengeluaran berdasarkan bulan, pengeluaran seluruh waktu dan tagihan belum lunas.
- Export CSV kendaraan, perawatan, tagihan agar bisa dicadangkan tiap saat.
- PWA (Android Chrome: menu > Instal aplikasi / Tambahkan ke layar utama; tergantung browser).

## KEAMANAN - WAJIB
**API versi ini tidak punya login bawaan.** Jangan memasukkan data pribadi sebelum melindungi website dan seluruh jalur API dengan Cloudflare Access. Masuk Dashboard Cloudflare > Zero Trust > Access > Applications > Add an application > Self-hosted; atur domain `rutinku.pages.dev` bila tersedia, dan kebijakan Allow hanya email Anda. Jika domain `pages.dev` tidak dapat dilindungi melalui alur Access yang tersedia bagi akun Anda, pasang custom domain yang sesuai lalu lindungi custom domain itu. Pastikan semua path termasuk `/api/*` dicakup; tes dalam jendela incognito untuk memastikan pengguna yang belum login diblokir. Matikan/batasi juga akses melalui hostname Pages lain dan preview jika dipakai. Jangan menaruh token/password di GitHub atau Javascript browser. Pengaturan Access dilakukan di akun Cloudflare, bukan dalam ZIP.

## BATASAN
- Data baru/mutasi butuh internet. Offline hanya dapat membuka kerangka tampilan tanpa mengirim data.
- Pengingat **di dalam aplikasi ketika dibuka**; bukan push notification otomatis saat aplikasi tertutup.
- Tagihan berulang tersedia melalui tombol `Bulan berikutnya` yang membuat entri baru, bukan auto-create server.
- Data dilimit 5000 baris per jenis. Data yang lebih besar memerlukan pagination.
- Tidak ada foto nota atau PDF; gunakan CSV untuk backup sementara.
- Backup database D1 secara terjadwal dari Cloudflare direkomendasikan.

Visual icon generated with Microsoft Copilot.
