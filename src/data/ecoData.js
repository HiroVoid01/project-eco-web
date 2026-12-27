export const STORAGE_KEY = 'ecobottle_wallet_v1';

export const BOTTLE_TYPES = [
  {
    id: 'small',
    name: 'Botol Kecil',
    size: '330 ml',
    example: 'Air mineral mini / botol teh',
    reward: 200,
    weightGrams: 15,
  },
  {
    id: 'medium',
    name: 'Botol Sedang',
    size: '600 ml',
    example: 'Air mineral standar / isotonik',
    reward: 350,
    weightGrams: 25,
  },
  {
    id: 'large',
    name: 'Botol Besar',
    size: '1,5 L',
    example: 'Botol minuman keluarga',
    reward: 500,
    weightGrams: 42,
  },
];

export const DROPBOX_STATIONS = [
  {
    code: 'ECO-JKT-042',
    name: 'Drop-Box Taman Menteng',
    city: 'Jakarta Pusat',
    status: 'Aktif · Kapasitas 68%',
  },
  {
    code: 'ECO-BDG-018',
    name: 'Drop-Box Kampus Ganesha',
    city: 'Bandung',
    status: 'Aktif · Kapasitas 42%',
  },
  {
    code: 'ECO-SBY-009',
    name: 'Drop-Box Taman Bungkul',
    city: 'Surabaya',
    status: 'Aktif · Kapasitas 55%',
  },
  {
    code: 'ECO-YOG-024',
    name: 'Drop-Box Malioboro Green Hub',
    city: 'Yogyakarta',
    status: 'Aktif · Kapasitas 31%',
  },
];

export const REDEEM_OPTIONS = [
  {
    id: 'kantin',
    title: 'Voucher Kantin & Belanja Hijau',
    partner: 'EcoMart & Kantin Mitra',
    cost: 5000,
    category: 'Voucher',
    description: 'Potongan belanja produk ramah lingkungan dan makanan sehat di mitra EcoBottle.',
    requiresPhone: false,
    codePrefix: 'ECO-KNT',
  },
  {
    id: 'tree',
    title: 'Donasi 1 Bibit Pohon Bakau',
    partner: 'Lindungi Pesisir Nusantara',
    cost: 7500,
    category: 'Donasi Alam',
    description: 'Kontribusi langsung penanaman 1 bibit mangrove untuk menahan abrasi pantai.',
    requiresPhone: false,
    codePrefix: 'ECO-MGR',
  },
  {
    id: 'ewallet',
    title: 'Saldo E-Wallet (GoPay / OVO / DANA)',
    partner: 'Transfer Instan',
    cost: 10000,
    category: 'E-Wallet',
    description: 'Cairkan saldo Eco-Wallet langsung ke akun dompet digital pilihanmu.',
    requiresPhone: true,
    codePrefix: 'ECO-EWL',
  },
  {
    id: 'tumbler',
    title: 'Voucher Isi Ulang Kopi & Tumbler',
    partner: 'Kopi Bumi Nusantara',
    cost: 15000,
    category: 'Gaya Hidup',
    description: 'Gratis 1 minuman favorit dengan membawa tumbler pribadi ke kedai mitra.',
    requiresPhone: false,
    codePrefix: 'ECO-TMB',
  },
];

export const EDUCATIONAL_VIDEOS = [
  {
    id: 'vid-pet-cycle',
    title: 'Dari Botol Bekas Menjadi Serat Pakaian Ramah Lingkungan',
    category: 'Siklus Daur Ulang PET',
    durationSeconds: 135,
    durationLabel: '02:15',
    image: '/images/video-recycling-cycle.jpg',
    summary:
      'Pelajari perjalanan botol plastik PET (#1) setelah masuk ke Drop-Box EcoBottle: mulai dari penyortiran otomatis, pencucian higienis, pencacahan menjadi serpihan (flakes), hingga dipintal menjadi benang poliester baru.',
    highlights: ['Kode Resin PET #1', 'Hemat 75% Energi', 'Ekonomi Sirkular'],
    chapters: [
      { time: 0, label: 'Pengumpulan di Drop-Box' },
      { time: 35, label: 'Pencucian & Cacah Flakes' },
      { time: 75, label: 'Peleburan Jadi Pelet rPET' },
      { time: 105, label: 'Benang Tekstil & Botol Baru' },
    ],
    captions: [
      { start: 0, end: 34, text: 'Setiap botol PET bening yang kamu setor ke Drop-Box dipisahkan berdasarkan warna dan jenis plastiknya.' },
      { start: 35, end: 74, text: 'Label dan kotoran dibersihkan, lalu badan botol dicacah menjadi serpihan plastik bersih bernama rPET flakes.' },
      { start: 75, end: 104, text: 'Serpihan dilelehkan pada suhu terkontrol menjadi pelet daur ulang yang kualitasnya mendekati material baru.' },
      { start: 105, end: 135, text: 'Sekitar 10 botol ukuran 600ml bisa diolah menjadi serat kain untuk 1 kaus olahraga ramah lingkungan!' },
    ],
  },
  {
    id: 'vid-three-steps',
    title: '3 Langkah Wajib Sebelum Setor: Kosongkan, Remas, Pisah Tutup',
    category: 'Panduan Praktis',
    durationSeconds: 105,
    durationLabel: '01:45',
    image: '/images/video-three-steps.jpg',
    summary:
      'Mengapa botol perlu diremas dan tutupnya dipisah sebelum didaur ulang? Video singkat ini memandu kebiasaan kecil yang menjaga kualitas bahan daur ulang sekaligus menghemat ruang pengangkutan hingga 70%.',
    highlights: ['Cegah Kontaminasi', 'Hemat Ruang 70%', 'PET vs HDPE'],
    chapters: [
      { time: 0, label: '1. Kosongkan Sisa Cairan' },
      { time: 35, label: '2. Remas Hingga Pipih' },
      { time: 70, label: '3. Pisahkan Tutup HDPE' },
    ],
    captions: [
      { start: 0, end: 34, text: 'Langkah 1: Kosongkan dan tiriskan sisa air agar tidak memicu jamur atau merusak botol lain di Drop-Box.' },
      { start: 35, end: 69, text: 'Langkah 2: Remas botol memanjang agar kapasitas Drop-Box dan truk angkut jauh lebih efisien.' },
      { start: 70, end: 105, text: 'Langkah 3: Pisahkan tutup botol (HDPE #2) karena titik lelehnya berbeda dengan badan botol (PET #1).' },
    ],
  },
  {
    id: 'vid-ocean-impact',
    title: 'Dampak Nyata 1 Botol Plastik bagi Ekosistem Laut Kita',
    category: 'Konservasi Laut',
    durationSeconds: 150,
    durationLabel: '02:30',
    image: '/images/video-ocean-impact.jpg',
    summary:
      'Botol plastik yang terbawa aliran sungai menuju laut membutuhkan ratusan tahun untuk terurai dan berisiko menjadi mikroplastik. Lihat bagaimana aksi setor botol rutin membantu menjaga terumbu karang dan biota laut.',
    highlights: ['450 Tahun Terurai', 'Cegah Mikroplastik', 'Jaga Biota Laut'],
    chapters: [
      { time: 0, label: 'Jalur Sampah ke Laut' },
      { time: 45, label: 'Bahaya Mikroplastik' },
      { time: 95, label: 'Dampak Aksi Kolektif' },
    ],
    captions: [
      { start: 0, end: 44, text: 'Plastik sekali pakai yang dibuang sembarangan mudah terbawa hujan menuju selokan, sungai, hingga lautan.' },
      { start: 45, end: 94, text: 'Paparan sinar UV memecah botol menjadi mikroplastik yang sering dikira makanan oleh penyu dan ikan.' },
      { start: 95, end: 150, text: 'Dengan menyetor 1 kg botol plastik, kamu mencegah puluhan botol mencemari pesisir dan rantai makanan laut.' },
    ],
  },
  {
    id: 'vid-circular-economy',
    title: 'Ekonomi Sirkular: Ubah Sampah Botol Jadi Saldo Eco-Wallet',
    category: 'Inovasi Hijau',
    durationSeconds: 120,
    durationLabel: '02:00',
    image: '/images/video-circular-economy.jpg',
    summary:
      'Mengenal cara kerja Smart Drop-Box dan insentif Eco-Wallet. Bagaimana kontribusi kecil di kampus, taman kota, atau sekolah dapat diubah menjadi saldo digital, voucher belanja, hingga donasi bibit pohon.',
    highlights: ['Smart Drop-Box', 'Saldo Digital', 'Dampak Terukur'],
    chapters: [
      { time: 0, label: 'Scan Kode Drop-Box' },
      { time: 40, label: 'Verifikasi Botol Otomatis' },
      { time: 80, label: 'Tukar Saldo & Donasi' },
    ],
    captions: [
      { start: 0, end: 39, text: 'Temukan Drop-Box terdekat dan pindai kode stasiunnya langsung melalui aplikasi EcoBottle.' },
      { start: 40, end: 79, text: 'Masukkan botol yang sudah dipilah; setiap ukuran botol langsung dikonversi menjadi saldo Rupiah.' },
      { start: 80, end: 120, text: 'Tukarkan saldomu menjadi voucher kantin, saldo e-wallet, atau donasi penanaman mangrove.' },
    ],
  },
];

export const SORTING_GUIDE_STEPS = [
  {
    step: '01',
    title: 'Kosongkan',
    subtitle: 'Tiriskan hingga kering',
    description:
      'Pastikan tidak ada sisa air, teh, atau minuman manis di dalam botol agar tidak menimbulkan bau dan menjaga kualitas plastik daur ulang.',
    tip: 'Bilas singkat jika bekas minuman manis.',
  },
  {
    step: '02',
    title: 'Remas',
    subtitle: 'Pipihkan badan botol',
    description:
      'Tekan atau injak perlahan badan botol hingga pipih sebelum masuk ke Drop-Box. Langkah sederhana ini menghemat ruang tampung hingga 70%.',
    tip: 'Mengurangi frekuensi angkut & emisi karbon.',
  },
  {
    step: '03',
    title: 'Pisahkan Tutup',
    subtitle: 'Bedakan PET #1 & HDPE #2',
    description:
      'Badan botol berbahan PET (#1), sedangkan tutupnya berbahan HDPE (#2) yang lebih keras. Memisahkan keduanya mempercepat proses pengolahan di pabrik.',
    tip: 'Masukkan tutup ke kompartemen khusus tutup.',
  },
];

export const ECO_FACTS = [
  {
    stat: '450 Tahun',
    label: 'Waktu urai alami botol PET',
    detail: 'Tanpa didaur ulang, satu botol plastik bertahan ratusan tahun di tanah maupun perairan.',
  },
  {
    stat: '75% Lebih Hemat',
    label: 'Energi produksi plastik daur ulang',
    detail: 'Mengolah plastik bekas (rPET) membutuhkan jauh lebih sedikit energi dibanding mengolah minyak bumi baru.',
  },
  {
    stat: '10 Botol = 1 Kaus',
    label: 'Nilai guna ulang serat poliester',
    detail: 'Sepuluh botol ukuran 600ml dapat dipintal menjadi benang poliester berkualitas untuk pakaian olahraga.',
  },
];

export const QUIZ_QUESTIONS = [
  {
    id: 'q1',
    question: 'Kode resin plastik apa yang biasanya tertera di bagian bawah botol air mineral bening?',
    options: [
      'Kode #1 — PET (Polyethylene Terephthalate)',
      'Kode #3 — PVC (Polyvinyl Chloride)',
      'Kode #6 — PS (Polystyrene)',
      'Kode #7 — Campuran Logam',
    ],
    correctIndex: 0,
    explanation:
      'Benar! Botol air mineral bening umumnya memakai kode #1 (PET) yang sangat bernilai dan mudah didaur ulang menjadi serat kain atau kemasan baru.',
  },
  {
    id: 'q2',
    question: 'Mengapa kita dianjurkan meremas botol plastik sebelum memasukkannya ke Drop-Box?',
    options: [
      'Agar warna botol berubah lebih cepat',
      'Untuk menghemat ruang tampung hingga 70% dan efisiensi pengangkutan',
      'Supaya botol langsung larut di dalam air hujan',
      'Agar berat plastik bertambah dua kali lipat',
    ],
    correctIndex: 1,
    explanation:
      'Tepat! Meremas botol membuat kapasitas Drop-Box dan truk pengangkut muat lebih banyak botol dalam satu kali perjalanan, sehingga menekan emisi karbon.',
  },
  {
    id: 'q3',
    question: 'Apa urutan 3 langkah persiapan yang benar sebelum menyetor botol plastik ke EcoBottle?',
    options: [
      'Isi air, panaskan, lalu buang labelnya saja',
      'Bakar ujungnya, rendam sabun, lalu satukan dengan sampah basah',
      'Kosongkan sisa cairan, remas hingga pipih, dan pisahkan tutup botolnya',
      'Gunting menjadi potongan kecil lalu campur dengan kertas',
    ],
    correctIndex: 2,
    explanation:
      'Sempurna! Kosongkan, remas, dan pisahkan tutup menjaga kebersihan bahan daur ulang serta memisahkan plastik PET (#1) dan tutup HDPE (#2).',
  },
];

export const INITIAL_WALLET_STATE = {
  balance: 15000,
  totalBottles: 55,
  totalWeightGrams: 1565,
  treesDonated: 1,
  quizClaimed: false,
  quizBestScore: 0,
  transactions: [
    {
      id: 'tx-seed-4',
      type: 'redeem',
      title: 'Voucher Kantin & Belanja Hijau',
      detail: 'Kode: ECO-KNT-4821 · EcoMart Mitra',
      amount: -5000,
      bottles: 0,
      weightGrams: 0,
      date: '2026-12-26T15:20:00+07:00',
    },
    {
      id: 'tx-seed-3',
      type: 'deposit',
      title: 'Setor 20 Botol Besar (1,5 L)',
      detail: 'Drop-Box Taman Menteng (ECO-JKT-042)',
      amount: 10000,
      bottles: 20,
      weightGrams: 840,
      date: '2026-12-25T10:15:00+07:00',
    },
    {
      id: 'tx-seed-2',
      type: 'deposit',
      title: 'Setor 15 Botol Kecil (330 ml)',
      detail: 'Input Manual · Kampus Ganesha',
      amount: 3000,
      bottles: 15,
      weightGrams: 225,
      date: '2026-12-23T16:40:00+07:00',
    },
    {
      id: 'tx-seed-1',
      type: 'deposit',
      title: 'Setor 20 Botol Sedang (600 ml)',
      detail: 'Drop-Box Kampus Ganesha (ECO-BDG-018)',
      amount: 7000,
      bottles: 20,
      weightGrams: 500,
      date: '2026-12-21T09:05:00+07:00',
    },
  ],
};
