# EcoBottle — Edukasi Daur Ulang Botol Plastik & Eco-Wallet

Aplikasi web edukasi lingkungan modern dan interaktif berbahasa Indonesia yang dibangun dengan **React (Vite)**, **Tailwind CSS v4**, **Lucide Icons**, **Vercel Serverless Functions**, dan **Neon PostgreSQL**.

Seluruh data akun, sesi login, saldo Eco-Wallet, riwayat transaksi, dan klaim bonus kuis disimpan **sepenuhnya di database PostgreSQL** (tidak lagi menggunakan `localStorage` di peramban).

## Fitur Utama
- **Sistem Akun & Autentikasi Aman**:
  - Registrasi (`Daftar Baru`), login (`Masuk`), dan logout (`Keluar`) per pengguna.
  - Kata sandi di-*hash* menggunakan `crypto.scrypt` + *random salt* dan diverifikasi secara aman di server.
  - Sesi disimpan dalam tabel `sessions` di PostgreSQL menggunakan token *opaque* (di-*hash* SHA-256) melalui cookie `HttpOnly` & `SameSite=Lax`.
- **Eco-Wallet Berbasis Poin & Database**:
  - Setiap akun baru dimulai bersih dari `0 Poin`, `0 pcs`, dan `0,00 kg`.
  - Poin, botol terkumpul, estimasi berat plastik terselamatkan (kg), donasi bibit bakau, dan riwayat transaksi diambil langsung dari PostgreSQL.
  - Semua kalkulasi hadiah poin botol dari panitia, biaya penukaran voucher, dan penilaian kuis dilakukan di sisi server menggunakan query SQL atomik (mencegah manipulasi data dari klien maupun *race condition*).
- **Pemutar Video Edukasi MP4**: 4 episode animasi edukasi berformat `.mp4` dengan pemutar HTML5 kustom (putar/jeda, *seekbar*, kecepatan `1x`–`1.5x`, lompat bab, dan layar penuh).
- **Alur Setor Botol Sekolah (Tanpa Drop-Box)**:
  - Siswa membawa botol plastik bersih langsung ke **Admin / Panitia Sekolah** lalu menunjukkan **QR Code Pribadi (`QR Saya`)** dari akun masing-masing.
  - Admin/Panitia memindai QR Code siswa menggunakan kamera (**Panel Admin → Scan QR Siswa**) atau mencari nama/email siswa secara manual.
  - Admin memilih **produk × jumlah botol** (poin dihitung otomatis dari database `products`) **atau** memasukkan **jumlah poin manual**, lalu poin langsung masuk ke akun siswa secara otomatis (modal `QR Saya` melakukan pembaruan otomatis setiap beberapa detik).
- **Katalog Produk & Nilai Poin Dinamis (Khusus Admin)**:
  - Tabel `products` di PostgreSQL terisi otomatis dengan 3 jenis botol awal (`Botol Kecil 330 ml = 200 Poin`, `Botol Sedang 600 ml = 350 Poin`, `Botol Besar 1,5 L = 500 Poin`).
  - Admin dapat **menambah produk baru**, **mengubah nilai poin per botol**, **mengubah berat plastik (gram)**, **mengaktifkan/menonaktifkan**, atau **menghapus produk** langsung dari **Panel Admin → Produk & Poin**.
- **Katalog Hadiah / Voucher Dinamis (Khusus Admin)**:
  - Tabel `rewards` di PostgreSQL terisi otomatis dengan 4 pilihan awal (Voucher Kantin, Donasi Bibit Bakau, E-Wallet, Voucher Tumbler).
  - Admin dapat **menambah barang/voucher baru**, **mengubah harga poin/deskripsi/kategori**, **mengaktifkan/menonaktifkan**, atau **menghapus** item dari **Panel Admin → Hadiah / Voucher**.
- **Tukar Poin dengan QR Code Voucher**: Setiap penukaran dari daftar aktif menghasilkan **QR Code** yang bisa dipindai, disalin kodenya, diunduh (`.png`), serta dibuka kembali kapan saja di menu **Riwayat**.
- **Fakta & Panduan Pilah + Kuis Edukasi**: Panduan 3 langkah (*Kosongkan, Remas, Pisahkan Tutup*), tabel nilai poin produk langsung dari database, serta kuis 3 soal berhadiah bonus `+500 Poin` per jawaban benar (maksimal `1.500 Poin`, sekali klaim per akun).

## Struktur Database (`db/schema.sql`)
Tabel dibuat otomatis secara idempoten saat endpoint API pertama kali diakses, atau bisa dijalankan manual melalui `npm run db:migrate`:

| Tabel | Fungsi |
| --- | --- |
| `users` | Menyimpan akun pengguna (`id`, `name`, `email` unik, `password_hash`, `role` `user`/`admin`, `created_at`). |
| `sessions` | Menyimpan sesi login aktif (`token_hash` SHA-256, `user_id`, `expires_at`). |
| `wallets` | Menyimpan poin Eco-Wallet, total botol, total berat plastik, donasi bakau, dan status kuis per pengguna. |
| `products` | Menyimpan katalog produk/jenis botol yang dapat diubah admin (`id`, `name`, `size`, `example`, `points_per_unit`, `weight_grams`, `is_active`). |
| `rewards` | Menyimpan daftar barang/voucher penukaran poin yang dapat diubah admin (`id`, `title`, `partner`, `category`, `description`, `cost`, `code_prefix`, `requires_phone`, `is_tree_donation`, `is_active`). |
| `app_meta` | Menyimpan penanda inisialisasi/seed atomik agar data awal tidak terduplikasi saat *cold start*. |
| `transactions` | Mencatat seluruh riwayat masuk/keluar (`deposit`, `redeem`, `quiz`), kode voucher QR, dan waktu transaksi. |

## Daftar Endpoint API (`api/`)
| Endpoint | Metode | Auth | Deskripsi |
| --- | --- | --- | --- |
| `/api/health` | `GET` | Publik | Memeriksa status koneksi ke database PostgreSQL. |
| `/api/products` | `GET` | Publik | Mengembalikan daftar produk/botol aktif beserta nilai poin per botol dari database. |
| `/api/rewards` | `GET` | Publik | Mengembalikan daftar barang/voucher penukaran poin yang aktif dari database. |
| `/api/auth/register` | `POST` | Publik | Mendaftarkan akun siswa baru, membuat wallet awal (`0 Poin`), dan memulai sesi. |
| `/api/auth/login` | `POST` | Publik | Login siswa & login admin (menggunakan `ADMIN_EMAIL` + `ADMIN_PASSWORD`). |
| `/api/auth/logout` | `POST` | Opsional | Menghapus sesi dari database dan membersihkan cookie. |
| `/api/auth/me` | `GET` | Publik | Mengembalikan status login, profil akun (`role`), dan data Eco-Wallet terkini. |
| `/api/wallet/redeem` | `POST` | Wajib | Menukar poin secara atomik berdasarkan tabel `rewards` dan menghasilkan QR voucher. |
| `/api/wallet/quiz` | `POST` | Wajib | Memvalidasi jawaban kuis di server dan memberikan bonus sekali per akun. |
| `/api/wallet/reset` | `POST` | Wajib | Mereset poin dan riwayat milik akun yang sedang login ke `0 Poin`. |
| `/api/admin/overview` | `GET` | Admin | Statistik global, daftar seluruh akun, dan 100 transaksi terbaru. |
| `/api/admin/award` | `POST` | Admin | Mengirim poin ke akun siswa setelah scan QR (berdasarkan produk × jumlah atau poin manual). |
| `/api/admin/products` | `GET`/`POST` | Admin | Melihat semua produk (termasuk nonaktif) dan kelola produk (`create`, `update`, `delete`). |
| `/api/admin/rewards` | `GET`/`POST` | Admin | Melihat semua barang/voucher dan kelola penukaran (`create`, `update`, `delete`). |
| `/api/admin/users` | `POST` | Admin | Kelola akun (`adjust_balance`, `toggle_role`, `reset_wallet`, `delete_user`). |

## Mengaktifkan Akses Khusus Admin
Halaman login admin menggunakan **form "Masuk" yang sama** dengan siswa — pembedanya adalah **email admin** dan **kata sandi khusus** yang disimpan aman sebagai *environment variable* di Vercel (tidak di-*hardcode* di kode sumber).

1. Buka **Vercel Dashboard** → proyek **`project-eco-web`** → **Settings** → **Environment Variables**.
2. Tambahkan variabel bertipe **Sensitive**:
   - `ADMIN_PASSWORD` → kata sandi khusus admin Anda (minimal 6 karakter, disarankan kuat & unik).
   - `ADMIN_EMAIL` *(opsional)* → email khusus admin (jika tidak diisi, default-nya **`admin@ecobottle.id`**).
3. Lakukan **Redeploy** agar variabel environment aktif.
4. Masuk melalui tombol **Masuk** di website menggunakan `ADMIN_EMAIL` dan `ADMIN_PASSWORD`. Setelah masuk, tombol **Panel Admin** / **Scan QR Siswa & Panel Admin** otomatis muncul di navbar dan kartu Eco-Wallet.

> **Catatan keamanan:** Siswa tidak dapat menambahkan poin botol sendiri (endpoint setor mandiri telah dihapus). Email yang ditetapkan sebagai `ADMIN_EMAIL` dicadangkan dan tidak dapat didaftarkan oleh pengguna umum melalui form "Daftar Baru". Kata sandi khusus admin juga tidak dapat digunakan untuk masuk ke akun siswa biasa (`role = 'user'`).

## Menghubungkan Database (Neon Postgres) di Vercel
1. Buka **Vercel Dashboard** → pilih proyek **`project-eco-web`**.
2. Masuk ke tab **Storage** (atau **Integrations → Neon**) lalu buat/hubungkan database **Neon Postgres** (paket *Free*).
3. Vercel akan otomatis menambahkan variabel environment **`DATABASE_URL`** ke proyek.
4. Lakukan **Redeploy** (atau *push* ke branch `main`) agar deployment aktif menggunakan `DATABASE_URL`.
5. Tabel database (`users`, `sessions`, `wallets`, `products`, `transactions`) akan dibuat otomatis saat halaman pertama kali dibuka — atau jalankan `npm run db:migrate` secara manual.

## Menjalankan Secara Lokal
1. Instal dependensi:
   ```bash
   npm install
   ```
2. Salin `.env.example` menjadi `.env` dan isi `DATABASE_URL` dengan connection string Neon Postgres Anda:
   ```bash
   cp .env.example .env
   ```
3. Jalankan migrasi tabel (opsional, karena API juga melakukan inisialisasi otomatis):
   ```bash
   npm run db:migrate
   ```
4. Jalankan server pengembangan:
   ```bash
   npm run dev
   ```
   *(Gunakan `npx vercel dev` jika ingin menjalankan endpoint serverless `/api/*` bersamaan dengan frontend Vite di lokal.)*

## Mengganti Video Edukasi Lewat GitHub
Tidak ada tombol edit publik di halaman web. Untuk mengganti video edukasi, cukup unggah/timpa file `.mp4` di folder `public/videos/` dengan nama yang sama:
- `public/videos/episode-1.mp4`
- `public/videos/episode-2.mp4`
- `public/videos/episode-3.mp4`
- `public/videos/episode-4.mp4`

Judul, ringkasan, dan bab episode dapat disesuaikan di `src/data/ecoData.js`.

## Struktur Halaman (Multi-Page)
- `/` (**Beranda**) — Video edukasi utama, kartu ringkasan Eco-Wallet, dan navigasi cepat ke halaman lain.
- `/materi` (**Materi**) — Materi lengkap **Botol Plastik (PET #1)**, **Organik**, **Non-Organik**, dan **B3**, kode resin plastik `#1–#7`, serta tabel nilai poin botol dari database.
- `/denah` (**Denah**) — Peta interaktif titik pengumpulan sampah sekolah (**Pos Panitia QR**, **Organik**, **Non-Organik**, **Kotak B3**, dan **Kantin Tukar Voucher**).
- `/wallet` (**Eco-Wallet**) — Alur setor botol sekolah, saldo/poin, riwayat, dan katalog penukaran barang/voucher live dari database.
- `/kuis` (**Kuis**) — Kuis edukasi 3 soal berhadiah bonus poin.

## Mengganti Gambar Denah Asli Sekolah
Jika sekolah sudah memiliki gambar/foto denah sendiri, unggah file gambar tersebut ke GitHub di:
- `public/images/denah-sekolah.png`

Halaman `/denah` akan otomatis menampilkannya sebagai latar peta (posisi titik **A–E** dapat disesuaikan pada `MAP_POINTS` di `src/data/wasteMaterials.js`).

