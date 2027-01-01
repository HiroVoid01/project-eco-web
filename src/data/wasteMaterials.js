export const WASTE_CATEGORIES = [
  {
    id: 'botol-plastik',
    label: 'Botol Plastik',
    shortLabel: 'Botol Plastik',
    badge: 'PET #1 · Poin Eco-Wallet',
    colorKey: 'emerald',
    decompTime: '±450 tahun di alam',
    summary:
      'Botol air mineral dan minuman ringan bening umumnya terbuat dari plastik PET (#1) yang bernilai daur ulang tinggi. Botol ini bisa dikumpulkan di Pos EcoBottle untuk diubah menjadi poin sekolah.',
    binColor: 'Hijau / Khusus PET',
    accepted: [
      'Botol air mineral bening (330 ml, 600 ml, 1,5 L)',
      'Botol teh, isotonik, dan jus berbahan PET #1',
      'Botol dalam kondisi kosong, kering, dan bersih dari sisa cairan',
      'Tutup botol plastik HDPE (dikumpulkan terpisah di wadah tutup)',
    ],
    rejected: [
      'Botol berisi sisa minuman manis atau minyak goreng',
      'Botol bekas pestisida, cairan pembersih, atau bahan kimia (masuk B3)',
      'Gelas/kemasan styrofoam kotor dan sedotan sekali pakai',
    ],
    steps: [
      {
        title: 'Kosongkan & Bilas',
        detail: 'Habiskan isi botol dan bilas singkat agar tidak berbau atau menarik semut saat disimpan panitia.',
      },
      {
        title: 'Remas & Pipihkan',
        detail: 'Tekan botol hingga pipih supaya kapasitas karung penyimpanan lebih hemat hingga 3× lipat.',
      },
      {
        title: 'Pisahkan Tutup & Label',
        detail: 'Tutup berjenis HDPE memiliki titik leleh berbeda dari badan botol PET, pisahkan agar kualitas daur ulang tinggi.',
      },
      {
        title: 'Serahkan ke Pos Panitia',
        detail: 'Bawa ke Meja Panitia EcoBottle, tunjukkan "QR Saya", lalu poin otomatis masuk ke akunmu.',
      },
    ],
    management: [
      'Pencacahan menjadi serpihan (PET flakes) dan pencucian industri.',
      'Dilebur menjadi pelet plastik untuk botol daur ulang (rPET) atau serat tekstil.',
      'Di sekolah: dikumpulkan terpusat lalu dijual ke bank sampah/mitra daur ulang resmi.',
    ],
    funFact: 'Mendaur ulang 1 ton botol plastik PET dapat menghemat sekitar 75% energi dibanding membuat plastik baru dari minyak bumi.',
  },
  {
    id: 'organik',
    label: 'Sampah Organik',
    shortLabel: 'Organik',
    badge: 'Hijau · Mudah Terurai',
    colorKey: 'lime',
    decompTime: '2 minggu – 3 bulan',
    summary:
      'Sampah organik berasal dari makhluk hidup (sisa tumbuhan dan makanan) yang mudah membusuk serta terurai secara alami. Jika dikelola benar, sampah ini berubah menjadi pupuk bernutrisi tinggi.',
    binColor: 'Tong Hijau',
    accepted: [
      'Sisa sayuran, nasi, roti, dan buah-buahan dari kantin/bekal',
      'Kulit pisang, kulit jeruk, ampas teh, dan ampas kopi',
      'Daun kering, ranting kecil, dan potongan rumput taman sekolah',
      'Cangkang telur yang sudah diremas halus',
    ],
    rejected: [
      'Kantong plastik pembungkus makanan atau karet gelang',
      'Sisa minyak jelantah dalam jumlah banyak',
      'Tisu basah, popok, dan puntung rokok',
      'Tulang besar atau lemak daging berlebih (untuk kompos skala kecil)',
    ],
    steps: [
      {
        title: 'Pisahkan dari Kemasan',
        detail: 'Pastikan tidak ada sendok plastik, tusuk sate, atau bungkus kertas berminyak yang ikut tercampur.',
      },
      {
        title: 'Tiriskan Cairan',
        detail: 'Buang kuah berlebih sebelum memasukkan sisa makanan agar tong organik tidak terlalu basah dan bau.',
      },
      {
        title: 'Campur dengan Bahan Cokelat',
        detail: 'Padukan sampah basah (hijau) dengan daun kering atau cacahan kardus polos (cokelat) dengan rasio sekitar 1:2.',
      },
      {
        title: 'Aduk & Fermentasi',
        detail: 'Masukkan ke komposter atau lubang biopori, tutup rapat, dan aduk seminggu sekali hingga menjadi humus hitam.',
      },
    ],
    management: [
      'Kompos & Takakura: menghasilkan pupuk padat untuk taman dan tanaman toga sekolah.',
      'Lubang Resapan Biopori: membantu penyerapan air hujan sekaligus mengurai daun kering.',
      'Eco-Enzyme: fermentasi kulit buah segar, gula merah, dan air menjadi cairan pembersih ramah lingkungan.',
    ],
    funFact: 'Jika dibuang campur di TPA tanpa oksigen, sampah organik menghasilkan gas metana yang efek pemanasan globalnya >25× lebih kuat dari CO₂.',
  },
  {
    id: 'non-organik',
    label: 'Sampah Non-Organik',
    shortLabel: 'Non-Organik',
    badge: 'Kuning/Biru · Anorganik',
    colorKey: 'sky',
    decompTime: '50 – 1.000 tahun',
    summary:
      'Sampah anorganik/non-organik adalah limbah buatan manusia yang sulit atau tidak bisa terurai alami, tetapi sebagian besar dapat digunakan kembali (Reuse) atau didaur ulang (Recycle).',
    binColor: 'Tong Kuning / Biru',
    accepted: [
      'Kertas HVS, buku bekas, koran, dan kardus kering tanpa laminasi',
      'Kaleng minuman aluminium dan wadah logam bersih',
      'Botol dan toples kaca utuh (bungkus koran jika retak)',
      'Plastik bersih lainnya (kantong kresek kering, wadah HDPE #2, PP #5)',
    ],
    rejected: [
      'Sisa makanan dan daun basah (masuk Organik)',
      'Baterai, lampu neon, tinta printer, dan elektronik (masuk B3)',
      'Kertas bekas berminyak berat seperti kotak pizza kotor atau tisu bekas pakai',
    ],
    steps: [
      {
        title: 'Pastikan Kering & Bersih',
        detail: 'Kertas atau kardus yang basah dan berminyak tidak dapat didaur ulang di pabrik kertas.',
      },
      {
        title: 'Pilah per Jenis Material',
        detail: 'Kelompokkan kertas/kardus, logam/kaleng, kaca, dan plastik agar nilai ekonominya di bank sampah lebih tinggi.',
      },
      {
        title: 'Lipat & Pipihkan',
        detail: 'Ratakan kardus dan remas kaleng aluminium supaya tempat penampungan rapi dan mudah diangkut.',
      },
      {
        title: 'Prakarya atau Bank Sampah',
        detail: 'Gunakan ulang wadah bagus untuk prakarya/alat tulis kelas, sisanya salurkan ke pengepul atau bank sampah.',
      },
    ],
    management: [
      'Terapkan prinsip 3R: Reduce (kurangi pemakaian), Reuse (pakai ulang), Recycle (daur ulang).',
      'Kertas didaur ulang menjadi kertas buram, karton telur, atau kertas seni sekolah.',
      'Kaleng aluminium bisa dilebur ulang terus-menerus tanpa kehilangan kualitas logamnya.',
    ],
    funFact: 'Membawa tumbler dan kotak bekal sendiri setiap hari sekolah bisa mengurangi lebih dari 200 kemasan sekali pakai per siswa dalam setahun!',
  },
  {
    id: 'b3',
    label: 'Sampah B3',
    shortLabel: 'B3 (Berbahaya)',
    badge: 'Merah · Khusus & Waspada',
    colorKey: 'rose',
    decompTime: 'Ratusan tahun & mencemari permanen',
    summary:
      'B3 adalah Bahan Berbahaya dan Beracun — limbah yang mengandung zat mudah meledak, mudah terbakar, korosif, atau beracun (seperti merkuri dan timbal) sehingga dilarang keras dibuang ke tong biasa.',
    binColor: 'Tong Merah / Kotak B3',
    accepted: [
      'Baterai bekas (AA, AAA, baterai kancing, baterai ponsel/laptop)',
      'Lampu neon / CFL / LED rusak (rawan mengandung merkuri)',
      'Kaleng aerosol (pengharum ruangan, cat semprot, pembasmi serangga)',
      'Wadah tinta printer, cat, lem kimia, dan cairan pembersih keras',
      'Obat-obatan kedaluwarsa & limbah elektronik kecil (e-waste: kabel, charger rusak)',
    ],
    rejected: [
      'Botol minum biasa, sisa makanan, atau daun kering',
      'Dilarang membakar, memecahkan lampu neon, atau membuang baterai ke tanah/saluran air!',
    ],
    steps: [
      {
        title: 'Jangan Dibuka atau Dibakar',
        detail: 'Hindari merobek baterai atau memecahkan lampu neon karena uap merkuri dan cairan asamnya berbahaya bagi pernapasan dan kulit.',
      },
      {
        title: 'Gunakan Wadah Tertutup',
        detail: 'Masukkan baterai bekas atau alat tajam ke kotak keras/kaleng bertutup lalu tempelkan label "LIMBAH B3".',
      },
      {
        title: 'Simpan Jauh dari Kantin & Anak',
        detail: 'Pastikan kotak B3 diletakkan di area kering, teduh, terpisah dari ruang kelas makan, dan diawasi guru/petugas.',
      },
      {
        title: 'Serahkan ke Pengelola Resmi',
        detail: 'Sekolah menyalurkan kumpulan limbah B3 ke drop-point e-waste resmi, Dinas Lingkungan Hidup, atau fasilitas pengolah B3 berizin.',
      },
    ],
    management: [
      'Dikelola khusus oleh pihak ketiga berizin (tidak dicampur dengan truk sampah rumah tangga/TPA umum).',
      'E-waste dan baterai diproses untuk mengekstrak logam berat secara aman agar tidak merembes ke air tanah.',
      'Obat kedaluwarsa dikembalikan ke apotek/puskesmas atau fasilitas pemusnahan limbah medis.',
    ],
    funFact: 'Satu buah baterai bekas berukuran kecil dapat mencemari hingga ribuan liter air tanah apabila terbuang langsung ke tanah.',
  },
];

export const RESIN_CODES = [
  { code: '1', name: 'PET / PETE', example: 'Botol air mineral bening, botol teh', status: 'Sangat mudah didaur ulang (Poin EcoBottle)' },
  { code: '2', name: 'HDPE', example: 'Tutup botol, botol susu/sabun tebal', status: 'Mudah didaur ulang' },
  { code: '3', name: 'PVC', example: 'Pipa, pembungkus kabel, mika kaku', status: 'Sulit didaur ulang (hindari dibakar)' },
  { code: '4', name: 'LDPE', example: 'Kantong kresek, plastik pembungkus roti', status: 'Bisa didaur ulang di titik khusus' },
  { code: '5', name: 'PP', example: 'Wadah makanan, tutup gelas, sedotan', status: 'Bisa didaur ulang & aman dipakai ulang' },
  { code: '6', name: 'PS', example: 'Styrofoam, sendok plastik sekali pakai', status: 'Jarang didaur ulang (sebaiknya dikurangi)' },
  { code: '7', name: 'OTHER', example: 'Galon polikarbonat, kemasan berlapis', status: 'Sulit didaur ulang secara umum' },
];

export const MAP_POINTS = [
  {
    id: 'pos-panitia',
    code: 'A',
    name: 'Pos EcoBottle & Meja Panitia',
    zone: 'Koridor Utama (Depan Lobi)',
    category: 'Botol Plastik & QR',
    color: 'emerald',
    x: 50,
    y: 56,
    hours: 'Istirahat 1 & 2 (09.30–10.00 & 12.00–12.45)',
    accepts: 'Botol plastik PET #1 bersih, sudah dikosongkan & diremas',
    note: 'Tunjukkan QR Code dari menu "QR Saya" kepada Panitia untuk menerima poin otomatis.',
  },
  {
    id: 'titik-organik',
    code: 'B',
    name: 'Titik Organik & Taman Kompos',
    zone: 'Sisi Timur (Dekat Taman Sekolah)',
    category: 'Sampah Organik',
    color: 'lime',
    x: 80,
    y: 36,
    hours: 'Setiap jam sekolah',
    accepts: 'Sisa buah/sayur, daun kering, ampas teh (tanpa plastik)',
    note: 'Area pengolahan komposter & lubang biopori untuk pupuk taman sekolah.',
  },
  {
    id: 'titik-anorganik',
    code: 'C',
    name: 'Titik Sampah Non-Organik',
    zone: 'Koridor Barat (Samping Perpustakaan)',
    category: 'Sampah Non-Organik',
    color: 'sky',
    x: 20,
    y: 42,
    hours: 'Setiap jam sekolah',
    accepts: 'Kertas, kardus kering, kaleng aluminium, wadah plastik kering',
    note: 'Pastikan barang kering & terpisah dari sisa makanan agar siap ke bank sampah.',
  },
  {
    id: 'titik-b3',
    code: 'D',
    name: 'Kotak Khusus Limbah B3',
    zone: 'Gudang Sarpras (Utara / Jauh dari Kantin)',
    category: 'Sampah B3',
    color: 'rose',
    x: 82,
    y: 74,
    hours: 'Senin–Jumat (didampingi petugas)',
    accepts: 'Baterai bekas, lampu neon rusak, tinta/cat, kabel/e-waste kecil',
    note: 'Dilarang memecahkan lampu atau membuka baterai. Serahkan ke petugas piket/sarpras.',
  },
  {
    id: 'kantin-tukar',
    code: 'E',
    name: 'Kantin & Koperasi Sekolah',
    zone: 'Sisi Barat Daya (Area Kantin)',
    category: 'Tukar Voucher QR',
    color: 'amber',
    x: 22,
    y: 74,
    hours: '07.00–14.30 WIB',
    accepts: 'Penukaran QR Code Voucher dari menu Eco-Wallet → Riwayat',
    note: 'Tunjukkan QR Voucher hasil penukaran poin kepada petugas kantin/koperasi.',
  },
];
