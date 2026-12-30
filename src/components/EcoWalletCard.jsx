import {
  AlertCircle,
  ArrowDownLeft,
  ArrowUpRight,
  Database,
  Gift,
  History,
  Leaf,
  LogIn,
  Milk,
  QrCode,
  Scale,
  ShieldCheck,
  Sprout,
  UserPlus,
  Wallet,
} from 'lucide-react';
import { formatDateTimeID, formatPoints, formatWeightKg } from '../utils/formatters';

export default function EcoWalletCard({
  user,
  wallet,
  authLoading,
  dbConfigured = true,
  onOpenAuth,
  onOpenAdmin,
  onOpenStudentQr,
  onOpenRedeem,
  onOpenHistory,
}) {
  const co2SavedKg = ((wallet.totalWeightGrams / 1000) * 2.5).toFixed(2).replace('.', ',');
  const milestoneTarget = 100;
  const milestonePercent = Math.min(100, Math.round((wallet.totalBottles / milestoneTarget) * 100));
  const recentTransactions = wallet.transactions.slice(0, 3);
  const isAdmin = user?.role === 'admin';

  return (
    <aside id="eco-wallet" className="flex flex-col gap-5 lg:pt-2">
      <div className="glass-card relative overflow-hidden rounded-2xl border border-emerald-200/80 p-5 shadow-[0_14px_40px_rgba(16,185,129,0.1)] sm:p-6">
        <div className="pointer-events-none absolute -top-16 -right-16 h-44 w-44 rounded-full bg-emerald-400/15 blur-2xl" />

        {/* Header */}
        <div className="relative flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500 text-white shadow-sm shadow-emerald-500/25">
              <Wallet className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-900 sm:text-lg">
                Eco-Wallet
              </h2>
              <p className="text-xs font-medium text-slate-500">
                {user
                  ? `Halo, ${user.name}`
                  : 'Serahkan botol ke Panitia Sekolah'}
              </p>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${
              isAdmin
                ? 'bg-amber-100 text-amber-800'
                : user
                  ? 'bg-emerald-100/90 text-emerald-800'
                  : 'bg-slate-100 text-slate-600'
            }`}
          >
            {isAdmin ? (
              <>
                <ShieldCheck className="h-3.5 w-3.5 text-amber-600" />
                Admin
              </>
            ) : user ? (
              <>
                <Leaf className="h-3.5 w-3.5 text-emerald-600" />
                Siswa
              </>
            ) : (
              <>
                <Database className="h-3.5 w-3.5 text-slate-500" />
                Mode Tamu
              </>
            )}
          </span>
        </div>

        {!dbConfigured && (
          <div className="relative mt-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <span>
              Database belum terhubung. Tambahkan <strong>Neon Postgres</strong> di Vercel agar
              login dan penyimpanan akun aktif.
            </span>
          </div>
        )}

        {/* Balance Display */}
        <div className="relative mt-5 rounded-2xl bg-gradient-to-br from-emerald-600 via-emerald-500 to-teal-600 p-5 text-white shadow-md shadow-emerald-600/15">
          <div className="flex items-center justify-between text-xs font-semibold text-emerald-50/90">
            <span>Total Poin Eco-Wallet</span>
            <span>{user ? 'Tersinkron Database' : 'Perlu Login'}</span>
          </div>
          <p
            id="wallet-balance-value"
            className="mt-1.5 text-3xl font-extrabold tracking-tight tabular-nums sm:text-4xl"
          >
            {authLoading ? 'Memuat...' : formatPoints(wallet.balance)}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-emerald-50">
            <span className="inline-flex items-center gap-1 font-medium">
              <Sprout className="h-3.5 w-3.5" />
              {wallet.treesDonated} Bibit Bakau Terdonasi
            </span>
            <span className="inline-flex items-center gap-1 font-medium">
              <Leaf className="h-3.5 w-3.5" />
              ~{co2SavedKg} kg CO₂ dicegah
            </span>
          </div>
        </div>

        {/* Key Impact Metrics */}
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-emerald-100 bg-[#F0F7F4] p-3.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800">
              <Milk className="h-4 w-4 text-emerald-600" />
              <span>Botol Disetor</span>
            </div>
            <p
              id="wallet-total-bottles"
              className="mt-1.5 text-xl font-extrabold text-slate-900 tabular-nums"
            >
              {wallet.totalBottles} <span className="text-sm font-semibold text-slate-500">pcs</span>
            </p>
          </div>

          <div className="rounded-2xl border border-emerald-100 bg-[#F0F7F4] p-3.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800">
              <Scale className="h-4 w-4 text-emerald-600" />
              <span>Plastik Terselamatkan</span>
            </div>
            <p
              id="wallet-total-weight"
              className="mt-1.5 text-xl font-extrabold text-slate-900 tabular-nums"
            >
              {formatWeightKg(wallet.totalWeightGrams)}
            </p>
          </div>
        </div>

        {/* Auth CTA or Milestone + Actions */}
        {!user ? (
          <div className="mt-5 space-y-3 rounded-2xl border border-emerald-200/80 bg-[#F0F7F4]/80 p-4">
            <p className="text-xs leading-relaxed text-slate-700">
              Daftar atau masuk untuk mendapatkan <strong className="text-emerald-800">QR Code Siswa</strong>.
              Tunjukkan QR saat menyerahkan botol ke Admin / Panitia sekolah untuk menerima poin otomatis.
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                id="wallet-cta-login"
                onClick={() => onOpenAuth('login')}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-white px-3 py-2.5 text-xs font-bold text-emerald-800 transition-colors hover:bg-emerald-50"
              >
                <LogIn className="h-4 w-4 text-emerald-600" />
                Masuk
              </button>
              <button
                type="button"
                id="wallet-cta-register"
                onClick={() => onOpenAuth('register')}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-3 py-2.5 text-xs font-bold text-white shadow-sm shadow-emerald-500/20 transition-all hover:bg-emerald-600"
              >
                <UserPlus className="h-4 w-4" />
                Daftar Akun
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Milestone Progress */}
            <div className="mt-4 rounded-xl bg-slate-50/90 p-3">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-slate-600">Target Lencana Pahlawan Hijau</span>
                <span className="text-emerald-700 tabular-nums">
                  {wallet.totalBottles}/{milestoneTarget} botol
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                  style={{ width: `${milestonePercent}%` }}
                />
              </div>
            </div>

            {/* 3 Quick Action Buttons */}
            <div className="mt-5 grid grid-cols-3 gap-2.5">
              <button
                type="button"
                id="wallet-action-qr"
                onClick={onOpenStudentQr}
                className="flex flex-col items-center justify-center gap-1.5 rounded-2xl bg-emerald-500 px-3 py-3 text-xs font-bold text-white shadow-sm shadow-emerald-500/20 transition-all hover:bg-emerald-600 active:scale-[0.98]"
              >
                <QrCode className="h-5 w-5" />
                <span>QR Saya</span>
              </button>

              <button
                type="button"
                id="wallet-action-redeem"
                onClick={onOpenRedeem}
                className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-emerald-200 bg-emerald-50/90 px-3 py-3 text-xs font-bold text-emerald-800 transition-all hover:bg-emerald-100 active:scale-[0.98]"
              >
                <Gift className="h-5 w-5 text-emerald-600" />
                <span>Tukar Poin</span>
              </button>

              <button
                type="button"
                id="wallet-action-history"
                onClick={onOpenHistory}
                className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-3 py-3 text-xs font-bold text-slate-700 transition-all hover:bg-slate-50 active:scale-[0.98]"
              >
                <History className="h-5 w-5 text-slate-600" />
                <span>Riwayat</span>
              </button>
            </div>

            {isAdmin && (
              <button
                type="button"
                id="wallet-action-admin"
                onClick={onOpenAdmin}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl border border-amber-200 bg-amber-50/90 px-4 py-2.5 text-xs font-extrabold text-amber-800 transition-colors hover:bg-amber-100"
              >
                <ShieldCheck className="h-4 w-4 text-amber-600" />
                Scan QR Siswa &amp; Panel Admin
              </button>
            )}

            {/* Compact Recent Activity Preview */}
            <div className="mt-5 border-t border-slate-100 pt-4">
              <div className="mb-2.5 flex items-center justify-between">
                <h3 className="text-xs font-bold tracking-wide text-slate-500 uppercase">
                  Aktivitas Terbaru
                </h3>
                <button
                  type="button"
                  onClick={onOpenHistory}
                  className="text-xs font-bold text-emerald-600 hover:text-emerald-700"
                >
                  Lihat semua
                </button>
              </div>

              {recentTransactions.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 px-3 py-4 text-center text-xs text-slate-500">
                  Belum ada transaksi. Klik <strong>QR Saya</strong> lalu serahkan botol ke Panitia
                  sekolah untuk mulai mengumpulkan poin!
                </div>
              ) : (
                <div className="space-y-2">
                  {recentTransactions.map((tx) => {
                    const isIncoming = tx.amount >= 0;
                    return (
                      <div
                        key={tx.id}
                        className="flex items-center justify-between gap-3 rounded-xl bg-slate-50/80 px-3 py-2.5"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                              isIncoming
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-amber-100 text-amber-700'
                            }`}
                          >
                            {isIncoming ? (
                              <ArrowDownLeft className="h-4 w-4" />
                            ) : (
                              <ArrowUpRight className="h-4 w-4" />
                            )}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-xs font-bold text-slate-800">{tx.title}</p>
                            <p className="truncate text-[11px] text-slate-500">
                              {formatDateTimeID(tx.date)}
                            </p>
                          </div>
                        </div>
                        <span
                          className={`shrink-0 text-xs font-extrabold tabular-nums ${
                            isIncoming ? 'text-emerald-600' : 'text-slate-700'
                          }`}
                        >
                          {isIncoming ? `+${formatPoints(tx.amount)}` : formatPoints(tx.amount)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </aside>
  );
}
