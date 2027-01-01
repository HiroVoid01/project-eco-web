import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Leaf, Recycle } from 'lucide-react';
import AdminModal from './components/AdminModal';
import AuthModal from './components/AuthModal';
import HistoryModal from './components/HistoryModal';
import Navbar from './components/Navbar';
import RedeemModal from './components/RedeemModal';
import StudentQrModal from './components/StudentQrModal';
import ToastNotification from './components/ToastNotification';
import { EMPTY_WALLET_STATE } from './data/ecoData';
import DenahPage from './pages/DenahPage';
import HomePage from './pages/HomePage';
import MateriPage from './pages/MateriPage';
import QuizPage from './pages/QuizPage';
import WalletPage from './pages/WalletPage';
import { apiFetch } from './utils/api';
import { formatPoints } from './utils/formatters';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

export default function App() {
  const [user, setUser] = useState(null);
  const [wallet, setWallet] = useState(EMPTY_WALLET_STATE);
  const [products, setProducts] = useState([]);
  const [rewards, setRewards] = useState([]);
  const [authLoading, setAuthLoading] = useState(true);
  const [dbConfigured, setDbConfigured] = useState(true);
  const [activeModal, setActiveModal] = useState(null); // 'login' | 'register' | 'qr' | 'redeem' | 'history' | 'admin' | null
  const [toasts, setToasts] = useState([]);
  const lastBalanceRef = useRef(0);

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

  const fetchProducts = useCallback(async () => {
    try {
      const data = await apiFetch('/api/products');
      setProducts(Array.isArray(data?.products) ? data.products : []);
    } catch {
      // Abaikan jika DB belum aktif
    }
  }, []);

  const fetchRewards = useCallback(async () => {
    try {
      const data = await apiFetch('/api/rewards');
      setRewards(Array.isArray(data?.rewards) ? data.rewards : []);
    } catch {
      // Abaikan jika DB belum aktif
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [meData, prodData, rewardData] = await Promise.all([
          apiFetch('/api/auth/me'),
          apiFetch('/api/products').catch(() => ({ products: [] })),
          apiFetch('/api/rewards').catch(() => ({ rewards: [] })),
        ]);
        if (cancelled) return;
        setDbConfigured(meData?.configured !== false);
        setProducts(Array.isArray(prodData?.products) ? prodData.products : []);
        setRewards(Array.isArray(rewardData?.rewards) ? rewardData.rewards : []);

        if (meData?.authenticated && meData?.user && meData?.wallet) {
          setUser(meData.user);
          setWallet(meData.wallet);
          lastBalanceRef.current = meData.wallet.balance;
        } else {
          setUser(null);
          setWallet(EMPTY_WALLET_STATE);
          lastBalanceRef.current = 0;
        }
      } catch (err) {
        if (cancelled) return;
        if (err?.code === 'DB_NOT_CONFIGURED') {
          setDbConfigured(false);
        }
        setUser(null);
        setWallet(EMPTY_WALLET_STATE);
        lastBalanceRef.current = 0;
      } finally {
        if (!cancelled) setAuthLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const syncBalance = useCallback(
    async ({ silent = false } = {}) => {
      try {
        const data = await apiFetch('/api/auth/me');
        if (data?.authenticated && data?.user && data?.wallet) {
          const prevBal = lastBalanceRef.current;
          const nextBal = data.wallet.balance;
          setUser(data.user);
          setWallet(data.wallet);
          lastBalanceRef.current = nextBal;

          if (nextBal > prevBal) {
            pushToast(
              'Poin Baru Diterima!',
              `+${formatPoints(nextBal - prevBal)} masuk ke akun Anda dari Panitia Sekolah.`
            );
          } else if (!silent) {
            pushToast('Poin Diperbarui', `Total poin Anda saat ini ${formatPoints(nextBal)}.`, 'info');
          }
        }
      } catch {
        // Abaikan error polling pasif
      }
    },
    [pushToast]
  );

  const requireAuthThenOpen = (modalName) => {
    if (!user) {
      setActiveModal('login');
      return;
    }
    setActiveModal(modalName);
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
    lastBalanceRef.current = data.wallet.balance;
    fetchProducts();
    fetchRewards();

    pushToast(
      data.user.role === 'admin'
        ? 'Berhasil Masuk sebagai Admin!'
        : mode === 'register'
          ? 'Akun Siswa Berhasil Dibuat!'
          : 'Berhasil Masuk!',
      data.user.role === 'admin'
        ? `Selamat datang, ${data.user.name}. Panel Panitia & Admin siap digunakan.`
        : `Selamat datang, ${data.user.name}. Klik "QR Saya" saat menyetor botol ke Panitia.`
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
    lastBalanceRef.current = 0;
    setActiveModal(null);
    pushToast('Berhasil Keluar', 'Sesi akun telah ditutup dengan aman.', 'info');
  };

  const handleRedeemConfirm = async ({ optionId, ewalletProvider, phoneNumber }) => {
    const data = await apiFetch('/api/wallet/redeem', {
      method: 'POST',
      body: JSON.stringify({ optionId, ewalletProvider, phoneNumber }),
    });

    setWallet(data.wallet);
    lastBalanceRef.current = data.wallet.balance;
    pushToast(
      'Poin Berhasil Ditukar!',
      `QR voucher ${data.receipt.title} (${formatPoints(data.receipt.cost)}) siap dipindai.`
    );
    return data.receipt;
  };

  const handleSubmitQuiz = async (answers) => {
    const data = await apiFetch('/api/wallet/quiz', {
      method: 'POST',
      body: JSON.stringify({ answers }),
    });

    setWallet(data.wallet);
    lastBalanceRef.current = data.wallet.balance;
    if (data.bonusAmount > 0) {
      pushToast(
        'Bonus Kuis Diterima!',
        `Kamu menjawab ${data.score}/${data.totalQuestions} benar dan mendapat +${formatPoints(data.bonusAmount)} ke Eco-Wallet.`
      );
    }
    return data;
  };

  const handleResetZero = async () => {
    const data = await apiFetch('/api/wallet/reset', { method: 'POST' });
    setWallet(data.wallet);
    lastBalanceRef.current = 0;
    pushToast(
      'Poin Direset ke 0',
      'Seluruh poin dan riwayat akun Anda pada database telah diatur ulang ke 0 Poin.',
      'info'
    );
  };

  return (
    <div id="top" className="flex min-h-screen flex-col">
      <ScrollToTop />

      <Navbar
        user={user}
        balance={wallet.balance}
        authLoading={authLoading}
        onOpenAuth={(mode) => setActiveModal(mode)}
        onOpenAdmin={openAdmin}
        onLogout={handleLogout}
        onOpenStudentQr={() => requireAuthThenOpen('qr')}
        onOpenHistory={() => requireAuthThenOpen('history')}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-6 pb-16 sm:px-6 sm:pt-8 lg:px-8">
        <Routes>
          <Route
            path="/"
            element={
              <HomePage
                user={user}
                wallet={wallet}
                authLoading={authLoading}
                dbConfigured={dbConfigured}
                rewardsCount={rewards.length}
                onOpenAuth={(mode) => setActiveModal(mode)}
                onOpenAdmin={openAdmin}
                onOpenStudentQr={() => requireAuthThenOpen('qr')}
                onOpenRedeem={() => requireAuthThenOpen('redeem')}
                onOpenHistory={() => requireAuthThenOpen('history')}
              />
            }
          />
          <Route path="/materi" element={<MateriPage products={products} />} />
          <Route path="/denah" element={<DenahPage />} />
          <Route
            path="/wallet"
            element={
              <WalletPage
                user={user}
                wallet={wallet}
                authLoading={authLoading}
                dbConfigured={dbConfigured}
                rewards={rewards}
                products={products}
                onOpenAuth={(mode) => setActiveModal(mode)}
                onOpenAdmin={openAdmin}
                onOpenStudentQr={() => requireAuthThenOpen('qr')}
                onOpenRedeem={() => requireAuthThenOpen('redeem')}
                onOpenHistory={() => requireAuthThenOpen('history')}
              />
            }
          />
          <Route
            path="/kuis"
            element={
              <QuizPage
                user={user}
                wallet={wallet}
                onOpenAuth={(mode) => setActiveModal(mode)}
                onSubmitQuiz={handleSubmitQuiz}
              />
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <footer className="border-t border-emerald-900/10 bg-white/80 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-6 text-center sm:flex-row sm:px-6 sm:text-left lg:px-8">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500 text-white">
              <Recycle className="h-4 w-4" />
            </span>
            <div>
              <p className="flex items-center justify-center gap-1 text-sm font-extrabold text-slate-900 sm:justify-start">
                EcoBottle Sekolah
                <Leaf className="h-3.5 w-3.5 text-emerald-500" />
              </p>
              <p className="text-xs text-slate-500">
                Setor botol ke Panitia · Scan QR Siswa · Poin otomatis masuk database.
              </p>
            </div>
          </div>

          <nav aria-label="Tautan Footer" className="flex flex-wrap items-center justify-center gap-4 text-xs font-bold text-slate-600">
            <Link to="/" className="hover:text-emerald-700">Beranda</Link>
            <Link to="/materi" className="hover:text-emerald-700">Materi</Link>
            <Link to="/denah" className="hover:text-emerald-700">Denah</Link>
            <Link to="/wallet" className="hover:text-emerald-700">Eco-Wallet</Link>
            <Link to="/kuis" className="hover:text-emerald-700">Kuis</Link>
          </nav>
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

      {/* Student Personal QR Modal */}
      <StudentQrModal
        isOpen={activeModal === 'qr'}
        user={user}
        balance={wallet.balance}
        products={products}
        onClose={() => setActiveModal(null)}
        onSyncBalance={syncBalance}
      />

      {/* Admin Panel Modal */}
      <AdminModal
        isOpen={activeModal === 'admin' && user?.role === 'admin'}
        currentUserId={user?.id}
        onClose={() => setActiveModal(null)}
        onWalletPossiblyChanged={() => syncBalance({ silent: true })}
        onProductsChanged={fetchProducts}
        onRewardsChanged={fetchRewards}
        onNotify={pushToast}
      />

      <RedeemModal
        isOpen={activeModal === 'redeem'}
        balance={wallet.balance}
        rewards={rewards}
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
