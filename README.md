# EcoBottle — Edukasi Daur Ulang Botol Plastik & Eco-Wallet

Aplikasi web edukasi lingkungan modern dan interaktif berbahasa Indonesia yang dibangun dengan **React (Vite)**, **Tailwind CSS v4**, dan **Lucide Icons**.

## Fitur Utama
- **Pemutar Video Edukasi MP4**: 4 episode animasi edukasi berformat `.mp4` dengan pemutar HTML5 kustom (putar/jeda, *seekbar*, kecepatan `1x`–`1.5x`, lompat bab, dan layar penuh).
- **Eco-Wallet (Dompet Hijau)**: Menampilkan saldo Rupiah, total botol terkumpul, estimasi berat plastik terselamatkan (kg), estimasi CO₂ dicegah, dan target lencana.
- **Setor Botol Plastik**: Mendukung **Input Manual** maupun simulasi **Scan Kode Drop-Box**, pilihan ukuran botol (`330 ml = Rp 200`, `600 ml = Rp 350`, `1,5 L = Rp 500`), dan pembaruan saldo otomatis.
- **Tukar Saldo (Redeem)**: Penukaran saldo menjadi Voucher Kantin & Belanja Hijau, Donasi Bibit Bakau, Saldo E-Wallet, dan Voucher Isi Ulang Tumbler.
- **Fakta & Panduan Pilah + Kuis Edukasi**: Panduan 3 langkah (*Kosongkan, Remas, Pisahkan Tutup*) serta kuis 3 soal berhadiah saldo bonus ke Eco-Wallet.
- **Persistensi `localStorage`**: Saldo, riwayat transaksi, dan progres kuis tersimpan otomatis di peramban.

## Mengganti Video Edukasi Lewat GitHub
Tidak ada tombol edit publik di halaman web. Untuk mengganti video edukasi nanti, cukup unggah (*upload/replace*) file `.mp4` Anda langsung ke folder `public/videos/` di repositori GitHub dengan nama file yang sama:
- `public/videos/episode-1.mp4`
- `public/videos/episode-2.mp4`
- `public/videos/episode-3.mp4`
- `public/videos/episode-4.mp4`

Tampilan dan judul episode juga dapat disesuaikan pada `src/data/ecoData.js`.

## Menjalankan Secara Lokal
```bash
npm install
npm run dev
```
