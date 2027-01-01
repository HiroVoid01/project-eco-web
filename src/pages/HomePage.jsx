import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Gift,
  HelpCircle,
  MapPin,
  Wallet,
} from 'lucide-react';
import EcoWalletCard from '../components/EcoWalletCard';
import VideoSection from '../components/VideoSection';

const QUICK_PAGES = [
  {
    to: '/materi',
    title: 'Materi Pemilahan',
    badge: '4 Kategori',
    description: 'Panduan lengkap Botol Plastik, Organik, Non-Organik, B3, dan cara mengelolanya.',
    icon: BookOpen,
    accent: 'bg-emerald-100 text-emerald-700',
  },
  {
    to: '/denah',
    title: 'Denah Titik Sampah',
    badge: 'Peta Sekolah',
    description: 'Lihat lokasi Pos Panitia QR, tong pilah, kotak limbah B3, dan kantin tukar voucher.',
    icon: MapPin,
    accent: 'bg-sky-100 text-sky-700',
  },
  {
    to: '/wallet',
    title: 'Eco-Wallet & Hadiah',
    badge: 'Live Poin',
    description: 'Cek katalog penukaran barang/voucher, alur setor botol sekolah, dan riwayat poin.',
    icon: Wallet,
    accent: 'bg-amber-100 text-amber-700',
  },
  {
    to: '/kuis',
    title: 'Kuis Edukasi',
    badge: '+1.500 Poin',
    description: 'Uji pengetahuan daur ulang dalam 3 pertanyaan singkat berhadiah bonus poin.',
    icon: HelpCircle,
    accent: 'bg-teal-100 text-teal-700',
  },
];

export default function HomePage({
  user,
  wallet,
  authLoading,
  dbConfigured,
  rewardsCount,
  onOpenAuth,
  onOpenAdmin,
  onOpenStudentQr,
  onOpenRedeem,
  onOpenHistory,
}) {
  return (
    <div className="space-y-12">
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
            onOpenAuth={onOpenAuth}
            onOpenAdmin={onOpenAdmin}
            onOpenStudentQr={onOpenStudentQr}
            onOpenRedeem={onOpenRedeem}
            onOpenHistory={onOpenHistory}
          />
        </div>
      </div>

      {/* Multi-page Quick Navigation Cards */}
      <section aria-labelledby="explore-heading" className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold tracking-wider text-emerald-700 uppercase">
              Jelajahi Halaman EcoBottle
            </p>
            <h2
              id="explore-heading"
              className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl"
            >
              Belajar, Temukan Lokasi, &amp; Tukar Poinmu
            </h2>
          </div>
          {rewardsCount > 0 && (
            <Link
              to="/wallet"
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3.5 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-200"
            >
              <Gift className="h-3.5 w-3.5" />
              {rewardsCount} Pilihan Hadiah Aktif
            </Link>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {QUICK_PAGES.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className="glass-card group flex flex-col justify-between rounded-2xl border border-emerald-900/10 p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`flex h-11 w-11 items-center justify-center rounded-xl ${item.accent}`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-600">
                      {item.badge}
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-extrabold text-slate-900 group-hover:text-emerald-700">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {item.description}
                  </p>
                </div>

                <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                  Buka Halaman
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
