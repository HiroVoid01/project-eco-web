import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Coffee,
  Gift,
  MapPin,
  Milk,
  Package,
  QrCode,
  ScanLine,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Sprout,
} from 'lucide-react';
import EcoWalletCard from '../components/EcoWalletCard';
import { formatPoints } from '../utils/formatters';

const CATEGORY_ICONS = {
  Voucher: ShoppingBag,
  'Donasi Alam': Sprout,
  'E-Wallet': Smartphone,
  'Gaya Hidup': Coffee,
  Barang: Package,
  'Alat Tulis': BookOpen,
};

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Bawa Botol Bersih',
    desc: 'Kumpulkan botol plastik PET #1 kosong, remas pipih, dan bawa ke sekolah.',
    icon: Milk,
  },
  {
    step: '02',
    title: 'Tunjukkan QR Saya',
    desc: 'Masuk akun siswa, lalu buka tombol "QR Saya" di Pos EcoBottle.',
    icon: QrCode,
  },
  {
    step: '03',
    title: 'Panitia Scan & Kirim',
    desc: 'Admin menghitung jumlah botol dan poin langsung masuk otomatis ke akunmu.',
    icon: ScanLine,
  },
  {
    step: '04',
    title: 'Tukar Hadiah / Voucher',
    desc: 'Pilih barang atau voucher, dapatkan QR Code, dan tukarkan di Kantin/Koperasi.',
    icon: Gift,
  },
];

export default function WalletPage({
  user,
  wallet,
  authLoading,
  dbConfigured,
  rewards = [],
  products = [],
  onOpenAuth,
  onOpenAdmin,
  onOpenStudentQr,
  onOpenRedeem,
  onOpenHistory,
}) {
  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-wider text-emerald-700 uppercase">
            Eco-Wallet Sekolah
          </p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Dompet Poin &amp; Katalog Penukaran
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            Pantau poin hasil setor botol plastik, pelajari alur penukaran bersama Panitia Sekolah,
            dan pilih barang atau voucher aktif yang tersedia.
          </p>
        </div>
        <Link
          to="/denah"
          className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-white px-4 py-2.5 text-xs font-bold text-emerald-700 shadow-sm hover:bg-emerald-50"
        >
          <MapPin className="h-4 w-4" />
          Lihat Lokasi Pos Panitia
        </Link>
      </div>

      {/* Main Wallet + 4-Step Flow */}
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <EcoWalletCard
            user={user}
            wallet={wallet}
            authLoading={authLoading}
            dbConfigured={dbConfigured}
            onOpenAuth={onOpenAuth}
            onOpenAdmin={onOpenAdmin}
            onOpenStudentQr={onOpenStudentQr}
            onOpenRedeem={onOpenRedeem}
            onOpenHistory={onOpenHistory}
          />
        </div>

        <div className="space-y-4 lg:col-span-7">
          <div className="glass-card rounded-2xl border border-emerald-100 p-5 sm:p-6">
            <h2 className="text-lg font-extrabold text-slate-900">
              Cara Kerja Setor Botol &amp; Poin Sekolah
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Semua poin dicatat langsung oleh Panitia Sekolah ke database PostgreSQL.
            </p>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {WORKFLOW_STEPS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.step}
                    className="rounded-2xl border border-emerald-100 bg-[#F0F7F4]/80 p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-emerald-600 shadow-sm">
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="text-lg font-black text-emerald-200">{item.step}</span>
                    </div>
                    <h3 className="mt-3 text-sm font-extrabold text-slate-900">{item.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">{item.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Live Bottle Rates */}
          {products.length > 0 && (
            <div className="glass-card rounded-2xl border border-emerald-100 p-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-extrabold text-slate-900">
                  Tarif Poin per Botol Saat Ini
                </h2>
                <Link
                  to="/materi"
                  className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:underline"
                >
                  Panduan Pilah
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {products.map((p) => (
                  <span
                    key={p.id}
                    className="inline-flex items-center gap-2 rounded-xl border border-emerald-200/70 bg-white px-3 py-1.5 text-xs font-bold text-slate-800"
                  >
                    <span>
                      {p.name} ({p.size})
                    </span>
                    <span className="rounded-lg bg-emerald-500 px-2 py-0.5 text-[11px] font-extrabold text-white tabular-nums">
                      {formatPoints(p.pointsPerUnit)}
                    </span>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Live Redeem Catalog */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold tracking-wider text-emerald-700 uppercase">
              Katalog Live Database
            </p>
            <h2 className="mt-0.5 text-2xl font-extrabold text-slate-900">
              Daftar Barang &amp; Voucher Penukaran Poin
            </h2>
          </div>
          <button
            type="button"
            onClick={onOpenRedeem}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-extrabold text-white shadow-sm shadow-emerald-500/20 hover:bg-emerald-600"
          >
            <Sparkles className="h-4 w-4" />
            Tukar Poin Sekarang
          </button>
        </div>

        {rewards.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-emerald-200 bg-white p-8 text-center text-sm text-slate-500">
            Belum ada barang atau voucher aktif saat ini. Silakan hubungi Panitia Sekolah.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {rewards.map((item) => {
              const Icon = CATEGORY_ICONS[item.category] || Gift;
              const affordable = user ? wallet.balance >= item.cost : false;
              return (
                <article
                  key={item.id}
                  className="glass-card flex flex-col justify-between rounded-2xl border border-emerald-900/10 p-5 shadow-sm"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                        {item.category}
                      </span>
                    </div>
                    <h3 className="mt-3 text-sm font-extrabold text-slate-900">{item.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {item.description || item.partner}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    <span className="text-sm font-extrabold text-emerald-700 tabular-nums">
                      {formatPoints(item.cost)}
                    </span>
                    <button
                      type="button"
                      onClick={onOpenRedeem}
                      className={`rounded-lg px-3 py-1.5 text-[11px] font-bold transition-colors ${
                        user && affordable
                          ? 'bg-emerald-500 text-white hover:bg-emerald-600'
                          : 'border border-slate-200 bg-white text-slate-700 hover:bg-emerald-50 hover:text-emerald-700'
                      }`}
                    >
                      {user ? (affordable ? 'Tukar' : 'Cek Poin') : 'Masuk & Tukar'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
