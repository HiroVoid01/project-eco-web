import { useState } from 'react';
import {
  Leaf,
  LogIn,
  LogOut,
  Menu,
  PlusCircle,
  Recycle,
  ShieldCheck,
  UserPlus,
  Wallet,
  X,
} from 'lucide-react';
import { formatRupiah } from '../utils/formatters';

const NAV_LINKS = [
  { href: '#video-edukasi', label: 'Video Edukasi' },
  { href: '#eco-wallet', label: 'Eco-Wallet' },
  { href: '#panduan-daur-ulang', label: 'Panduan Pilah' },
  { href: '#kuis-edukasi', label: 'Kuis Edukasi' },
];

export default function Navbar({
  user,
  balance,
  authLoading,
  onOpenAuth,
  onOpenAdmin,
  onLogout,
  onOpenDeposit,
  onOpenHistory,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-emerald-900/10 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <a
          href="#top"
          id="nav-logo"
          className="group flex items-center gap-2.5 focus:outline-none"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500 text-white shadow-sm shadow-emerald-500/25 transition-transform duration-200 group-hover:scale-105">
            <Recycle className="h-5 w-5" />
          </span>
          <div className="flex flex-col text-left">
            <span className="flex items-center gap-1 text-lg font-extrabold tracking-tight text-slate-900">
              EcoBottle
              <Leaf className="h-4 w-4 text-emerald-500" />
            </span>
            <span className="text-[11px] font-medium text-slate-500">
              Daur Ulang Cerdas &amp; Dompet Hijau
            </span>
          </div>
        </a>

        <nav aria-label="Navigasi Utama" className="hidden items-center gap-6 lg:flex">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-semibold text-slate-600 transition-colors hover:text-emerald-600"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          {authLoading ? (
            <div className="h-9 w-36 animate-pulse rounded-xl bg-slate-100" />
          ) : user ? (
            <>
              <button
                type="button"
                id="nav-wallet-btn"
                onClick={onOpenHistory}
                className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/80 px-3 py-2 text-sm font-semibold text-emerald-800 transition-colors hover:bg-emerald-100"
                title={`Akun: ${user.name} (${user.email})`}
              >
                <Wallet className="h-4 w-4 text-emerald-600" />
                <span className="tabular-nums">{formatRupiah(balance)}</span>
              </button>

              <button
                type="button"
                id="nav-deposit-btn"
                onClick={onOpenDeposit}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-sm font-semibold text-white shadow-sm shadow-emerald-500/20 transition-all hover:bg-emerald-600 active:scale-[0.98]"
              >
                <PlusCircle className="h-4 w-4" />
                Setor Botol
              </button>

              {user.role === 'admin' && (
                <button
                  type="button"
                  id="nav-admin-btn"
                  onClick={onOpenAdmin}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm font-bold text-amber-800 transition-colors hover:bg-amber-100"
                  title="Buka Panel Administrator"
                >
                  <ShieldCheck className="h-4 w-4 text-amber-600" />
                  <span className="hidden lg:inline">Admin</span>
                </button>
              )}

              <button
                type="button"
                id="nav-logout-btn"
                onClick={onLogout}
                title="Keluar dari akun"
                aria-label="Keluar dari akun"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-600 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden lg:inline">Keluar</span>
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                id="nav-login-btn"
                onClick={() => onOpenAuth('login')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50/80 px-3.5 py-2 text-sm font-semibold text-emerald-800 transition-colors hover:bg-emerald-100"
              >
                <LogIn className="h-4 w-4 text-emerald-600" />
                Masuk
              </button>

              <button
                type="button"
                id="nav-register-btn"
                onClick={() => onOpenAuth('register')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-emerald-500/20 transition-all hover:bg-emerald-600 active:scale-[0.98]"
              >
                <UserPlus className="h-4 w-4" />
                Daftar
              </button>
            </>
          )}
        </div>

        <button
          type="button"
          id="nav-mobile-toggle"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-expanded={mobileMenuOpen}
          aria-label="Buka menu navigasi"
          className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white p-2 text-slate-700 md:hidden"
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileMenuOpen && (
        <div className="border-t border-slate-100 bg-white px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-2">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-700"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="mt-3 space-y-2.5 border-t border-slate-100 pt-3">
            {user ? (
              <>
                <div className="flex items-center justify-between px-1 text-xs">
                  <span className="font-bold text-slate-800">{user.name}</span>
                  <span className="truncate text-slate-500">{user.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenHistory();
                    }}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-sm font-semibold text-emerald-800"
                  >
                    <Wallet className="h-4 w-4 text-emerald-600" />
                    <span className="tabular-nums">{formatRupiah(balance)}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenDeposit();
                    }}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-500 px-3 py-2.5 text-sm font-semibold text-white"
                  >
                    <PlusCircle className="h-4 w-4" />
                    Setor Botol
                  </button>
                </div>
                {user.role === 'admin' && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenAdmin();
                    }}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-800 hover:bg-amber-100"
                  >
                    <ShieldCheck className="h-4 w-4 text-amber-600" />
                    Buka Panel Admin
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onLogout();
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                >
                  <LogOut className="h-4 w-4" />
                  Keluar dari Akun
                </button>
              </>
            ) : (
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenAuth('login');
                  }}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-sm font-semibold text-emerald-800"
                >
                  <LogIn className="h-4 w-4 text-emerald-600" />
                  Masuk
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenAuth('register');
                  }}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-3 py-2.5 text-sm font-semibold text-white"
                >
                  <UserPlus className="h-4 w-4" />
                  Daftar
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
