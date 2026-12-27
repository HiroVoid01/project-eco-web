import { useState } from 'react';
import { Leaf, Menu, PlusCircle, Recycle, Wallet, X } from 'lucide-react';
import { formatRupiah } from '../utils/formatters';

const NAV_LINKS = [
  { href: '#video-edukasi', label: 'Video Edukasi' },
  { href: '#eco-wallet', label: 'Eco-Wallet' },
  { href: '#panduan-daur-ulang', label: 'Panduan Pilah' },
  { href: '#kuis-edukasi', label: 'Kuis Edukasi' },
];

export default function Navbar({ balance, onOpenDeposit, onOpenHistory }) {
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

        <nav aria-label="Navigasi Utama" className="hidden items-center gap-7 md:flex">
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

        <div className="hidden items-center gap-3 md:flex">
          <button
            type="button"
            id="nav-wallet-btn"
            onClick={onOpenHistory}
            className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/80 px-3.5 py-2 text-sm font-semibold text-emerald-800 transition-colors hover:bg-emerald-100"
            title="Lihat Riwayat Eco-Wallet"
          >
            <Wallet className="h-4 w-4 text-emerald-600" />
            <span className="tabular-nums">{formatRupiah(balance)}</span>
          </button>

          <button
            type="button"
            id="nav-deposit-btn"
            onClick={onOpenDeposit}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-emerald-500/20 transition-all hover:bg-emerald-600 active:scale-[0.98]"
          >
            <PlusCircle className="h-4 w-4" />
            Setor Botol
          </button>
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
          <div className="mt-3 flex items-center gap-2.5 border-t border-slate-100 pt-3">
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
        </div>
      )}
    </header>
  );
}
