import { useCallback, useEffect, useState } from 'react';
import { Leaf, Recycle } from 'lucide-react';
import AdminModal from './components/AdminModal';
import AuthModal from './components/AuthModal';
import DepositModal from './components/DepositModal';
import EcoWalletCard from './components/EcoWalletCard';
import EduQuiz from './components/EduQuiz';
import HistoryModal from './components/HistoryModal';
import Navbar from './components/Navbar';
import RecyclingFacts from './components/RecyclingFacts';
import RedeemModal from './components/RedeemModal';
import ToastNotification from './components/ToastNotification';
import VideoSection from './components/VideoSection';
import { EMPTY_WALLET_STATE } from './data/ecoData';
import { apiFetch } from './utils/api';
import { formatRupiah, formatWeightKg } from './utils/formatters';

export default function App() {
  const [user, setUser] = useState(null);
  const [wallet, setWallet] = useState(EMPTY_WALLET_STATE);
  const [authLoading, setAuthLoading] = useState(true);
  const [dbConfigured, setDbConfigured] = useState(true);
  const [activeModal, setActiveModal] = useState(null); // 'login' | 'register' | 'deposit' | 'redeem' | 'history' | null
  const [toasts, setToasts] = useState([]);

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

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await apiFetch('/api/auth/me');
        if (cancelled) return;
        setDbConfigured(data?.configured !== false);
        if (data?.authenticated && data?.user && data?.wallet) {
          setUser(data.user);
          setWallet(data.wallet);
        } else {
          setUser(null);
          setWallet(EMPTY_WALLET_STATE);
        }
      } catch (err) {
        if (cancelled) return;
        if (err?.code === 'DB_NOT_CONFIGURED') {
          setDbConfigured(false);
        }
        setUser(null);
        setWallet(EMPTY_WALLET_STATE);
      } finally {
        if (!cancelled) setAuthLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const requireAuthThenOpen = (modalName) => {
    if (!user) {
      setActiveModal('login');
      return;
    }
    setActiveModal(modalName);
  };

  const refreshWallet = async () => {
    try {
      const data = await apiFetch('/api/auth/me');
      if (data?.authenticated && data?.user && data?.wallet) {
        setUser(data.user);
        setWallet(data.wallet);
      }
    } catch {
      // Abaikan error refresh pasif
    }
  };

  const openAdmin = () => {
    if (!user || user.role !== 'admin') return;
    setActiveModal('admin');
  };

  const handleAuthSubmit = async ({ mode, name, email, password }) => {
    const endpoint = mode === 'register' ? '/api/auth/register' : '/api/auth/login';
    const payload = mode === 'register' ? { name, email, password } : { email, password };
    const data = await apiFetch(endpoint, {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    setDbConfigured(true);
    setUser(data.user);
    setWallet(data.wallet);

    pushToast(
      data.user.role === 'admin'
        ? 'Berhasil Masuk sebagai Admin!'
        : mode === 'register'
          ? 'Akun Berhasil Dibuat!'
          : 'Berhasil Masuk!',
      data.user.role === 'admin'
        ? `Selamat datang, ${data.user.name}. Panel Administrator siap digunakan.`
        : `Selamat datang, ${data.user.name}. Data Eco-Wallet Anda tersinkron dengan database.`
    );
  };

  const handleLogout = async () => {
    try {
      await apiFetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // Tetap bersihkan state UI
    }
    setUser(null);
    setWallet(EMPTY_WALLET_STATE);
    setActiveModal(null);
    pushToast('Berhasil Keluar', 'Sesi akun telah ditutup dengan aman.', 'info');
  };

  const handleDepositSubmit = async ({ bottleId, quantity, mode, stationCode }) => {
    const data = await apiFetch('/api/wallet/deposit', {
      method: 'POST',
      body: JSON.stringify({ bottleId, quantity, mode, stationCode }),
    });

    setWallet(data.wallet);
    pushToast(
      'Setor Botol Berhasil!',
      `+${formatRupiah(data.rewardAmount)} ditambahkan ke database (${data.quantity} botol · ${formatWeightKg(data.weightGrams)}).`
    );
  };

  const handleRedeemConfirm = async ({ optionId, ewalletProvider, phoneNumber }) => {
    const data = await apiFetch('/api/wallet/redeem', {
      method: 'POST',
      body: JSON.stringify({ optionId, ewalletProvider, phoneNumber }),
    });

    setWallet(data.wallet);
    pushToast(
      'Saldo Berhasil Ditukar!',
      `${data.receipt.title} senilai ${formatRupiah(data.receipt.cost)} tersimpan di riwayat akun.`
    );
    return data.receipt;
  };

  const handleSubmitQuiz = async (answers) => {
    const data = await apiFetch('/api/wallet/quiz', {
      method: 'POST',
      body: JSON.stringify({ answers }),
    });

    setWallet(data.wallet);
    if (data.bonusAmount > 0) {
      pushToast(
        'Bonus Kuis Diterima!',
        `Kamu menjawab ${data.score}/${data.totalQuestions} benar dan mendapat +${formatRupiah(data.bonusAmount)} ke Eco-Wallet.`
      );
    }
    return data;
  };

  const handleResetZero = async () => {
    const data = await apiFetch('/api/wallet/reset', { method: 'POST' });
    setWallet(data.wallet);
    pushToast(
      'Saldo Direset ke Rp 0',
      'Seluruh saldo dan riwayat akun Anda pada database telah diatur ulang ke Rp 0.',
      'info'
    );
  };

  return (
    <div id="top" className="flex min-h-screen flex-col">
      <Navbar
        user={user}
        balance={wallet.balance}
        authLoading={authLoading}
        onOpenAuth={(mode) => setActiveModal(mode)}
        onOpenAdmin={openAdmin}
        onLogout={handleLogout}
        onOpenDeposit={() => requireAuthThenOpen('deposit')}
        onOpenHistory={() => requireAuthThenOpen('history')}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 space-y-14 px-4 pt-6 pb-16 sm:px-6 sm:pt-8 lg:space-y-16 lg:px-8">
        {/* Hero Grid: Video Edukasi + Eco-Wallet Card side-by-side on desktop */}
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7">
            <VideoSection />
          </div>
          <div className="lg:col-span-5">
            <EcoWalletCard
              user={user}
              wallet={wallet}
              authLoading={authLoading}
              dbConfigured={dbConfigured}
              onOpenAuth={(mode) => setActiveModal(mode)}
              onOpenAdmin={openAdmin}
              onOpenDeposit={() => requireAuthThenOpen('deposit')}
              onOpenRedeem={() => requireAuthThenOpen('redeem')}
              onOpenHistory={() => requireAuthThenOpen('history')}
            />
          </div>
        </div>

        {/* Supporting Education: Fakta & Panduan Daur Ulang */}
        <RecyclingFacts />

        {/* Interactive Quiz */}
        <EduQuiz
          isAuthenticated={Boolean(user)}
          quizClaimed={wallet.quizClaimed}
          quizBestScore={wallet.quizBestScore}
          onOpenAuth={(mode) => setActiveModal(mode)}
          onSubmitQuiz={handleSubmitQuiz}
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
            Data akun &amp; Eco-Wallet tersimpan aman di database PostgreSQL (Neon).
          </p>
        </div>
      </footer>

      {/* Auth Modal */}
      <AuthModal
        key={activeModal === 'register' ? 'register' : activeModal === 'login' ? 'login' : 'closed'}
        isOpen={activeModal === 'login' || activeModal === 'register'}
        initialMode={activeModal === 'register' ? 'register' : 'login'}
        dbConfigured={dbConfigured}
        onClose={() => setActiveModal(null)}
        onAuthSubmit={handleAuthSubmit}
      />

      {/* Admin Modal */}
      <AdminModal
        isOpen={activeModal === 'admin' && user?.role === 'admin'}
        currentUserId={user?.id}
        onClose={() => setActiveModal(null)}
        onWalletPossiblyChanged={refreshWallet}
        onNotify={pushToast}
      />

      {/* Interactive Wallet Modals */}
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
        onResetZero={handleResetZero}
      />

      <ToastNotification toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
