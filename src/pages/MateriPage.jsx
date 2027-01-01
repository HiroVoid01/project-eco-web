import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  HelpCircle,
  Leaf,
  Lightbulb,
  MapPin,
  Milk,
  Package,
  Recycle,
  ShieldAlert,
  Sprout,
  XCircle,
} from 'lucide-react';
import RecyclingFacts from '../components/RecyclingFacts';
import { RESIN_CODES, WASTE_CATEGORIES } from '../data/wasteMaterials';

const CATEGORY_ICONS = {
  'botol-plastik': Milk,
  organik: Sprout,
  'non-organik': Package,
  b3: AlertTriangle,
};

const COLOR_STYLES = {
  emerald: {
    tabActive: 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/20',
    badge: 'bg-emerald-100 text-emerald-800',
    border: 'border-emerald-200',
    iconBg: 'bg-emerald-100 text-emerald-700',
    softBg: 'bg-emerald-50/70',
    stepNum: 'text-emerald-200',
    headerGrad: 'from-emerald-600 to-teal-600',
  },
  lime: {
    tabActive: 'bg-lime-600 text-white shadow-sm shadow-lime-600/20',
    badge: 'bg-lime-100 text-lime-800',
    border: 'border-lime-200',
    iconBg: 'bg-lime-100 text-lime-700',
    softBg: 'bg-lime-50/70',
    stepNum: 'text-lime-200',
    headerGrad: 'from-lime-600 to-emerald-600',
  },
  sky: {
    tabActive: 'bg-sky-600 text-white shadow-sm shadow-sky-600/20',
    badge: 'bg-sky-100 text-sky-800',
    border: 'border-sky-200',
    iconBg: 'bg-sky-100 text-sky-700',
    softBg: 'bg-sky-50/70',
    stepNum: 'text-sky-200',
    headerGrad: 'from-sky-600 to-cyan-600',
  },
  rose: {
    tabActive: 'bg-rose-600 text-white shadow-sm shadow-rose-600/20',
    badge: 'bg-rose-100 text-rose-800',
    border: 'border-rose-200',
    iconBg: 'bg-rose-100 text-rose-700',
    softBg: 'bg-rose-50/70',
    stepNum: 'text-rose-200',
    headerGrad: 'from-rose-600 to-orange-600',
  },
};

export default function MateriPage({ products = [] }) {
  const [selectedId, setSelectedId] = useState('botol-plastik');
  const activeCategories =
    selectedId === 'all'
      ? WASTE_CATEGORIES
      : WASTE_CATEGORIES.filter((c) => c.id === selectedId);

  return (
    <div className="space-y-10">
      {/* Page Hero */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-emerald-700 uppercase">
            <Recycle className="h-3.5 w-3.5" />
            Pusat Materi Lingkungan
          </p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Materi Pemilahan &amp; Pengelolaan Sampah
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
            Pelajari perbedaan <strong>Botol Plastik (PET)</strong>, <strong>Organik</strong>,{' '}
            <strong>Non-Organik</strong>, dan <strong>B3 (Bahan Berbahaya &amp; Beracun)</strong>{' '}
            beserta langkah pengelolaan yang tepat di sekolah maupun di rumah.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/denah"
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-white px-4 py-2.5 text-xs font-bold text-emerald-700 shadow-sm hover:bg-emerald-50"
          >
            <MapPin className="h-4 w-4" />
            Lihat Denah Titik
          </Link>
          <Link
            to="/kuis"
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-700"
          >
            <HelpCircle className="h-4 w-4" />
            Kerjakan Kuis (+Poin)
          </Link>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-emerald-100 bg-white p-2 shadow-sm">
        {WASTE_CATEGORIES.map((cat) => {
          const Icon = CATEGORY_ICONS[cat.id] || Leaf;
          const style = COLOR_STYLES[cat.colorKey] || COLOR_STYLES.emerald;
          const active = selectedId === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              id={`materi-tab-${cat.id}`}
              onClick={() => setSelectedId(cat.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-extrabold transition-all sm:text-sm ${
                active
                  ? style.tabActive
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon className="h-4 w-4" />
              {cat.shortLabel}
            </button>
          );
        })}
        <button
          type="button"
          id="materi-tab-all"
          onClick={() => setSelectedId('all')}
          className={`ml-auto inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold transition-all sm:text-sm ${
            selectedId === 'all'
              ? 'bg-slate-900 text-white shadow-sm'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          Tampilkan Semua (4)
        </button>
      </div>

      {/* Detailed Category Cards */}
      <div className="space-y-8">
        {activeCategories.map((cat) => {
          const Icon = CATEGORY_ICONS[cat.id] || Leaf;
          const style = COLOR_STYLES[cat.colorKey] || COLOR_STYLES.emerald;
          return (
            <article
              key={cat.id}
              id={`materi-${cat.id}`}
              className={`overflow-hidden rounded-2xl border ${style.border} bg-white shadow-sm`}
            >
              {/* Colored Banner Header */}
              <div className={`bg-gradient-to-r ${style.headerGrad} p-5 text-white sm:p-6`}>
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm">
                      <Icon className="h-6 w-6 text-white" />
                    </span>
                    <div>
                      <span className="inline-block rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-bold">
                        {cat.badge}
                      </span>
                      <h2 className="mt-1.5 text-2xl font-extrabold">{cat.label}</h2>
                      <p className="mt-1 max-w-3xl text-sm leading-relaxed text-white/95">
                        {cat.summary}
                      </p>
                    </div>
                  </div>
                  <div className="shrink-0 rounded-xl bg-black/15 px-3.5 py-2.5 text-xs backdrop-blur-sm">
                    <p className="flex items-center gap-1.5 font-semibold text-white/85">
                      <Clock className="h-3.5 w-3.5" />
                      Waktu urai alami
                    </p>
                    <p className="mt-0.5 text-sm font-extrabold">{cat.decompTime}</p>
                    <p className="mt-1 text-[11px] font-semibold text-white/90">
                      Wadah: {cat.binColor}
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-6 p-5 sm:p-6">
                {cat.id === 'b3' && (
                  <div className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-semibold text-rose-800">
                    <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
                    <p>
                      <strong>Peringatan Keselamatan:</strong> Limbah B3 mengandung bahan beracun
                      atau mudah meledak. Jangan pernah membakar, membuang ke saluran air, atau
                      mencampurnya dengan sampah kantin. Minta pendampingan guru atau petugas
                      sarpras saat menyerahkan ke Kotak B3 sekolah.
                    </p>
                  </div>
                )}

                {/* Accepted vs Rejected */}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className={`rounded-2xl border ${style.border} ${style.softBg} p-4`}>
                    <h3 className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      Contoh yang Termasuk
                    </h3>
                    <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-700">
                      {cat.accepted.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-2xl border border-rose-100 bg-rose-50/40 p-4">
                    <h3 className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
                      <XCircle className="h-4 w-4 text-rose-600" />
                      Jangan Dimasukkan / Hindari
                    </h3>
                    <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-700">
                      {cat.rejected.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* 4 Step Management */}
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">
                    Langkah Mengelola {cat.label}
                  </h3>
                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {cat.steps.map((step, index) => (
                      <div
                        key={step.title}
                        className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4"
                      >
                        <span className={`text-2xl font-black tabular-nums ${style.stepNum}`}>
                          0{index + 1}
                        </span>
                        <h4 className="mt-1 text-sm font-extrabold text-slate-900">
                          {step.title}
                        </h4>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                          {step.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Advanced Processing + Fact */}
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                  <div className="rounded-2xl border border-slate-200 bg-white p-4 lg:col-span-2">
                    <h3 className="text-sm font-extrabold text-slate-900">
                      Pengolahan Lanjutan
                    </h3>
                    <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-slate-700">
                      {cat.management.map((m) => (
                        <li key={m} className="flex items-start gap-2">
                          <Recycle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                          <span>{m}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className={`rounded-2xl border ${style.border} ${style.softBg} p-4`}>
                    <p className="flex items-center gap-1.5 text-xs font-extrabold text-slate-900">
                      <Lightbulb className="h-4 w-4 text-amber-500" />
                      Tahukah Kamu?
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-slate-700">{cat.funFact}</p>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Resin Codes Reference Table */}
      <section className="glass-card rounded-2xl border border-emerald-100 p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-bold tracking-wider text-emerald-700 uppercase">
              Referensi Cepat
            </p>
            <h2 className="mt-0.5 text-xl font-extrabold text-slate-900 sm:text-2xl">
              Mengenal Kode Resin Plastik (#1 – #7)
            </h2>
          </div>
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
            Cek Bagian Bawah Kemasan
          </span>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[540px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] font-bold tracking-wide text-slate-500 uppercase">
                <th className="py-2.5 pr-3">Kode</th>
                <th className="py-2.5 pr-3">Jenis</th>
                <th className="py-2.5 pr-3">Contoh Umum</th>
                <th className="py-2.5">Status Daur Ulang</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {RESIN_CODES.map((row) => (
                <tr key={row.code} className={row.code === '1' ? 'bg-emerald-50/70' : ''}>
                  <td className="py-2.5 pr-3">
                    <span
                      className={`inline-flex h-7 w-7 items-center justify-center rounded-lg font-extrabold ${
                        row.code === '1'
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      #{row.code}
                    </span>
                  </td>
                  <td className="py-2.5 pr-3 font-extrabold text-slate-900">{row.name}</td>
                  <td className="py-2.5 pr-3 text-slate-600">{row.example}</td>
                  <td className="py-2.5 font-semibold text-slate-700">{row.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Live Product Points Table & 3-Step Bottle Sorting Guide */}
      <RecyclingFacts products={products} />
    </div>
  );
}
