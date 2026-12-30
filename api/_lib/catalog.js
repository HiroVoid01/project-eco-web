export const REDEEM_CATALOG = {
  kantin: {
    id: 'kantin',
    title: 'Voucher Kantin & Belanja Hijau',
    partner: 'Kantin & Koperasi Sekolah',
    cost: 5000,
    requiresPhone: false,
    codePrefix: 'ECO-KNT',
  },
  tree: {
    id: 'tree',
    title: 'Donasi 1 Bibit Pohon Bakau',
    partner: 'Program Sekolah Hijau',
    cost: 7500,
    requiresPhone: false,
    codePrefix: 'ECO-MGR',
  },
  ewallet: {
    id: 'ewallet',
    title: 'Tukar ke E-Wallet (GoPay / OVO / DANA)',
    partner: 'Transfer Instan',
    cost: 10000,
    requiresPhone: true,
    codePrefix: 'ECO-EWL',
  },
  tumbler: {
    id: 'tumbler',
    title: 'Voucher Isi Ulang Kopi & Tumbler',
    partner: 'Kantin EcoBottle Mitra',
    cost: 15000,
    requiresPhone: false,
    codePrefix: 'ECO-TMB',
  },
};

export const QUIZ_ANSWER_KEY = [
  { id: 'q1', correctIndex: 0 },
  { id: 'q2', correctIndex: 1 },
  { id: 'q3', correctIndex: 2 },
];

export const QUIZ_BONUS_PER_CORRECT = 500;
