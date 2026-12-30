export const REDEEM_OPTIONS = [
  {
    id: 'kantin',
    title: 'Voucher Kantin & Belanja Hijau',
    partner: 'Kantin & Koperasi Sekolah',
    cost: 5000,
    category: 'Voucher',
    description: 'Potongan belanja makanan sehat dan perlengkapan ramah lingkungan di kantin sekolah.',
    requiresPhone: false,
    codePrefix: 'ECO-KNT',
  },
  {
    id: 'tree',
    title: 'Donasi 1 Bibit Pohon Bakau',
    partner: 'Program Sekolah Hijau',
    cost: 7500,
    category: 'Donasi Alam',
    description: 'Kontribusi langsung penanaman 1 bibit mangrove untuk menahan abrasi pantai.',
    requiresPhone: false,
    codePrefix: 'ECO-MGR',
  },
  {
    id: 'ewallet',
    title: 'Tukar ke E-Wallet (GoPay / OVO / DANA)',
    partner: 'Transfer Instan',
    cost: 10000,
    category: 'E-Wallet',
    description: 'Konversi poin Eco-Wallet langsung ke akun dompet digital pilihanmu.',
    requiresPhone: true,
    codePrefix: 'ECO-EWL',
  },
  {
    id: 'tumbler',
    title: 'Voucher Isi Ulang Kopi & Tumbler',
    partner: 'Kantin EcoBottle Mitra',
    cost: 15000,
    category: 'Gaya Hidup',
    description: 'Gratis 1 minuman segar dengan membawa tumbler pribadi ke kantin/kedai mitra.',
    requiresPhone: false,
    codePrefix: 'ECO-TMB',
  },
];

export const EDUCATIONAL_VIDEOS = [
  {
    id: 'vid-pet-cycle',
    videoSrc: '/videos/episode-1.mp4',
    title: 'Dari Botol Bekas Menjadi Serat Pakaian Ramah Lingkungan',
    category: 'Siklus Daur Ulang PET',
    durationSeconds: 16,
    durationLabel: '00:16',
    image: '/images/video-recycling-cycle.jpg',
    summary:
      'Pelajari perjalanan botol plastik PET (#1) setelah dikumpulkan di meja Panitia Sekolah: mulai dari penyortiran, pencucian higienis, pencacahan menjadi serpihan (flakes), hingga dipintal menjadi benang poliester baru.',
    highlights: ['Kode Resin PET #1', 'Hemat 75% Energi', 'Ekonomi Sirkular'],
    chapters: [
      { time: 0, label: 'Pengumpulan Botol' },
      { time: 4, label: 'Pencucian & Flakes' },
      { time: 8, label: 'Peleburan Pelet' },
      { time: 12, label: 'Serat & Produk Baru' },
    ],
  },
  {
    id: 'vid-three-steps',
    videoSrc: '/videos/episode-2.mp4',
    title: '3 Langkah Wajib Sebelum Setor: Kosongkan, Remas, Pisah Tutup',
    category: 'Panduan Praktis',
    durationSeconds: 16,
    durationLabel: '00:16',
    image: '/images/video-three-steps.jpg',
    summary:
      'Mengapa botol perlu diremas dan tutupnya dipisah sebelum diserahkan ke Panitia? Video singkat ini memandu kebiasaan kecil yang menjaga kualitas bahan daur ulang sekaligus menghemat ruang pengangkutan hingga 70%.',
    highlights: ['Cegah Kontaminasi', 'Hemat Ruang 70%', 'PET vs HDPE'],
    chapters: [
      { time: 0, label: '1. Kosongkan Cairan' },
      { time: 4, label: '2. Remas Pipih' },
      { time: 8, label: '3. Pisahkan Tutup' },
      { time: 12, label: 'Siap Serahkan' },
    ],
  },
  {
    id: 'vid-ocean-impact',
    videoSrc: '/videos/episode-3.mp4',
    title: 'Dampak Nyata 1 Botol Plastik bagi Ekosistem Laut Kita',
    category: 'Konservasi Laut',
    durationSeconds: 16,
    durationLabel: '00:16',
    image: '/images/video-ocean-impact.jpg',
    summary:
      'Botol plastik yang terbawa aliran sungai menuju laut membutuhkan ratusan tahun untuk terurai dan berisiko menjadi mikroplastik. Lihat bagaimana aksi setor botol rutin di sekolah membantu menjaga terumbu karang dan biota laut.',
    highlights: ['450 Tahun Terurai', 'Cegah Mikroplastik', 'Jaga Biota Laut'],
    chapters: [
      { time: 0, label: '450 Tahun Urai' },
      { time: 4, label: 'Ancaman Mikroplastik' },
      { time: 8, label: 'Hemat Energi 75%' },
      { time: 12, label: 'Jaga Pesisir' },
    ],
  },
  {
    id: 'vid-circular-economy',
    videoSrc: '/videos/episode-4.mp4',
    title: 'Ekonomi Sirkular: Ubah Sampah Botol Jadi Poin Eco-Wallet',
    category: 'Inovasi Hijau',
    durationSeconds: 16,
    durationLabel: '00:16',
    image: '/images/video-circular-economy.jpg',
    summary:
      'Bawa botol bersih ke meja Panitia Sekolah, tunjukkan QR Code akun siswamu untuk dipindai, dan terima poin otomatis yang bisa ditukar voucher kantin maupun donasi pohon.',
    highlights: ['QR Code Siswa', 'Poin Otomatis', 'Dampak Terukur'],
    chapters: [
      { time: 0, label: 'Tunjukkan QR Siswa' },
      { time: 4, label: 'Konversi Poin' },
      { time: 8, label: 'Pantau Dampak' },
      { time: 12, label: 'Tukar Voucher' },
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
      'Tekan atau injak perlahan badan botol hingga pipih sebelum diserahkan ke meja Panitia. Langkah sederhana ini menghemat ruang tampung hingga 70%.',
    tip: 'Mengurangi volume tumpukan di sekolah.',
  },
  {
    step: '03',
    title: 'Pisahkan Tutup',
    subtitle: 'Bedakan PET #1 & HDPE #2',
    description:
      'Badan botol berbahan PET (#1), sedangkan tutupnya berbahan HDPE (#2) yang lebih keras. Memisahkan keduanya mempercepat proses pengolahan di pabrik.',
    tip: 'Pisahkan tutup ke wadah khusus tutup.',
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
    question: 'Mengapa kita dianjurkan meremas botol plastik sebelum menyerahkannya ke Panitia?',
    options: [
      'Agar warna botol berubah lebih cepat',
      'Untuk menghemat ruang tampung hingga 70% dan efisiensi pengangkutan',
      'Supaya botol langsung larut di dalam air hujan',
      'Agar berat plastik bertambah dua kali lipat',
    ],
    correctIndex: 1,
    explanation:
      'Tepat! Meremas botol membuat tempat penyimpanan dan pengangkutan muat lebih banyak botol dalam satu kali perjalanan, sehingga menekan emisi karbon.',
  },
  {
    id: 'q3',
    question: 'Apa urutan 3 langkah persiapan yang benar sebelum menyetor botol plastik di sekolah?',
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

export const EMPTY_WALLET_STATE = {
  balance: 0,
  totalBottles: 0,
  totalWeightGrams: 0,
  treesDonated: 0,
  quizClaimed: false,
  quizBestScore: 0,
  transactions: [],
};
