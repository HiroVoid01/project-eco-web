import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowDownLeft,
  ArrowUpRight,
  Award,
  CheckCircle2,
  Gift,
  Loader2,
  Milk,
  PackagePlus,
  Pencil,
  Plus,
  QrCode,
  RefreshCw,
  RotateCcw,
  Scale,
  Search,
  Send,
  ShieldCheck,
  Trash2,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { apiFetch } from '../utils/api';
import {
  formatDateTimeID,
  formatPoints,
  formatWeightKg,
  parseStudentQrPayload,
} from '../utils/formatters';
import QrScannerPanel from './QrScannerPanel';

const REWARD_CATEGORIES = ['Voucher', 'Barang', 'Alat Tulis', 'E-Wallet', 'Donasi Alam', 'Gaya Hidup'];

export default function AdminModal({
  isOpen,
  currentUserId,
  onClose,
  onWalletPossiblyChanged,
  onProductsChanged,
  onRewardsChanged,
  onNotify,
}) {
  const [activeTab, setActiveTab] = useState('scan'); // 'scan' | 'products' | 'rewards' | 'users' | 'transactions'
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [overview, setOverview] = useState({
    stats: {
      totalUsers: 0,
      totalTransactions: 0,
      totalBalance: 0,
      totalBottles: 0,
      totalWeightGrams: 0,
      totalTrees: 0,
    },
    users: [],
    transactions: [],
  });
  const [products, setProducts] = useState([]);
  const [rewards, setRewards] = useState([]);

  // Scan / Award Points state
  const [manualStudentQuery, setManualStudentQuery] = useState('');
  const [selectedStudentId, setSelectedStudentId] = useState(null);
  const [awardMode, setAwardMode] = useState('product'); // 'product' | 'manual'
  const [awardProductId, setAwardProductId] = useState('');
  const [awardQty, setAwardQty] = useState(1);
  const [awardManualPoints, setAwardManualPoints] = useState('');
  const [awardManualBottles, setAwardManualBottles] = useState('1');
  const [awardNote, setAwardNote] = useState('');
  const [awarding, setAwarding] = useState(false);

  // Products CRUD state
  const [newProdName, setNewProdName] = useState('');
  const [newProdSize, setNewProdSize] = useState('');
  const [newProdExample, setNewProdExample] = useState('');
  const [newProdPoints, setNewProdPoints] = useState('250');
  const [newProdWeight, setNewProdWeight] = useState('20');
  const [editingProductId, setEditingProductId] = useState(null);
  const [editProd, setEditProd] = useState(null);
  const [productBusy, setProductBusy] = useState(false);
  const [confirmDeleteProdId, setConfirmDeleteProdId] = useState(null);

  // Rewards (Redeem items) CRUD state
  const [newRewTitle, setNewRewTitle] = useState('');
  const [newRewCategory, setNewRewCategory] = useState('Voucher');
  const [newRewCost, setNewRewCost] = useState('5000');
  const [newRewPartner, setNewRewPartner] = useState('Kantin & Koperasi Sekolah');
  const [newRewDesc, setNewRewDesc] = useState('');
  const [newRewPrefix, setNewRewPrefix] = useState('ECO-VCR');
  const [newRewReqPhone, setNewRewReqPhone] = useState(false);
  const [newRewIsTree, setNewRewIsTree] = useState(false);
  const [editingRewardId, setEditingRewardId] = useState(null);
  const [editRew, setEditRew] = useState(null);
  const [rewardBusy, setRewardBusy] = useState(false);
  const [confirmDeleteRewId, setConfirmDeleteRewId] = useState(null);

  // Users / Transactions tab state
  const [searchQuery, setSearchQuery] = useState('');
  const [txFilter, setTxFilter] = useState('all');
  const [adjustTargetId, setAdjustTargetId] = useState(null);
  const [adjustAmount, setAdjustAmount] = useState('');
  const [adjustNote, setAdjustNote] = useState('');
  const [busyUserId, setBusyUserId] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const [ovData, prodData, rewData] = await Promise.all([
        apiFetch('/api/admin/overview'),
        apiFetch('/api/admin/products'),
        apiFetch('/api/admin/rewards'),
      ]);
      setOverview(ovData);
      const list = prodData.products || [];
      setProducts(list);
      setRewards(rewData.rewards || []);
      setAwardProductId((prev) => {
        if (prev && list.some((p) => p.id === prev && p.isActive)) return prev;
        return list.find((p) => p.isActive)?.id || list[0]?.id || '';
      });
    } catch (err) {
      setErrorMsg(err?.message || 'Gagal memuat data Panel Admin.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return undefined;
    let cancelled = false;
    (async () => {
      try {
        const [ovData, prodData, rewData] = await Promise.all([
          apiFetch('/api/admin/overview'),
          apiFetch('/api/admin/products'),
          apiFetch('/api/admin/rewards'),
        ]);
        if (cancelled) return;
        setOverview(ovData);
        const list = prodData.products || [];
        setProducts(list);
        setRewards(rewData.rewards || []);
        setAwardProductId((prev) => {
          if (prev && list.some((p) => p.id === prev && p.isActive)) return prev;
          return list.find((p) => p.isActive)?.id || list[0]?.id || '';
        });
        setErrorMsg('');
      } catch (err) {
        if (!cancelled) {
          setErrorMsg(err?.message || 'Gagal memuat data Panel Admin.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      cancelled = true;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  const activeProducts = useMemo(() => products.filter((p) => p.isActive), [products]);

  const selectedStudent = useMemo(
    () => overview.users.find((u) => u.id === selectedStudentId) || null,
    [overview.users, selectedStudentId]
  );

  const selectedAwardProduct = useMemo(
    () => activeProducts.find((p) => p.id === awardProductId) || activeProducts[0] || null,
    [activeProducts, awardProductId]
  );

  const studentSuggestions = useMemo(() => {
    const q = manualStudentQuery.trim().toLowerCase();
    if (!q) return overview.users.slice(0, 6);
    const parsedQr = parseStudentQrPayload(manualStudentQuery);
    return overview.users.filter(
      (u) =>
        (parsedQr && u.id.toLowerCase() === parsedQr.id.toLowerCase()) ||
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.id.toLowerCase().startsWith(q)
    );
  }, [overview.users, manualStudentQuery]);

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return overview.users;
    return overview.users.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q)
    );
  }, [overview.users, searchQuery]);

  const filteredTransactions = useMemo(() => {
    if (txFilter === 'in') return overview.transactions.filter((t) => t.amount >= 0);
    if (txFilter === 'out') return overview.transactions.filter((t) => t.amount < 0);
    return overview.transactions;
  }, [overview.transactions, txFilter]);

  if (!isOpen) return null;

  const handleQrDetected = (decodedText) => {
    setErrorMsg('');
    setSuccessMsg('');
    const parsed = parseStudentQrPayload(decodedText);
    if (!parsed) {
      setErrorMsg('QR Code tidak dikenali sebagai QR Siswa EcoBottle.');
      return;
    }
    const found = overview.users.find(
      (u) => u.id.toLowerCase() === parsed.id.toLowerCase()
    );
    if (!found) {
      setErrorMsg('ID siswa dari QR tidak ditemukan. Klik "Muat Ulang" jika siswa baru mendaftar.');
      return;
    }
    setSelectedStudentId(found.id);
    setSuccessMsg(`QR terdeteksi: ${found.name} (${found.email}). Silakan masukkan jumlah botol atau poin.`);
  };

  const handleAwardSubmit = async (event) => {
    event.preventDefault();
    if (!selectedStudent || awarding) return;

    setErrorMsg('');
    setSuccessMsg('');
    setAwarding(true);

    try {
      const payload =
        awardMode === 'product'
          ? {
              userId: selectedStudent.id,
              mode: 'product',
              productId: selectedAwardProduct?.id,
              quantity: Math.max(1, Math.floor(Number(awardQty) || 1)),
              note: awardNote,
            }
          : {
              userId: selectedStudent.id,
              mode: 'manual',
              manualPoints: Math.floor(Number(awardManualPoints) || 0),
              manualBottles: Math.max(0, Math.floor(Number(awardManualBottles) || 0)),
              note: awardNote,
            };

      const res = await apiFetch('/api/admin/award', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      setSuccessMsg(
        `${res.message} Total poin ${res.student.name} sekarang ${formatPoints(res.student.balance)}.`
      );
      onNotify?.('Poin Terkirim!', res.message);
      setAwardQty(1);
      setAwardManualPoints('');
      setAwardNote('');
      await loadAll();
      if (selectedStudent.id === currentUserId) {
        await onWalletPossiblyChanged?.();
      }
    } catch (err) {
      setErrorMsg(err?.message || 'Gagal mengirim poin ke siswa.');
    } finally {
      setAwarding(false);
    }
  };

  const handleCreateProduct = async (event) => {
    event.preventDefault();
    setProductBusy(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await apiFetch('/api/admin/products', {
        method: 'POST',
        body: JSON.stringify({
          action: 'create',
          name: newProdName,
          size: newProdSize,
          example: newProdExample,
          pointsPerUnit: Number(newProdPoints),
          weightGrams: Number(newProdWeight),
        }),
      });
      setNewProdName('');
      setNewProdSize('');
      setNewProdExample('');
      setNewProdPoints('250');
      setNewProdWeight('20');
      setSuccessMsg(res.message);
      onNotify?.('Produk Ditambahkan', res.message);
      await loadAll();
      await onProductsChanged?.();
    } catch (err) {
      setErrorMsg(err?.message || 'Gagal menambah produk.');
    } finally {
      setProductBusy(false);
    }
  };

  const handleSaveEditProduct = async (event) => {
    event.preventDefault();
    if (!editProd) return;
    setProductBusy(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await apiFetch('/api/admin/products', {
        method: 'POST',
        body: JSON.stringify({
          action: 'update',
          id: editProd.id,
          name: editProd.name,
          size: editProd.size,
          example: editProd.example,
          pointsPerUnit: Number(editProd.pointsPerUnit),
          weightGrams: Number(editProd.weightGrams),
          isActive: editProd.isActive,
        }),
      });
      setEditingProductId(null);
      setEditProd(null);
      setSuccessMsg(res.message);
      onNotify?.('Produk Diperbarui', res.message);
      await loadAll();
      await onProductsChanged?.();
    } catch (err) {
      setErrorMsg(err?.message || 'Gagal menyimpan perubahan produk.');
    } finally {
      setProductBusy(false);
    }
  };

  const handleToggleProductActive = async (product) => {
    setProductBusy(true);
    setErrorMsg('');
    try {
      await apiFetch('/api/admin/products', {
        method: 'POST',
        body: JSON.stringify({
          action: 'update',
          id: product.id,
          name: product.name,
          size: product.size,
          example: product.example,
          pointsPerUnit: product.pointsPerUnit,
          weightGrams: product.weightGrams,
          isActive: !product.isActive,
        }),
      });
      await loadAll();
      await onProductsChanged?.();
    } catch (err) {
      setErrorMsg(err?.message || 'Gagal mengubah status produk.');
    } finally {
      setProductBusy(false);
    }
  };

  const handleDeleteProduct = async (productId) => {
    if (confirmDeleteProdId !== productId) {
      setConfirmDeleteProdId(productId);
      return;
    }
    setProductBusy(true);
    setErrorMsg('');
    try {
      const res = await apiFetch('/api/admin/products', {
        method: 'POST',
        body: JSON.stringify({ action: 'delete', id: productId }),
      });
      setConfirmDeleteProdId(null);
      setSuccessMsg(res.message);
      onNotify?.('Produk Dihapus', res.message, 'info');
      await loadAll();
      await onProductsChanged?.();
    } catch (err) {
      setErrorMsg(err?.message || 'Gagal menghapus produk.');
    } finally {
      setProductBusy(false);
    }
  };

  const handleCreateReward = async (event) => {
    event.preventDefault();
    setRewardBusy(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await apiFetch('/api/admin/rewards', {
        method: 'POST',
        body: JSON.stringify({
          action: 'create',
          title: newRewTitle,
          category: newRewCategory,
          cost: Number(newRewCost),
          partner: newRewPartner,
          description: newRewDesc,
          codePrefix: newRewPrefix,
          requiresPhone: newRewReqPhone,
          isTreeDonation: newRewIsTree,
        }),
      });
      setNewRewTitle('');
      setNewRewCategory('Voucher');
      setNewRewCost('5000');
      setNewRewPartner('Kantin & Koperasi Sekolah');
      setNewRewDesc('');
      setNewRewPrefix('ECO-VCR');
      setNewRewReqPhone(false);
      setNewRewIsTree(false);
      setSuccessMsg(res.message);
      onNotify?.('Hadiah Ditambahkan', res.message);
      await loadAll();
      await onRewardsChanged?.();
    } catch (err) {
      setErrorMsg(err?.message || 'Gagal menambah barang / voucher.');
    } finally {
      setRewardBusy(false);
    }
  };

  const handleSaveEditReward = async (event) => {
    event.preventDefault();
    if (!editRew) return;
    setRewardBusy(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await apiFetch('/api/admin/rewards', {
        method: 'POST',
        body: JSON.stringify({
          action: 'update',
          id: editRew.id,
          title: editRew.title,
          category: editRew.category,
          cost: Number(editRew.cost),
          partner: editRew.partner,
          description: editRew.description,
          codePrefix: editRew.codePrefix,
          requiresPhone: Boolean(editRew.requiresPhone),
          isTreeDonation: Boolean(editRew.isTreeDonation),
          isActive: editRew.isActive,
        }),
      });
      setEditingRewardId(null);
      setEditRew(null);
      setSuccessMsg(res.message);
      onNotify?.('Hadiah Diperbarui', res.message);
      await loadAll();
      await onRewardsChanged?.();
    } catch (err) {
      setErrorMsg(err?.message || 'Gagal menyimpan perubahan hadiah.');
    } finally {
      setRewardBusy(false);
    }
  };

  const handleToggleRewardActive = async (reward) => {
    setRewardBusy(true);
    setErrorMsg('');
    try {
      await apiFetch('/api/admin/rewards', {
        method: 'POST',
        body: JSON.stringify({
          action: 'update',
          id: reward.id,
          title: reward.title,
          category: reward.category,
          cost: reward.cost,
          partner: reward.partner,
          description: reward.description,
          codePrefix: reward.codePrefix,
          requiresPhone: reward.requiresPhone,
          isTreeDonation: reward.isTreeDonation,
          isActive: !reward.isActive,
        }),
      });
      await loadAll();
      await onRewardsChanged?.();
    } catch (err) {
      setErrorMsg(err?.message || 'Gagal mengubah status hadiah.');
    } finally {
      setRewardBusy(false);
    }
  };

  const handleDeleteReward = async (rewardId) => {
    if (confirmDeleteRewId !== rewardId) {
      setConfirmDeleteRewId(rewardId);
      return;
    }
    setRewardBusy(true);
    setErrorMsg('');
    try {
      const res = await apiFetch('/api/admin/rewards', {
        method: 'POST',
        body: JSON.stringify({ action: 'delete', id: rewardId }),
      });
      setConfirmDeleteRewId(null);
      setSuccessMsg(res.message);
      onNotify?.('Hadiah Dihapus', res.message, 'info');
      await loadAll();
      await onRewardsChanged?.();
    } catch (err) {
      setErrorMsg(err?.message || 'Gagal menghapus hadiah / voucher.');
    } finally {
      setRewardBusy(false);
    }
  };

  const runAdminAction = async (payload, affectsCurrentUser = false) => {
    setBusyUserId(payload.userId);
    setErrorMsg('');
    try {
      const res = await apiFetch('/api/admin/users', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      onNotify?.('Aksi Admin Berhasil', res.message || 'Perubahan disimpan ke database.');
      setConfirmAction(null);
      setAdjustTargetId(null);
      setAdjustAmount('');
      setAdjustNote('');
      await loadAll();
      if (affectsCurrentUser) {
        await onWalletPossiblyChanged?.();
      }
    } catch (err) {
      setErrorMsg(err?.message || 'Gagal menjalankan aksi admin.');
    } finally {
      setBusyUserId(null);
    }
  };

  const handleAdjustSubmit = (event, targetUser) => {
    event.preventDefault();
    const numeric = Math.floor(Number(adjustAmount));
    if (!Number.isFinite(numeric) || numeric === 0) {
      setErrorMsg('Masukkan nominal penyesuaian bukan nol (contoh: 500 atau -200).');
      return;
    }
    runAdminAction(
      {
        action: 'adjust_balance',
        userId: targetUser.id,
        amount: numeric,
        note: adjustNote,
      },
      targetUser.id === currentUserId
    );
  };

  const safeAwardQty = Math.max(1, Math.floor(Number(awardQty) || 1));
  const previewAwardPoints =
    awardMode === 'product'
      ? (selectedAwardProduct?.pointsPerUnit || 0) * safeAwardQty
      : Math.max(0, Math.floor(Number(awardManualPoints) || 0));

  const { stats } = overview;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-3 backdrop-blur-sm sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-modal-title"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[93vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 bg-gradient-to-r from-emerald-50/90 to-white p-4 sm:p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm shadow-emerald-600/20">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 id="admin-modal-title" className="text-base font-extrabold text-slate-900 sm:text-lg">
                Panel Panitia &amp; Admin Sekolah
              </h2>
              <p className="text-xs text-slate-500">
                Scan QR siswa, kirim poin otomatis, kelola produk botol &amp; daftar hadiah/voucher.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              id="admin-refresh-btn"
              onClick={loadAll}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Muat Ulang</span>
            </button>
            <button
              type="button"
              id="admin-close-btn"
              onClick={onClose}
              aria-label="Tutup Panel Admin"
              className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-2 gap-2.5 border-b border-slate-100 bg-slate-50/60 p-3 sm:grid-cols-4 sm:gap-3 sm:px-5">
          <div className="rounded-xl border border-slate-200/70 bg-white p-2.5 sm:p-3">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500">
              <Users className="h-3.5 w-3.5 text-emerald-600" />
              Total Akun
            </div>
            <p className="mt-1 text-base font-extrabold text-slate-900 tabular-nums sm:text-lg">
              {stats.totalUsers}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200/70 bg-white p-2.5 sm:p-3">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500">
              <Wallet className="h-3.5 w-3.5 text-emerald-600" />
              Total Poin
            </div>
            <p className="mt-1 text-base font-extrabold text-emerald-700 tabular-nums sm:text-lg">
              {formatPoints(stats.totalBalance)}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200/70 bg-white p-2.5 sm:p-3">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500">
              <Milk className="h-3.5 w-3.5 text-emerald-600" />
              Total Botol
            </div>
            <p className="mt-1 text-base font-extrabold text-slate-900 tabular-nums sm:text-lg">
              {stats.totalBottles} <span className="text-xs font-semibold text-slate-500">pcs</span>
            </p>
          </div>
          <div className="rounded-xl border border-slate-200/70 bg-white p-2.5 sm:p-3">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500">
              <Scale className="h-3.5 w-3.5 text-emerald-600" />
              Plastik Terselamatkan
            </div>
            <p className="mt-1 text-base font-extrabold text-slate-900 tabular-nums sm:text-lg">
              {formatWeightKg(stats.totalWeightGrams)}
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto border-b border-slate-100 px-4 py-2.5 sm:px-5">
          {[
            { id: 'scan', label: 'Scan QR Siswa', icon: QrCode },
            { id: 'products', label: `Produk Botol (${products.length})`, icon: PackagePlus },
            { id: 'rewards', label: `Hadiah / Voucher (${rewards.length})`, icon: Gift },
            { id: 'users', label: `Daftar Akun (${overview.users.length})`, icon: Users },
            { id: 'transactions', label: `Transaksi (${overview.transactions.length})`, icon: ArrowDownLeft },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                id={`admin-tab-${tab.id}`}
                onClick={() => {
                  setActiveTab(tab.id);
                  setErrorMsg('');
                  setSuccessMsg('');
                }}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition-colors ${
                  active
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-emerald-50 hover:text-emerald-700'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {errorMsg && (
            <div
              role="alert"
              className="mb-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div
              role="status"
              className="mb-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-800"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* TAB 1: SCAN QR SISWA & KIRIM POIN */}
          {activeTab === 'scan' && (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-6">
                <QrScannerPanel onDetected={handleQrDetected} />

                <div className="space-y-2 rounded-2xl border border-slate-200 bg-white p-4">
                  <label className="block text-xs font-bold text-slate-700">
                    Atau Cari Siswa / Tempel Kode QR Manual
                    <div className="relative mt-1.5">
                      <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        id="admin-student-search"
                        value={manualStudentQuery}
                        onChange={(e) => setManualStudentQuery(e.target.value)}
                        placeholder="Ketik nama, email, atau tempel teks QR..."
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-8 text-xs font-medium text-slate-800 focus:border-emerald-500 focus:bg-white focus:outline-none"
                      />
                    </div>
                  </label>

                  <div className="max-h-52 space-y-1.5 overflow-y-auto pt-1">
                    {studentSuggestions.length === 0 ? (
                      <p className="py-3 text-center text-xs text-slate-400">
                        Siswa tidak ditemukan.
                      </p>
                    ) : (
                      studentSuggestions.map((u) => {
                        const isPicked = u.id === selectedStudentId;
                        return (
                          <button
                            key={u.id}
                            type="button"
                            onClick={() => {
                              setSelectedStudentId(u.id);
                              setErrorMsg('');
                              setSuccessMsg('');
                            }}
                            className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs transition-colors ${
                              isPicked
                                ? 'border-emerald-500 bg-emerald-50 font-bold text-emerald-900'
                                : 'border-slate-100 bg-slate-50 hover:border-emerald-200 hover:bg-white'
                            }`}
                          >
                            <div className="min-w-0">
                              <p className="truncate font-bold text-slate-900">{u.name}</p>
                              <p className="truncate text-[11px] text-slate-500">{u.email}</p>
                            </div>
                            <span className="shrink-0 font-extrabold text-emerald-700 tabular-nums">
                              {formatPoints(u.balance)}
                            </span>
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6">
                {!selectedStudent ? (
                  <div className="flex h-full min-h-[260px] flex-col items-center justify-center rounded-2xl border border-dashed border-emerald-200 bg-emerald-50/35 p-6 text-center">
                    <QrCode className="h-12 w-12 text-emerald-400" />
                    <p className="mt-3 text-sm font-extrabold text-slate-800">
                      Belum Ada Siswa Dipilih
                    </p>
                    <p className="mt-1 max-w-xs text-xs text-slate-500">
                      Buka kamera untuk memindai QR Code siswa, atau pilih nama siswa di sebelah
                      kiri untuk mengirim poin.
                    </p>
                  </div>
                ) : (
                  <form
                    onSubmit={handleAwardSubmit}
                    className="space-y-4 rounded-2xl border border-emerald-200 bg-white p-4 shadow-sm sm:p-5"
                  >
                    {/* Selected Student Card */}
                    <div className="flex items-start justify-between gap-3 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-600 p-4 text-white">
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold text-emerald-100">
                          Penerima Poin Terpilih
                        </p>
                        <p className="truncate text-base font-extrabold">{selectedStudent.name}</p>
                        <p className="truncate text-xs text-emerald-50">{selectedStudent.email}</p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="text-[11px] text-emerald-100">Poin Saat Ini</p>
                        <p className="text-base font-extrabold tabular-nums">
                          {formatPoints(selectedStudent.balance)}
                        </p>
                        <p className="text-[11px] text-emerald-100 tabular-nums">
                          {selectedStudent.totalBottles} botol
                        </p>
                      </div>
                    </div>

                    {/* Award Mode Switcher */}
                    <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
                      <button
                        type="button"
                        id="admin-award-mode-product"
                        onClick={() => setAwardMode('product')}
                        className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                          awardMode === 'product'
                            ? 'bg-white text-emerald-700 shadow-sm'
                            : 'text-slate-600'
                        }`}
                      >
                        Hitung per Produk
                      </button>
                      <button
                        type="button"
                        id="admin-award-mode-manual"
                        onClick={() => setAwardMode('manual')}
                        className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                          awardMode === 'manual'
                            ? 'bg-white text-emerald-700 shadow-sm'
                            : 'text-slate-600'
                        }`}
                      >
                        Input Poin Manual
                      </button>
                    </div>

                    {awardMode === 'product' ? (
                      <div className="space-y-3">
                        <label className="block text-xs font-bold text-slate-700">
                          Pilih Jenis Botol / Produk
                          <select
                            id="admin-award-product"
                            value={awardProductId}
                            onChange={(e) => setAwardProductId(e.target.value)}
                            className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-bold text-slate-800 focus:border-emerald-500 focus:bg-white focus:outline-none"
                          >
                            {activeProducts.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.name} ({p.size}) — {formatPoints(p.pointsPerUnit)} / item
                              </option>
                            ))}
                          </select>
                        </label>

                        <div>
                          <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                            <span>Jumlah Botol / Item</span>
                            <div className="flex gap-1">
                              {[1, 5, 10, 20].map((num) => (
                                <button
                                  key={num}
                                  type="button"
                                  onClick={() => setAwardQty(num)}
                                  className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-bold hover:border-emerald-300 hover:bg-emerald-50"
                                >
                                  {num}
                                </button>
                              ))}
                            </div>
                          </div>
                          <input
                            type="number"
                            id="admin-award-qty"
                            min={1}
                            max={1000}
                            value={awardQty}
                            onChange={(e) => setAwardQty(Math.max(1, Number(e.target.value) || 1))}
                            className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-center text-base font-extrabold text-slate-900 tabular-nums focus:border-emerald-500 focus:bg-white focus:outline-none"
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <label className="block text-xs font-bold text-slate-700">
                          Jumlah Poin yang Dikirim
                          <input
                            type="number"
                            id="admin-award-manual-points"
                            required
                            min={1}
                            max={1000000}
                            value={awardManualPoints}
                            onChange={(e) => setAwardManualPoints(e.target.value)}
                            placeholder="Contoh: 500"
                            className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-extrabold text-emerald-700 tabular-nums focus:border-emerald-500 focus:bg-white focus:outline-none"
                          />
                        </label>
                        <label className="block text-xs font-bold text-slate-700">
                          Jumlah Botol (opsional)
                          <input
                            type="number"
                            min={0}
                            max={1000}
                            value={awardManualBottles}
                            onChange={(e) => setAwardManualBottles(e.target.value)}
                            className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-bold text-slate-800 tabular-nums focus:border-emerald-500 focus:bg-white focus:outline-none"
                          />
                        </label>
                      </div>
                    )}

                    <label className="block text-xs font-bold text-slate-700">
                      Catatan Panitia (opsional)
                      <input
                        type="text"
                        maxLength={120}
                        value={awardNote}
                        onChange={(e) => setAwardNote(e.target.value)}
                        placeholder="Misal: Kelas 8A · Botol bersih & sudah diremas"
                        className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 focus:border-emerald-500 focus:bg-white focus:outline-none"
                      />
                    </label>

                    <div className="flex items-center justify-between rounded-xl bg-emerald-50 px-4 py-3">
                      <span className="text-xs font-bold text-emerald-800">
                        Total Poin Dikirim
                      </span>
                      <span className="text-lg font-extrabold text-emerald-700 tabular-nums">
                        +{formatPoints(previewAwardPoints)}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedStudentId(null)}
                        className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
                      >
                        Ganti Siswa
                      </button>
                      <button
                        type="submit"
                        id="admin-award-submit"
                        disabled={awarding || previewAwardPoints < 1}
                        className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-extrabold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-50"
                      >
                        {awarding ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Mengirim Poin...
                          </>
                        ) : (
                          <>
                            <Send className="h-4 w-4" />
                            Kirim Poin ke Siswa
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: KATALOG PRODUK (ADD / EDIT / DELETE) */}
          {activeTab === 'products' && (
            <div className="space-y-5">
              {/* Add Product Form */}
              <form
                onSubmit={handleCreateProduct}
                className="rounded-2xl border border-emerald-200 bg-[#F0F7F4]/80 p-4"
              >
                <p className="flex items-center gap-1.5 text-xs font-extrabold text-emerald-900">
                  <Plus className="h-4 w-4 text-emerald-600" />
                  Tambah Jenis Botol / Produk Baru
                </p>
                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-12">
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={80}
                    value={newProdName}
                    onChange={(e) => setNewProdName(e.target.value)}
                    placeholder="Nama (mis. Kaleng Minuman)"
                    className="rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs font-semibold sm:col-span-4"
                  />
                  <input
                    type="text"
                    required
                    maxLength={40}
                    value={newProdSize}
                    onChange={(e) => setNewProdSize(e.target.value)}
                    placeholder="Ukuran (mis. 330 ml)"
                    className="rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs font-semibold sm:col-span-2"
                  />
                  <input
                    type="number"
                    required
                    min={1}
                    max={1000000}
                    value={newProdPoints}
                    onChange={(e) => setNewProdPoints(e.target.value)}
                    placeholder="Poin / 1 item"
                    className="rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs font-extrabold text-emerald-700 sm:col-span-2"
                  />
                  <input
                    type="number"
                    required
                    min={0}
                    max={10000}
                    value={newProdWeight}
                    onChange={(e) => setNewProdWeight(e.target.value)}
                    placeholder="Berat (g)"
                    className="rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs font-semibold sm:col-span-2"
                  />
                  <button
                    type="submit"
                    id="admin-product-add-btn"
                    disabled={productBusy}
                    className="inline-flex items-center justify-center gap-1 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-extrabold text-white hover:bg-emerald-700 disabled:opacity-60 sm:col-span-2"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Tambah
                  </button>
                  <input
                    type="text"
                    maxLength={120}
                    value={newProdExample}
                    onChange={(e) => setNewProdExample(e.target.value)}
                    placeholder="Contoh barang (opsional, mis. Kaleng soda / susu)"
                    className="rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs sm:col-span-12"
                  />
                </div>
              </form>

              {/* Product List */}
              <div className="space-y-2.5">
                {products.map((p) => {
                  const isEditing = editingProductId === p.id && editProd;
                  const isConfirmDel = confirmDeleteProdId === p.id;
                  return (
                    <div
                      key={p.id}
                      className={`rounded-2xl border p-4 ${
                        p.isActive
                          ? 'border-slate-200 bg-white'
                          : 'border-slate-200 bg-slate-50 opacity-75'
                      }`}
                    >
                      {isEditing ? (
                        <form
                          onSubmit={handleSaveEditProduct}
                          className="grid grid-cols-1 gap-2.5 sm:grid-cols-12"
                        >
                          <input
                            type="text"
                            required
                            value={editProd.name}
                            onChange={(e) => setEditProd({ ...editProd, name: e.target.value })}
                            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold sm:col-span-3"
                          />
                          <input
                            type="text"
                            required
                            value={editProd.size}
                            onChange={(e) => setEditProd({ ...editProd, size: e.target.value })}
                            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold sm:col-span-2"
                          />
                          <input
                            type="number"
                            required
                            min={1}
                            value={editProd.pointsPerUnit}
                            onChange={(e) =>
                              setEditProd({ ...editProd, pointsPerUnit: e.target.value })
                            }
                            className="rounded-lg border border-emerald-300 px-3 py-1.5 text-xs font-extrabold text-emerald-700 sm:col-span-2"
                          />
                          <input
                            type="number"
                            required
                            min={0}
                            value={editProd.weightGrams}
                            onChange={(e) =>
                              setEditProd({ ...editProd, weightGrams: e.target.value })
                            }
                            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs sm:col-span-2"
                          />
                          <div className="flex gap-1.5 sm:col-span-3">
                            <button
                              type="submit"
                              disabled={productBusy}
                              className="flex-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white"
                            >
                              Simpan
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingProductId(null);
                                setEditProd(null);
                              }}
                              className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold text-slate-600"
                            >
                              Batal
                            </button>
                          </div>
                        </form>
                      ) : (
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="text-sm font-extrabold text-slate-900">
                                {p.name}{' '}
                                <span className="font-semibold text-slate-500">({p.size})</span>
                              </p>
                              <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                  p.isActive
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : 'bg-slate-200 text-slate-600'
                                }`}
                              >
                                {p.isActive ? 'Aktif' : 'Nonaktif'}
                              </span>
                            </div>
                            <p className="mt-0.5 text-xs text-slate-500">
                              {p.example || 'Produk daur ulang sekolah'} · ~{p.weightGrams} g
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-extrabold text-emerald-700 tabular-nums">
                              {formatPoints(p.pointsPerUnit)} / item
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingProductId(p.id);
                                setEditProd({ ...p });
                                setConfirmDeleteProdId(null);
                              }}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-50"
                            >
                              <Pencil className="h-3 w-3" />
                              Ubah
                            </button>
                            <button
                              type="button"
                              disabled={productBusy}
                              onClick={() => handleToggleProductActive(p)}
                              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-600 hover:bg-slate-50"
                            >
                              {p.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                            </button>
                            <button
                              type="button"
                              disabled={productBusy}
                              onClick={() => handleDeleteProduct(p.id)}
                              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold ${
                                isConfirmDel
                                  ? 'bg-rose-600 text-white'
                                  : 'border border-slate-200 bg-white text-rose-600 hover:bg-rose-50'
                              }`}
                            >
                              <Trash2 className="h-3 w-3" />
                              {isConfirmDel ? 'Yakin?' : 'Hapus'}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: DAFTAR HADIAH / VOUCHER PENUKARAN POIN */}
          {activeTab === 'rewards' && (
            <div className="space-y-5">
              {/* Add Reward Form */}
              <form
                onSubmit={handleCreateReward}
                className="rounded-2xl border border-emerald-200 bg-[#F0F7F4]/80 p-4"
              >
                <p className="flex items-center gap-1.5 text-xs font-extrabold text-emerald-900">
                  <Plus className="h-4 w-4 text-emerald-600" />
                  Tambah Barang / Voucher Penukaran Poin Baru
                </p>
                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-12">
                  <input
                    type="text"
                    id="admin-reward-title"
                    required
                    minLength={2}
                    maxLength={80}
                    value={newRewTitle}
                    onChange={(e) => setNewRewTitle(e.target.value)}
                    placeholder="Nama barang / voucher (mis. Paket Alat Tulis)"
                    className="rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs font-semibold sm:col-span-5"
                  />
                  <select
                    value={newRewCategory}
                    onChange={(e) => setNewRewCategory(e.target.value)}
                    className="rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs font-semibold sm:col-span-3"
                  >
                    {REWARD_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    id="admin-reward-cost"
                    required
                    min={1}
                    max={10000000}
                    value={newRewCost}
                    onChange={(e) => setNewRewCost(e.target.value)}
                    placeholder="Harga Poin"
                    className="rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs font-extrabold text-emerald-700 sm:col-span-2"
                  />
                  <button
                    type="submit"
                    id="admin-reward-add-btn"
                    disabled={rewardBusy}
                    className="inline-flex items-center justify-center gap-1 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-extrabold text-white hover:bg-emerald-700 disabled:opacity-60 sm:col-span-2"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Tambah
                  </button>
                  <input
                    type="text"
                    maxLength={80}
                    value={newRewPartner}
                    onChange={(e) => setNewRewPartner(e.target.value)}
                    placeholder="Lokasi ambil / mitra (mis. Koperasi Sekolah)"
                    className="rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs sm:col-span-5"
                  />
                  <input
                    type="text"
                    maxLength={12}
                    value={newRewPrefix}
                    onChange={(e) => setNewRewPrefix(e.target.value.toUpperCase())}
                    placeholder="Prefix kode (ECO-VCR)"
                    className="rounded-xl border border-emerald-200 bg-white px-3 py-2 font-mono text-xs uppercase sm:col-span-3"
                  />
                  <input
                    type="text"
                    maxLength={200}
                    value={newRewDesc}
                    onChange={(e) => setNewRewDesc(e.target.value)}
                    placeholder="Deskripsi singkat (opsional)"
                    className="rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs sm:col-span-4"
                  />
                  <div className="flex flex-wrap items-center gap-4 pt-1 text-[11px] font-semibold text-slate-700 sm:col-span-12">
                    <label className="inline-flex cursor-pointer items-center gap-2">
                      <input
                        type="checkbox"
                        checked={newRewReqPhone}
                        onChange={(e) => setNewRewReqPhone(e.target.checked)}
                        className="h-3.5 w-3.5 accent-emerald-600"
                      />
                      Wajib isi nomor HP E-Wallet saat menukar
                    </label>
                    <label className="inline-flex cursor-pointer items-center gap-2">
                      <input
                        type="checkbox"
                        checked={newRewIsTree}
                        onChange={(e) => setNewRewIsTree(e.target.checked)}
                        className="h-3.5 w-3.5 accent-emerald-600"
                      />
                      Hitung sebagai donasi 1 bibit pohon
                    </label>
                  </div>
                </div>
              </form>

              {/* Rewards List */}
              <div className="space-y-2.5">
                {rewards.length === 0 ? (
                  <p className="rounded-2xl border border-dashed border-slate-200 py-8 text-center text-xs text-slate-500">
                    Belum ada barang / voucher. Tambahkan melalui formulir di atas.
                  </p>
                ) : (
                  rewards.map((r) => {
                    const isEditing = editingRewardId === r.id && editRew;
                    const isConfirmDel = confirmDeleteRewId === r.id;
                    return (
                      <div
                        key={r.id}
                        className={`rounded-2xl border p-4 ${
                          r.isActive
                            ? 'border-slate-200 bg-white'
                            : 'border-slate-200 bg-slate-50 opacity-75'
                        }`}
                      >
                        {isEditing ? (
                          <form
                            onSubmit={handleSaveEditReward}
                            className="grid grid-cols-1 gap-2.5 sm:grid-cols-12"
                          >
                            <input
                              type="text"
                              required
                              minLength={2}
                              maxLength={80}
                              value={editRew.title}
                              onChange={(e) => setEditRew({ ...editRew, title: e.target.value })}
                              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold sm:col-span-5"
                            />
                            <select
                              value={editRew.category}
                              onChange={(e) => setEditRew({ ...editRew, category: e.target.value })}
                              className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold sm:col-span-3"
                            >
                              {REWARD_CATEGORIES.map((cat) => (
                                <option key={cat} value={cat}>
                                  {cat}
                                </option>
                              ))}
                            </select>
                            <input
                              type="number"
                              required
                              min={1}
                              max={10000000}
                              value={editRew.cost}
                              onChange={(e) => setEditRew({ ...editRew, cost: e.target.value })}
                              className="rounded-lg border border-emerald-300 px-3 py-1.5 text-xs font-extrabold text-emerald-700 sm:col-span-2"
                            />
                            <input
                              type="text"
                              maxLength={12}
                              value={editRew.codePrefix}
                              onChange={(e) =>
                                setEditRew({ ...editRew, codePrefix: e.target.value.toUpperCase() })
                              }
                              className="rounded-lg border border-slate-200 px-2.5 py-1.5 font-mono text-xs uppercase sm:col-span-2"
                            />
                            <input
                              type="text"
                              maxLength={80}
                              value={editRew.partner}
                              onChange={(e) => setEditRew({ ...editRew, partner: e.target.value })}
                              placeholder="Lokasi ambil / mitra"
                              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs sm:col-span-4"
                            />
                            <input
                              type="text"
                              maxLength={200}
                              value={editRew.description}
                              onChange={(e) =>
                                setEditRew({ ...editRew, description: e.target.value })
                              }
                              placeholder="Deskripsi singkat"
                              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs sm:col-span-5"
                            />
                            <div className="flex gap-1.5 sm:col-span-3">
                              <button
                                type="submit"
                                disabled={rewardBusy}
                                className="flex-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white"
                              >
                                Simpan
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingRewardId(null);
                                  setEditRew(null);
                                }}
                                className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold text-slate-600"
                              >
                                Batal
                              </button>
                            </div>
                            <div className="flex flex-wrap items-center gap-4 text-[11px] font-semibold text-slate-700 sm:col-span-12">
                              <label className="inline-flex cursor-pointer items-center gap-2">
                                <input
                                  type="checkbox"
                                  checked={Boolean(editRew.requiresPhone)}
                                  onChange={(e) =>
                                    setEditRew({ ...editRew, requiresPhone: e.target.checked })
                                  }
                                  className="h-3.5 w-3.5 accent-emerald-600"
                                />
                                Wajib No. HP E-Wallet
                              </label>
                              <label className="inline-flex cursor-pointer items-center gap-2">
                                <input
                                  type="checkbox"
                                  checked={Boolean(editRew.isTreeDonation)}
                                  onChange={(e) =>
                                    setEditRew({ ...editRew, isTreeDonation: e.target.checked })
                                  }
                                  className="h-3.5 w-3.5 accent-emerald-600"
                                />
                                Donasi Pohon
                              </label>
                            </div>
                          </form>
                        ) : (
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <p className="text-sm font-extrabold text-slate-900">{r.title}</p>
                                <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                                  {r.category}
                                </span>
                                <span
                                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                    r.isActive
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : 'bg-slate-200 text-slate-600'
                                  }`}
                                >
                                  {r.isActive ? 'Aktif' : 'Nonaktif'}
                                </span>
                              </div>
                              <p className="mt-0.5 text-xs text-slate-500">
                                {r.description || r.partner} · Kode:{' '}
                                <span className="font-mono font-semibold">{r.codePrefix}</span>
                                {r.requiresPhone ? ' · Wajib No. HP' : ''}
                                {r.isTreeDonation ? ' · +1 Pohon' : ''}
                              </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              <span className="rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-extrabold text-emerald-700 tabular-nums">
                                {formatPoints(r.cost)}
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingRewardId(r.id);
                                  setEditRew({ ...r });
                                  setConfirmDeleteRewId(null);
                                }}
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-50"
                              >
                                <Pencil className="h-3 w-3" />
                                Ubah
                              </button>
                              <button
                                type="button"
                                disabled={rewardBusy}
                                onClick={() => handleToggleRewardActive(r)}
                                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-600 hover:bg-slate-50"
                              >
                                {r.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                              </button>
                              <button
                                type="button"
                                disabled={rewardBusy}
                                onClick={() => handleDeleteReward(r.id)}
                                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold ${
                                  isConfirmDel
                                    ? 'bg-rose-600 text-white'
                                    : 'border border-slate-200 bg-white text-rose-600 hover:bg-rose-50'
                                }`}
                              >
                                <Trash2 className="h-3 w-3" />
                                {isConfirmDel ? 'Yakin?' : 'Hapus'}
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* TAB 4: DAFTAR AKUN */}
          {activeTab === 'users' && (
            <div className="space-y-3">
              <div className="relative w-full sm:w-72">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari nama atau email siswa..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-8 text-xs font-medium text-slate-800 focus:border-emerald-500 focus:bg-white focus:outline-none"
                />
              </div>

              {filteredUsers.map((u) => {
                const isSelf = u.id === currentUserId;
                const isBusy = busyUserId === u.id;
                const isAdjusting = adjustTargetId === u.id;
                const isConfirmReset =
                  confirmAction?.userId === u.id && confirmAction?.type === 'reset';
                const isConfirmDelete =
                  confirmAction?.userId === u.id && confirmAction?.type === 'delete';

                return (
                  <div
                    key={u.id}
                    className="rounded-2xl border border-slate-200/90 bg-slate-50/50 p-4"
                  >
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-extrabold text-slate-900">{u.name}</p>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                              u.role === 'admin'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-emerald-100 text-emerald-800'
                            }`}
                          >
                            {u.role === 'admin' ? 'Admin' : 'Siswa'}
                          </span>
                        </div>
                        <p className="truncate text-xs text-slate-500">{u.email}</p>
                        <p className="mt-1 text-[11px] text-slate-400">
                          Bergabung: {formatDateTimeID(u.createdAt)} · Kuis:{' '}
                          {u.quizClaimed ? `Skor ${u.quizBestScore}/3` : 'Belum diklaim'}
                        </p>
                      </div>
                      <div className="text-left sm:text-right">
                        <p className="text-sm font-extrabold text-emerald-700 tabular-nums">
                          {formatPoints(u.balance)}
                        </p>
                        <p className="text-[11px] font-semibold text-slate-500 tabular-nums">
                          {u.totalBottles} pcs · {formatWeightKg(u.totalWeightGrams)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-200/70 pt-3">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => {
                          setAdjustTargetId(isAdjusting ? null : u.id);
                          setConfirmAction(null);
                          setAdjustAmount('');
                          setAdjustNote('');
                        }}
                        className="rounded-lg border border-emerald-200 bg-white px-2.5 py-1.5 text-[11px] font-bold text-emerald-700 hover:bg-emerald-50"
                      >
                        {isAdjusting ? 'Batal Ubah Poin' : '+/- Ubah Poin'}
                      </button>

                      {!isSelf && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            runAdminAction({
                              action: 'toggle_role',
                              userId: u.id,
                              role: u.role === 'admin' ? 'user' : 'admin',
                            })
                          }
                          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-100"
                        >
                          {u.role === 'admin' ? 'Ubah ke Siswa' : 'Jadikan Admin'}
                        </button>
                      )}

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => {
                          if (isConfirmReset) {
                            runAdminAction({ action: 'reset_wallet', userId: u.id }, isSelf);
                          } else {
                            setConfirmAction({ userId: u.id, type: 'reset' });
                            setAdjustTargetId(null);
                          }
                        }}
                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold ${
                          isConfirmReset
                            ? 'bg-amber-500 text-white'
                            : 'border border-slate-200 bg-white text-slate-600 hover:bg-amber-50'
                        }`}
                      >
                        <RotateCcw className="h-3 w-3" />
                        {isConfirmReset ? 'Yakin Reset 0 Poin?' : 'Reset Poin'}
                      </button>

                      {!isSelf && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => {
                            if (isConfirmDelete) {
                              runAdminAction({ action: 'delete_user', userId: u.id });
                            } else {
                              setConfirmAction({ userId: u.id, type: 'delete' });
                              setAdjustTargetId(null);
                            }
                          }}
                          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold ${
                            isConfirmDelete
                              ? 'bg-rose-600 text-white'
                              : 'border border-slate-200 bg-white text-rose-600 hover:bg-rose-50'
                          }`}
                        >
                          <Trash2 className="h-3 w-3" />
                          {isConfirmDelete ? 'Yakin Hapus?' : 'Hapus'}
                        </button>
                      )}
                    </div>

                    {isAdjusting && (
                      <form
                        onSubmit={(e) => handleAdjustSubmit(e, u)}
                        className="mt-3 grid grid-cols-1 gap-2 rounded-xl border border-emerald-200 bg-emerald-50/60 p-3 sm:grid-cols-12"
                      >
                        <input
                          type="number"
                          required
                          value={adjustAmount}
                          onChange={(e) => setAdjustAmount(e.target.value)}
                          placeholder="Nominal (mis. 500 / -200)"
                          className="rounded-lg border border-emerald-200 bg-white px-3 py-2 text-xs font-bold sm:col-span-4"
                        />
                        <input
                          type="text"
                          maxLength={120}
                          value={adjustNote}
                          onChange={(e) => setAdjustNote(e.target.value)}
                          placeholder="Alasan / catatan (opsional)"
                          className="rounded-lg border border-emerald-200 bg-white px-3 py-2 text-xs sm:col-span-5"
                        />
                        <button
                          type="submit"
                          disabled={isBusy}
                          className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-extrabold text-white sm:col-span-3"
                        >
                          Simpan Poin
                        </button>
                      </form>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* TAB 4: SEMUA TRANSAKSI */}
          {activeTab === 'transactions' && (
            <div className="space-y-3">
              <div className="flex items-center gap-1.5">
                {[
                  { id: 'all', label: 'Semua' },
                  { id: 'in', label: 'Masuk' },
                  { id: 'out', label: 'Keluar' },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setTxFilter(f.id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                      txFilter === f.id
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-emerald-50'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {filteredTransactions.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-200 py-10 text-center text-sm font-medium text-slate-500">
                  Belum ada transaksi pada kategori ini.
                </div>
              ) : (
                filteredTransactions.map((tx) => {
                  const isIncoming = tx.amount >= 0;
                  const isQuiz = tx.type === 'quiz';
                  return (
                    <div
                      key={tx.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                            isQuiz
                              ? 'bg-teal-100 text-teal-700'
                              : isIncoming
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-amber-100 text-amber-700'
                          }`}
                        >
                          {isQuiz ? (
                            <Award className="h-4 w-4" />
                          ) : isIncoming ? (
                            <ArrowDownLeft className="h-4 w-4" />
                          ) : (
                            <ArrowUpRight className="h-4 w-4" />
                          )}
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-slate-900">{tx.title}</p>
                          <p className="text-xs text-slate-500">
                            <strong className="text-slate-700">{tx.userName}</strong> ({tx.userEmail})
                            {' · '}
                            {tx.detail}
                          </p>
                          <p className="mt-0.5 text-[11px] text-slate-400">
                            {formatDateTimeID(tx.date)}
                          </p>
                        </div>
                      </div>

                      <div className="text-right">
                        <p
                          className={`text-sm font-extrabold tabular-nums ${
                            isIncoming ? 'text-emerald-600' : 'text-slate-800'
                          }`}
                        >
                          {isIncoming ? `+${formatPoints(tx.amount)}` : formatPoints(tx.amount)}
                        </p>
                        {tx.bottles > 0 && (
                          <p className="text-[11px] font-semibold text-slate-500 tabular-nums">
                            +{tx.bottles} pcs · {formatWeightKg(tx.weightGrams)}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
