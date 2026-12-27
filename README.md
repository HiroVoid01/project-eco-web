# EcoBottle — Edukasi Daur Ulang Botol Plastik & Eco-Wallet

Aplikasi web edukasi lingkungan modern dan interaktif berbahasa Indonesia yang dibangun dengan **React (Vite)**, **Tailwind CSS v4**, dan **Lucide Icons**.

## Fitur Utama
- **Pemutar Video Edukasi Interaktif**: Mendukung 4 episode materi daur ulang PET, kontrol pemutaran kustom, teks terjemahan Bahasa Indonesia, penanda bab, serta tombol **Ganti Video** langsung dari antarmuka (link YouTube, URL MP4/WebM, atau file video lokal).
- **Eco-Wallet (Dompet Hijau)**: Menampilkan saldo Rupiah, total botol terkumpul, estimasi berat plastik terselamatkan (kg), estimasi CO₂ dicegah, dan target lencana.
- **Setor Botol Plastik**: Mendukung **Input Manual** maupun simulasi **Scan Kode Drop-Box**, pilihan ukuran botol (`330 ml = Rp 200`, `600 ml = Rp 350`, `1,5 L = Rp 500`), dan pembaruan saldo otomatis.
- **Tukar Saldo (Redeem)**: Penukaran saldo menjadi Voucher Kantin & Belanja Hijau, Donasi Bibit Bakau, Saldo E-Wallet, dan Voucher Isi Ulang Tumbler.
- **Fakta & Panduan Pilah + Kuis Edukasi**: Panduan 3 langkah (*Kosongkan, Remas, Pisahkan Tutup*) serta kuis 3 soal berhadiah saldo bonus ke Eco-Wallet.
- **Persistensi `localStorage`**: Saldo, riwayat transaksi, progres kuis, dan kustomisasi video tersimpan otomatis di peramban.

## Cara Mengganti Video Edukasi
1. **Langsung di Aplikasi**: Klik tombol **"Ganti Video"** di bawah pemutar video, lalu masukkan link YouTube (`youtube.com/watch?v=...` atau `youtu.be/...`), URL `.mp4`/`.webm`, atau pilih file video lokal dari perangkat Anda.
2. **Melalui Kode Sumber**: Buka `src/data/ecoData.js` pada array `EDUCATIONAL_VIDEOS` dan tambahkan properti `customUrl: 'https://...'` (link YouTube atau MP4) pada episode yang diinginkan.

## Menjalankan Secara Lokal
```bash
npm install
npm run dev
```
