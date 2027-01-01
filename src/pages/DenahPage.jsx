import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  BookOpen,
  Clock,
  Compass,
  Gift,
  Info,
  MapPin,
  Milk,
  Package,
  QrCode,
  Sprout,
} from 'lucide-react';
import { MAP_POINTS } from '../data/wasteMaterials';

const POINT_STYLES = {
  emerald: {
    pin: 'bg-emerald-600 text-white ring-emerald-300',
    badge: 'bg-emerald-100 text-emerald-800',
    border: 'border-emerald-300 bg-emerald-50/70',
    icon: QrCode,
  },
  lime: {
    pin: 'bg-lime-600 text-white ring-lime-300',
    badge: 'bg-lime-100 text-lime-800',
    border: 'border-lime-300 bg-lime-50/70',
    icon: Sprout,
  },
  sky: {
    pin: 'bg-sky-600 text-white ring-sky-300',
    badge: 'bg-sky-100 text-sky-800',
    border: 'border-sky-300 bg-sky-50/70',
    icon: Package,
  },
  rose: {
    pin: 'bg-rose-600 text-white ring-rose-300',
    badge: 'bg-rose-100 text-rose-800',
    border: 'border-rose-300 bg-rose-50/70',
    icon: AlertTriangle,
  },
  amber: {
    pin: 'bg-amber-500 text-white ring-amber-300',
    badge: 'bg-amber-100 text-amber-800',
    border: 'border-amber-300 bg-amber-50/70',
    icon: Gift,
  },
};

export default function DenahPage() {
  const [selectedId, setSelectedId] = useState(MAP_POINTS[0].id);
  const [customImageError, setCustomImageError] = useState(false);

  const selectedPoint = MAP_POINTS.find((pt) => pt.id === selectedId) || MAP_POINTS[0];
  const selectedStyle = POINT_STYLES[selectedPoint.color] || POINT_STYLES.emerald;
  const SelectedIcon = selectedStyle.icon || Milk;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-emerald-700 uppercase">
            <MapPin className="h-3.5 w-3.5" />
            Peta Lokasi Sekolah
          </p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Denah Titik Pengumpulan Sampah
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            Klik titik <strong>A–E</strong> pada denah di bawah untuk melihat lokasi Pos Panitia
            EcoBottle, tong sampah pilah (Organik &amp; Non-Organik), Kotak Limbah B3, serta lokasi
            penukaran voucher QR di kantin.
          </p>
        </div>

        <Link
          to="/materi"
          className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-white px-4 py-2.5 text-xs font-bold text-emerald-700 shadow-sm hover:bg-emerald-50"
        >
          <BookOpen className="h-4 w-4" />
          Baca Materi Pilah
        </Link>
      </div>

      {/* Main Interactive Map + Detail Panel */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Floorplan Canvas */}
        <div className="glass-card rounded-2xl border border-emerald-200/80 p-4 shadow-sm sm:p-5 lg:col-span-8">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
              <Compass className="h-4 w-4 text-emerald-600" />
              <span>Area Sekolah (Ilustrasi Denah Interaktif)</span>
            </div>
            <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-800 ring-1 ring-amber-200">
              Space Siap Denah Asli Sekolah
            </span>
          </div>

          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border-2 border-dashed border-emerald-200 bg-[#F4F9F6]">
            {/* Custom uploaded floorplan image slot (optional via GitHub public/images/denah-sekolah.png) */}
            {!customImageError && (
              <img
                src="/images/denah-sekolah.png"
                alt="Denah titik pengumpulan sampah sekolah"
                onError={() => setCustomImageError(true)}
                className="absolute inset-0 h-full w-full object-contain bg-white"
              />
            )}

            {/* Crisp Interactive SVG Fallback Schematic */}
            {customImageError && (
              <svg
                viewBox="0 0 800 500"
                className="h-full w-full select-none"
                role="img"
                aria-label="Skema ilustrasi denah area sekolah dengan titik pengumpulan sampah"
              >
                {/* Grid lines */}
                <defs>
                  <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                    <path
                      d="M 40 0 L 0 0 0 40"
                      fill="none"
                      stroke="#d1fae5"
                      strokeWidth="1"
                    />
                  </pattern>
                </defs>
                <rect width="800" height="500" fill="url(#grid)" />

                {/* Outer school fence */}
                <rect
                  x="28"
                  y="28"
                  width="744"
                  height="444"
                  rx="18"
                  fill="rgba(255,255,255,0.65)"
                  stroke="#6ee7b7"
                  strokeWidth="3"
                  strokeDasharray="10 6"
                />

                {/* Gedung Kelas Utara */}
                <rect x="70" y="55" width="450" height="82" rx="12" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="2" />
                <text x="295" y="102" textAnchor="middle" fill="#334155" fontSize="16" fontWeight="700">
                  GEDUNG RUANG KELAS
                </text>

                {/* Taman Kompos Timur */}
                <rect x="560" y="55" width="180" height="190" rx="14" fill="#ecfccb" stroke="#84cc16" strokeWidth="2" />
                <text x="650" y="105" textAnchor="middle" fill="#3f6212" fontSize="14" fontWeight="700">
                  TAMAN SEKOLAH
                </text>
                <text x="650" y="126" textAnchor="middle" fill="#4d7c0f" fontSize="12" fontWeight="600">
                  &amp; Area Kompos
                </text>

                {/* Perpustakaan Barat */}
                <rect x="70" y="165" width="155" height="120" rx="12" fill="#e0f2fe" stroke="#38bdf8" strokeWidth="2" />
                <text x="147" y="232" textAnchor="middle" fill="#0c4a6e" fontSize="14" fontWeight="700">
                  PERPUSTAKAAN
                </text>

                {/* Lapangan Upacara Tengah */}
                <rect x="260" y="170" width="260" height="145" rx="14" fill="#f0fdf4" stroke="#34d399" strokeWidth="2" />
                <text x="390" y="228" textAnchor="middle" fill="#065f46" fontSize="15" fontWeight="700">
                  LAPANGAN UPACARA
                </text>
                <text x="390" y="248" textAnchor="middle" fill="#059669" fontSize="12" fontWeight="600">
                  &amp; Koridor Utama
                </text>

                {/* Kantin & Koperasi */}
                <rect x="70" y="330" width="220" height="100" rx="12" fill="#fef3c7" stroke="#f59e0b" strokeWidth="2" />
                <text x="180" y="388" textAnchor="middle" fill="#78350f" fontSize="14" fontWeight="700">
                  KANTIN &amp; KOPERASI
                </text>

                {/* Gerbang Utama */}
                <rect x="345" y="425" width="110" height="47" rx="8" fill="#cbd5e1" stroke="#64748b" strokeWidth="2" />
                <text x="400" y="454" textAnchor="middle" fill="#1e293b" fontSize="12" fontWeight="800">
                  GERBANG
                </text>

                {/* Gudang Sarpras / B3 */}
                <rect x="560" y="325" width="180" height="105" rx="12" fill="#ffe4e6" stroke="#f43f5e" strokeWidth="2" />
                <text x="650" y="370" textAnchor="middle" fill="#881337" fontSize="13" fontWeight="700">
                  GUDANG SARPRAS
                </text>
                <text x="650" y="390" textAnchor="middle" fill="#be123c" fontSize="11" fontWeight="600">
                  (Area Terpisah / Aman)
                </text>

                {/* Compass */}
                <g transform="translate(730, 88)">
                  <circle cx="0" cy="0" r="18" fill="white" stroke="#059669" strokeWidth="1.5" />
                  <text x="0" y="-4" textAnchor="middle" fill="#059669" fontSize="10" fontWeight="800">
                    U
                  </text>
                  <polygon points="0,-16 -4,-7 4,-7" fill="#059669" />
                </g>

                {/* Walkways */}
                <path
                  d="M 400 425 L 400 315 M 225 225 L 260 225 M 520 225 L 560 225"
                  stroke="#94a3b8"
                  strokeWidth="4"
                  strokeDasharray="6 6"
                  fill="none"
                />
              </svg>
            )}

            {/* Clickable Pins Overlay */}
            {MAP_POINTS.map((pt) => {
              const st = POINT_STYLES[pt.color] || POINT_STYLES.emerald;
              const isActive = pt.id === selectedPoint.id;
              return (
                <button
                  key={pt.id}
                  type="button"
                  id={`denah-pin-${pt.id}`}
                  onClick={() => setSelectedId(pt.id)}
                  style={{ left: `${pt.x}%`, top: `${pt.y}%` }}
                  aria-label={`Titik ${pt.code}: ${pt.name}`}
                  className={`absolute flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-xs font-black shadow-lg transition-transform sm:h-10 sm:w-10 sm:text-sm ${
                    st.pin
                  } ${isActive ? 'z-20 scale-125 ring-4' : 'z-10 opacity-95 hover:scale-110'}`}
                >
                  {pt.code}
                </button>
              );
            })}
          </div>

          {/* Legend Strip */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {MAP_POINTS.map((pt) => {
              const st = POINT_STYLES[pt.color] || POINT_STYLES.emerald;
              const active = pt.id === selectedPoint.id;
              return (
                <button
                  key={pt.id}
                  type="button"
                  onClick={() => setSelectedId(pt.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-bold transition-all ${
                    active
                      ? `${st.border} text-slate-900 shadow-sm`
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-black ${st.pin}`}
                  >
                    {pt.code}
                  </span>
                  {pt.category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Point Details Sidebar */}
        <div className="space-y-4 lg:col-span-4">
          <div className={`rounded-2xl border p-5 shadow-sm ${selectedStyle.border}`}>
            <div className="flex items-start gap-3">
              <span
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl shadow-sm ${selectedStyle.pin}`}
              >
                <SelectedIcon className="h-5 w-5" />
              </span>
              <div>
                <span className={`inline-block rounded-md px-2 py-0.5 text-[10px] font-bold ${selectedStyle.badge}`}>
                  Titik {selectedPoint.code} · {selectedPoint.category}
                </span>
                <h2 className="mt-1 text-lg font-extrabold text-slate-900">
                  {selectedPoint.name}
                </h2>
                <p className="text-xs font-semibold text-slate-600">{selectedPoint.zone}</p>
              </div>
            </div>

            <div className="mt-4 space-y-3 border-t border-slate-900/10 pt-4 text-xs">
              <div>
                <p className="flex items-center gap-1.5 font-extrabold text-slate-800">
                  <Clock className="h-3.5 w-3.5 text-emerald-600" />
                  Jam Layanan
                </p>
                <p className="mt-0.5 text-slate-700">{selectedPoint.hours}</p>
              </div>
              <div>
                <p className="font-extrabold text-slate-800">Diterima di Titik Ini</p>
                <p className="mt-0.5 text-slate-700">{selectedPoint.accepts}</p>
              </div>
              <div className="rounded-xl bg-white/80 p-3 text-slate-700">
                <p className="font-extrabold text-slate-900">Catatan:</p>
                <p className="mt-0.5 leading-relaxed">{selectedPoint.note}</p>
              </div>
            </div>
          </div>

          {/* List All Points */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-extrabold text-slate-800">Daftar Semua Titik (5)</p>
            <div className="mt-2.5 space-y-1.5">
              {MAP_POINTS.map((pt) => {
                const st = POINT_STYLES[pt.color] || POINT_STYLES.emerald;
                const active = pt.id === selectedPoint.id;
                return (
                  <button
                    key={pt.id}
                    type="button"
                    onClick={() => setSelectedId(pt.id)}
                    className={`flex w-full items-center gap-2.5 rounded-xl border px-3 py-2 text-left text-xs transition-colors ${
                      active
                        ? 'border-emerald-400 bg-emerald-50 font-bold text-emerald-950'
                        : 'border-slate-100 bg-slate-50/70 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-black ${st.pin}`}
                    >
                      {pt.code}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-bold">{pt.name}</p>
                      <p className="truncate text-[10px] text-slate-500">{pt.zone}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Note for School Committee to upload real floorplan image via GitHub */}
      <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-[#F0F7F4] p-4 text-xs text-emerald-950 sm:p-5">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
        <div>
          <p className="font-extrabold">Ingin mengganti ilustrasi dengan foto/denah asli sekolah?</p>
          <p className="mt-1 leading-relaxed text-emerald-900/90">
            Sama seperti video edukasi, tidak ada tombol edit publik agar aman. Panitia cukup
            mengunggah file gambar denah asli sekolah ke repository GitHub di path{' '}
            <code className="rounded bg-white px-1.5 py-0.5 font-mono font-bold">
              public/images/denah-sekolah.png
            </code>
            , dan halaman ini akan otomatis menampilkannya sebagai latar peta (posisi titik A–E
            bisa disesuaikan di{' '}
            <code className="rounded bg-white px-1.5 py-0.5 font-mono font-bold">
              src/data/wasteMaterials.js
            </code>
            ).
          </p>
        </div>
      </div>
    </div>
  );
}
