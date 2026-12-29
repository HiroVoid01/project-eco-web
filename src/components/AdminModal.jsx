import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowDownLeft,
  ArrowUpRight,
  Award,
  Loader2,
  Milk,
  RefreshCw,
  RotateCcw,
  Scale,
  Search,
  ShieldCheck,
  Trash2,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { apiFetch } from '../utils/api';
import { formatDateTimeID, formatRupiah, formatWeightKg } from '../utils/formatters';

export default function AdminModal({
  isOpen,
  currentUserId,
  onClose,
  onWalletPossiblyChanged,
  onNotify,
}) {
  const [activeTab, setActiveTab] = useState('users'); // 'users' | 'transactions'
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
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

  const [searchQuery, setSearchQuery] = useState('');
  const [txFilter, setTxFilter] = useState('all'); // 'all' | 'in' | 'out'

  // Inline balance adjust state
  const [adjustTargetId, setAdjustTargetId] = useState(null);
  const [adjustAmount, setAdjustAmount] = useState('');
  const [adjustNote, setAdjustNote] = useState('');
  const [busyUserId, setBusyUserId] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null); // { userId, type: 'reset' | 'delete' }

  const fetchOverview = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const data = await apiFetch('/api/admin/overview');
      setOverview(data);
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
        const data = await apiFetch('/api/admin/overview');
        if (!cancelled) {
          setOverview(data);
          setErrorMsg('');
        }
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
      await fetchOverview();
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
      setErrorMsg('Masukkan nominal penyesuaian bukan nol (contoh: 5000 atau -2000).');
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
        className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 bg-gradient-to-r from-emerald-50/90 to-white p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm shadow-emerald-600/20">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 id="admin-modal-title" className="text-lg font-extrabold text-slate-900">
                Panel Administrator EcoBottle
              </h2>
              <p className="text-xs text-slate-500">
                Pantau seluruh akun pengguna, saldo Eco-Wallet, dan riwayat transaksi di PostgreSQL.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              id="admin-refresh-btn"
              onClick={fetchOverview}
              disabled={loading}
              title="Muat ulang data"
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
        <div className="grid grid-cols-2 gap-3 border-b border-slate-100 bg-slate-50/60 p-4 sm:grid-cols-4 sm:px-5">
          <div className="rounded-xl border border-slate-200/70 bg-white p-3">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500">
              <Users className="h-3.5 w-3.5 text-emerald-600" />
              Total Akun
            </div>
            <p className="mt-1 text-lg font-extrabold text-slate-900 tabular-nums">
              {stats.totalUsers}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200/70 bg-white p-3">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500">
              <Wallet className="h-3.5 w-3.5 text-emerald-600" />
              Total Saldo
            </div>
            <p className="mt-1 text-lg font-extrabold text-emerald-700 tabular-nums">
              {formatRupiah(stats.totalBalance)}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200/70 bg-white p-3">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500">
              <Milk className="h-3.5 w-3.5 text-emerald-600" />
              Total Botol
            </div>
            <p className="mt-1 text-lg font-extrabold text-slate-900 tabular-nums">
              {stats.totalBottles} <span className="text-xs font-semibold text-slate-500">pcs</span>
            </p>
          </div>

          <div className="rounded-xl border border-slate-200/70 bg-white p-3">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500">
              <Scale className="h-3.5 w-3.5 text-emerald-600" />
              Plastik Terselamatkan
            </div>
            <p className="mt-1 text-lg font-extrabold text-slate-900 tabular-nums">
              {formatWeightKg(stats.totalWeightGrams)}
            </p>
          </div>
        </div>

        {/* Tabs & Search */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              id="admin-tab-users"
              onClick={() => setActiveTab('users')}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition-colors ${
                activeTab === 'users'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-emerald-50 hover:text-emerald-700'
              }`}
            >
              Daftar Akun ({overview.users.length})
            </button>
            <button
              type="button"
              id="admin-tab-transactions"
              onClick={() => setActiveTab('transactions')}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition-colors ${
                activeTab === 'transactions'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-emerald-50 hover:text-emerald-700'
              }`}
            >
              Semua Transaksi ({overview.transactions.length})
            </button>
          </div>

          {activeTab === 'users' ? (
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nama atau email..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-1.5 pr-3 pl-8 text-xs font-medium text-slate-800 focus:border-emerald-500 focus:bg-white focus:outline-none"
              />
            </div>
          ) : (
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
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                    txFilter === f.id
                      ? 'bg-emerald-500 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-emerald-50'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Body */}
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

          {loading && overview.users.length === 0 ? (
            <div className="flex items-center justify-center gap-2 py-14 text-sm font-semibold text-slate-500">
              <Loader2 className="h-5 w-5 animate-spin text-emerald-600" />
              Memuat data dari PostgreSQL...
            </div>
          ) : activeTab === 'users' ? (
            <div className="space-y-3">
              {filteredUsers.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-200 py-10 text-center text-sm font-medium text-slate-500">
                  Tidak ada akun yang cocok dengan pencarian.
                </div>
              ) : (
                filteredUsers.map((u) => {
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
                      className="rounded-2xl border border-slate-200/90 bg-slate-50/50 p-4 transition-colors hover:border-emerald-200"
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
                              {u.role === 'admin' ? 'Admin' : 'User'}
                            </span>
                            {isSelf && (
                              <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                                Akun Anda
                              </span>
                            )}
                          </div>
                          <p className="truncate text-xs text-slate-500">{u.email}</p>
                          <p className="mt-1 text-[11px] text-slate-400">
                            Bergabung: {formatDateTimeID(u.createdAt)} · Kuis:{' '}
                            {u.quizClaimed ? `Skor ${u.quizBestScore}/3` : 'Belum diklaim'}
                          </p>
                        </div>

                        <div className="flex shrink-0 flex-wrap items-center gap-4 sm:justify-end">
                          <div className="text-left sm:text-right">
                            <p className="text-sm font-extrabold text-emerald-700 tabular-nums">
                              {formatRupiah(u.balance)}
                            </p>
                            <p className="text-[11px] font-semibold text-slate-500 tabular-nums">
                              {u.totalBottles} pcs · {formatWeightKg(u.totalWeightGrams)}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Admin Action Row */}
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
                          {isAdjusting ? 'Batal Ubah Saldo' : '+/- Ubah Saldo'}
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
                            {u.role === 'admin' ? 'Ubah ke User' : 'Jadikan Admin'}
                          </button>
                        )}

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => {
                            if (isConfirmReset) {
                              runAdminAction(
                                { action: 'reset_wallet', userId: u.id },
                                isSelf
                              );
                            } else {
                              setConfirmAction({ userId: u.id, type: 'reset' });
                              setAdjustTargetId(null);
                            }
                          }}
                          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold ${
                            isConfirmReset
                              ? 'bg-amber-500 text-white hover:bg-amber-600'
                              : 'border border-slate-200 bg-white text-slate-600 hover:bg-amber-50 hover:text-amber-700'
                          }`}
                        >
                          <RotateCcw className="h-3 w-3" />
                          {isConfirmReset ? 'Yakin Reset Rp 0?' : 'Reset Saldo'}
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
                                ? 'bg-rose-600 text-white hover:bg-rose-700'
                                : 'border border-slate-200 bg-white text-rose-600 hover:bg-rose-50'
                            }`}
                          >
                            <Trash2 className="h-3 w-3" />
                            {isConfirmDelete ? 'Yakin Hapus Akun?' : 'Hapus'}
                          </button>
                        )}

                        {(isConfirmReset || isConfirmDelete) && (
                          <button
                            type="button"
                            onClick={() => setConfirmAction(null)}
                            className="text-[11px] font-bold text-slate-500 hover:text-slate-800"
                          >
                            Batal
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
                            placeholder="Nominal (mis. 5000 / -2000)"
                            className="rounded-lg border border-emerald-200 bg-white px-3 py-2 text-xs font-bold text-slate-800 focus:border-emerald-500 focus:outline-none sm:col-span-4"
                          />
                          <input
                            type="text"
                            maxLength={120}
                            value={adjustNote}
                            onChange={(e) => setAdjustNote(e.target.value)}
                            placeholder="Alasan / catatan (opsional)"
                            className="rounded-lg border border-emerald-200 bg-white px-3 py-2 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none sm:col-span-5"
                          />
                          <button
                            type="submit"
                            disabled={isBusy}
                            className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-extrabold text-white hover:bg-emerald-700 disabled:opacity-60 sm:col-span-3"
                          >
                            {isBusy ? 'Menyimpan...' : 'Simpan Saldo'}
                          </button>
                        </form>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          ) : (
            <div className="space-y-2.5">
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
                          {isIncoming ? `+${formatRupiah(tx.amount)}` : formatRupiah(tx.amount)}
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
