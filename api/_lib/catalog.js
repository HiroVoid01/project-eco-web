export const BOTTLE_CATALOG = {
  small: {
    id: 'small',
    name: 'Botol Kecil',
    size: '330 ml',
    reward: 200,
    weightGrams: 15,
  },
  medium: {
    id: 'medium',
    name: 'Botol Sedang',
    size: '600 ml',
    reward: 350,
    weightGrams: 25,
  },
  large: {
    id: 'large',
    name: 'Botol Besar',
    size: '1,5 L',
    reward: 500,
    weightGrams: 42,
  },
};

export const DROPBOX_STATIONS_MAP = {
  'ECO-JKT-042': 'Drop-Box Taman Menteng',
  'ECO-BDG-018': 'Drop-Box Kampus Ganesha',
  'ECO-SBY-009': 'Drop-Box Taman Bungkul',
  'ECO-YOG-024': 'Drop-Box Malioboro Green Hub',
};

export const REDEEM_CATALOG = {
  kantin: {
    id: 'kantin',
    title: 'Voucher Kantin & Belanja Hijau',
    partner: 'EcoMart & Kantin Mitra',
    cost: 5000,
    requiresPhone: false,
    codePrefix: 'ECO-KNT',
  },
  tree: {
    id: 'tree',
    title: 'Donasi 1 Bibit Pohon Bakau',
    partner: 'Lindungi Pesisir Nusantara',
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
    partner: 'Kopi Bumi Nusantara',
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
