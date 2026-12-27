import { useCallback, useEffect, useState } from 'react';
import { Leaf, Recycle } from 'lucide-react';
import DepositModal from './components/DepositModal';
import EcoWalletCard from './components/EcoWalletCard';
import EduQuiz from './components/EduQuiz';
import HistoryModal from './components/HistoryModal';
import Navbar from './components/Navbar';
import RecyclingFacts from './components/RecyclingFacts';
import RedeemModal from './components/RedeemModal';
import ToastNotification from './components/ToastNotification';
import VideoSection from './components/VideoSection';
import { INITIAL_WALLET_STATE, STORAGE_KEY } from './data/ecoData';
import { formatRupiah, formatWeightKg } from './utils/formatters';

function loadInitialWallet() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_WALLET_STATE;
    const parsed = JSON.parse(raw);
    if (typeof parsed?.balance !== 'number' || !Array.isArray(parsed?.transactions)) {
      return INITIAL_WALLET_STATE;
    }
    return parsed;
  } catch {
    return INITIAL_WALLET_STATE;
  }
}

export default function App() {
  const [wallet, setWallet] = useState(loadInitialWallet);
  const [activeModal, setActiveModal] = useState(null); // 'deposit' | 'redeem' | 'history' | null
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(wallet));
    } catch {
      // Abaikan jika penyimpanan lokal penuh atau dibatasi
    }
  }, [wallet]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback((title, message, variant = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, title, message, variant }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const handleDepositSubmit = ({ bottle, quantity, rewardAmount, weightGrams, detail }) => {
    const newTx = {
      id: `tx-${Date.now()}`,
      type: 'deposit',
      title: `Setor ${quantity} ${bottle.name} (${bottle.size})`,
      detail,
      amount: rewardAmount,
      bottles: quantity,
      weightGrams,
      date: new Date().toISOString(),
    };

    setWallet((prev) => ({
      ...prev,
      balance: prev.balance + rewardAmount,
      totalBottles: prev.totalBottles + quantity,
      totalWeightGrams: prev.totalWeightGrams + weightGrams,
      transactions: [newTx, ...prev.transactions],
    }));

    pushToast(
      'Setor Botol Berhasil!',
      `+${formatRupiah(rewardAmount)} ditambahkan (${quantity} botol · ${formatWeightKg(weightGrams)} plastik terselamatkan).`
    );
  };

  const handleRedeemConfirm = ({ option, detail }) => {
    const newTx = {
      id: `tx-${Date.now()}`,
      type: 'redeem',
      title: option.title,
      detail,
      amount: -option.cost,
      bottles: 0,
      weightGrams: 0,
      date: new Date().toISOString(),
    };

    setWallet((prev) => ({
      ...prev,
      balance: Math.max(0, prev.balance - option.cost),
      treesDonated: option.id === 'tree' ? prev.treesDonated + 1 : prev.treesDonated,
      transactions: [newTx, ...prev.transactions],
    }));

    pushToast(
      'Saldo Berhasil Ditukar!',
      `${option.title} senilai ${formatRupiah(option.cost)} siap digunakan.`
    );
  };

  const handleClaimQuizReward = ({ score, totalQuestions, bonusAmount }) => {
    const newTx = {
      id: `tx-quiz-${Date.now()}`,
      type: 'quiz',
      title: 'Bonus Kuis Edukasi EcoBottle',
      detail: `Skor ${score}/${totalQuestions} jawaban benar`,
      amount: bonusAmount,
      bottles: 0,
      weightGrams: 0,
      date: new Date().toISOString(),
    };

    setWallet((prev) => ({
      ...prev,
      balance: prev.balance + bonusAmount,
      quizClaimed: true,
      quizBestScore: Math.max(prev.quizBestScore || 0, score),
      transactions: [newTx, ...prev.transactions],
    }));

    pushToast(
      'Bonus Kuis Diterima!',
      `Kamu menjawab ${score}/${totalQuestions} benar dan mendapat +${formatRupiah(bonusAmount)} ke Eco-Wallet.`
    );
  };

  const handleResetDemo = () => {
    setWallet(INITIAL_WALLET_STATE);
    pushToast(
      'Data Demo Dipulihkan',
      'Saldo, jumlah botol, dan riwayat transaksi telah dikembalikan ke kondisi awal.',
      'info'
    );
  };

  const handleResetZero = () => {
    setWallet({
      balance: 0,
      totalBottles: 0,
      totalWeightGrams: 0,
      treesDonated: 0,
      quizClaimed: false,
      quizBestScore: 0,
      transactions: [],
    });
    pushToast(
      'Saldo Direset ke Rp 0',
      'Mulai setor botol atau kerjakan kuis untuk mengumpulkan saldo baru.',
      'info'
    );
  };

  return (
    <div id="top" className="flex min-h-screen flex-col">
      <Navbar
        balance={wallet.balance}
        onOpenDeposit={() => setActiveModal('deposit')}
        onOpenHistory={() => setActiveModal('history')}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 space-y-14 px-4 pt-6 pb-16 sm:px-6 sm:pt-8 lg:space-y-16 lg:px-8">
        {/* Hero Grid: Video Edukasi + Eco-Wallet Card side-by-side on desktop */}
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7">
            <VideoSection onNotify={pushToast} />
          </div>
          <div className="lg:col-span-5">
            <EcoWalletCard
              wallet={wallet}
              onOpenDeposit={() => setActiveModal('deposit')}
              onOpenRedeem={() => setActiveModal('redeem')}
              onOpenHistory={() => setActiveModal('history')}
            />
          </div>
        </div>

        {/* Supporting Education: Fakta & Panduan Daur Ulang */}
        <RecyclingFacts />

        {/* Interactive Quiz */}
        <EduQuiz
          quizClaimed={wallet.quizClaimed}
          quizBestScore={wallet.quizBestScore}
          onClaimQuizReward={handleClaimQuizReward}
        />
      </main>

      <footer className="border-t border-emerald-900/10 bg-white/80 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-6 text-center sm:flex-row sm:px-6 sm:text-left lg:px-8">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500 text-white">
              <Recycle className="h-4 w-4" />
            </span>
            <div>
              <p className="flex items-center justify-center gap-1 text-sm font-extrabold text-slate-900 sm:justify-start">
                EcoBottle Indonesia
                <Leaf className="h-3.5 w-3.5 text-emerald-500" />
              </p>
              <p className="text-xs text-slate-500">
                Edukasi daur ulang botol plastik &amp; insentif ekonomi sirkular.
              </p>
            </div>
          </div>

          <p className="text-xs font-medium text-slate-500">
            Data Eco-Wallet tersimpan otomatis di peramban kamu.
          </p>
        </div>
      </footer>

      {/* Interactive Modals */}
      <DepositModal
        isOpen={activeModal === 'deposit'}
        onClose={() => setActiveModal(null)}
        onSubmitDeposit={handleDepositSubmit}
      />

      <RedeemModal
        isOpen={activeModal === 'redeem'}
        balance={wallet.balance}
        onClose={() => setActiveModal(null)}
        onConfirmRedeem={handleRedeemConfirm}
      />

      <HistoryModal
        isOpen={activeModal === 'history'}
        transactions={wallet.transactions}
        onClose={() => setActiveModal(null)}
        onResetDemo={handleResetDemo}
        onResetZero={handleResetZero}
      />

      <ToastNotification toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
