import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  MapPin,
  Minus,
  Plus,
  QrCode,
  Recycle,
  ScanLine,
  Sparkles,
  X,
} from 'lucide-react';
import { BOTTLE_TYPES, DROPBOX_STATIONS } from '../data/ecoData';
import { formatRupiah, formatWeightKg } from '../utils/formatters';

export default function DepositModal({ isOpen, onClose, onSubmitDeposit }) {
  const [mode, setMode] = useState('manual'); // 'manual' | 'scan'
  const [selectedBottleId, setSelectedBottleId] = useState(BOTTLE_TYPES[1].id);
  const [quantity, setQuantity] = useState(5);
  const [selectedStationCode, setSelectedStationCode] = useState(DROPBOX_STATIONS[0].code);
  const [customDropBoxCode, setCustomDropBoxCode] = useState(DROPBOX_STATIONS[0].code);
  const [isScanning, setIsScanning] = useState(false);
  const [scanVerified, setScanVerified] = useState(false);
  const [preparedChecked, setPreparedChecked] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setErrorMsg('');
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const selectedBottle = useMemo(
    () => BOTTLE_TYPES.find((b) => b.id === selectedBottleId) || BOTTLE_TYPES[0],
    [selectedBottleId]
  );

  const selectedStation = useMemo(
    () => DROPBOX_STATIONS.find((s) => s.code === selectedStationCode) || DROPBOX_STATIONS[0],
    [selectedStationCode]
  );

  if (!isOpen) return null;

  const safeQty = Math.max(1, Math.min(500, Number(quantity) || 1));
  const totalReward = safeQty * selectedBottle.reward;
  const totalWeightGrams = safeQty * selectedBottle.weightGrams;

  const handleSimulateScan = () => {
    setIsScanning(true);
    setScanVerified(false);
    window.setTimeout(() => {
      setIsScanning(false);
      setScanVerified(true);
      setCustomDropBoxCode(selectedStation.code);
      setQuantity((prev) => (prev < 4 ? 8 : prev));
    }, 900);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;
    setErrorMsg('');
    setSubmitting(true);
    try {
      await onSubmitDeposit({
        bottleId: selectedBottle.id,
        quantity: safeQty,
        mode,
        stationCode: mode === 'scan' ? customDropBoxCode || selectedStation.code : selectedStation.code,
      });
      onClose();
    } catch (err) {
      setErrorMsg(err?.message || 'Gagal menyimpan setoran botol ke database.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="deposit-modal-title"
      onClick={onClose}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-emerald-100 bg-white p-5 shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <Recycle className="h-5 w-5" />
            </div>
            <div>
              <h2 id="deposit-modal-title" className="text-lg font-extrabold text-slate-900">
                Setor Botol Plastik
              </h2>
              <p className="text-xs text-slate-500">
                Pilih ukuran dan jumlah botol untuk menambah saldo Eco-Wallet.
              </p>
            </div>
          </div>
          <button
            type="button"
            id="deposit-close-btn"
            onClick={onClose}
            aria-label="Tutup modal setor botol"
            className="rounded-xl p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Mode Tabs: Input Manual vs Scan Kode Drop-Box */}
        <div className="mt-5 grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            id="deposit-tab-manual"
            onClick={() => setMode('manual')}
            className={`rounded-lg px-3 py-2 text-xs font-bold transition-all sm:text-sm ${
              mode === 'manual'
                ? 'bg-white text-emerald-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Input Manual
          </button>
          <button
            type="button"
            id="deposit-tab-scan"
            onClick={() => setMode('scan')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition-all sm:text-sm ${
              mode === 'scan'
                ? 'bg-white text-emerald-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <QrCode className="h-4 w-4" />
            Scan Kode Drop-Box
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          {/* Station Picker & Optional Scanner Simulation */}
          {mode === 'scan' ? (
            <div className="rounded-2xl border border-emerald-200 bg-[#F0F7F4] p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <div className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-emerald-300 bg-white text-emerald-600">
                    <QrCode className="h-8 w-8" />
                    {isScanning && (
                      <div className="animate-scan-beam absolute inset-x-0 top-0 h-1 bg-emerald-500 shadow-[0_0_8px_#10b981]" />
                    )}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-emerald-900">
                      {scanVerified
                        ? 'Drop-Box Terverifikasi!'
                        : 'Simulasi Pemindaian QR Drop-Box'}
                    </p>
                    <p className="text-[11px] text-slate-600">
                      {isScanning
                        ? 'Menghubungkan ke sensor Smart Drop-Box...'
                        : scanVerified
                          ? `${selectedStation.name} (${customDropBoxCode}) siap menerima setoran.`
                          : 'Pilih lokasi stasiun lalu klik Pindai QR untuk verifikasi instan.'}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  id="deposit-simulate-scan-btn"
                  onClick={handleSimulateScan}
                  disabled={isScanning}
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white transition-colors hover:bg-emerald-700 disabled:opacity-60"
                >
                  <ScanLine className="h-4 w-4" />
                  {isScanning ? 'Memindai...' : scanVerified ? 'Pindai Ulang' : 'Pindai QR'}
                </button>
              </div>

              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <label className="block text-xs font-semibold text-slate-700">
                  Lokasi Drop-Box
                  <select
                    value={selectedStationCode}
                    onChange={(e) => {
                      setSelectedStationCode(e.target.value);
                      setCustomDropBoxCode(e.target.value);
                      setScanVerified(false);
                    }}
                    className="mt-1 w-full rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 focus:border-emerald-500 focus:outline-none"
                  >
                    {DROPBOX_STATIONS.map((st) => (
                      <option key={st.code} value={st.code}>
                        {st.name} ({st.city})
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block text-xs font-semibold text-slate-700">
                  Kode Drop-Box
                  <input
                    type="text"
                    value={customDropBoxCode}
                    onChange={(e) => setCustomDropBoxCode(e.target.value.toUpperCase())}
                    placeholder="Contoh: ECO-JKT-042"
                    className="mt-1 w-full rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs font-bold text-slate-800 uppercase focus:border-emerald-500 focus:outline-none"
                  />
                </label>
              </div>
            </div>
          ) : (
            <label className="block text-xs font-bold text-slate-700">
              Lokasi Pengumpulan / Bank Sampah
              <div className="relative mt-1.5">
                <MapPin className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-emerald-600" />
                <select
                  value={selectedStationCode}
                  onChange={(e) => setSelectedStationCode(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-3 pl-9 text-xs font-semibold text-slate-800 focus:border-emerald-500 focus:bg-white focus:outline-none sm:text-sm"
                >
                  {DROPBOX_STATIONS.map((st) => (
                    <option key={st.code} value={st.code}>
                      {st.name} — {st.status}
                    </option>
                  ))}
                </select>
              </div>
            </label>
          )}

          {/* Bottle Size Selection */}
          <div>
            <p className="mb-2 text-xs font-bold text-slate-700">Pilih Jenis &amp; Ukuran Botol</p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {BOTTLE_TYPES.map((bottle) => {
                const isSelected = bottle.id === selectedBottle.id;
                return (
                  <button
                    key={bottle.id}
                    type="button"
                    id={`deposit-size-${bottle.id}`}
                    onClick={() => setSelectedBottleId(bottle.id)}
                    className={`rounded-2xl border p-3 text-left transition-all ${
                      isSelected
                        ? 'border-emerald-500 bg-emerald-50/90 shadow-sm ring-2 ring-emerald-500/20'
                        : 'border-slate-200 bg-white hover:border-emerald-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-slate-900">{bottle.name}</span>
                      <span className="rounded-md bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800">
                        {bottle.size}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-extrabold text-emerald-600 tabular-nums">
                      {formatRupiah(bottle.reward)}
                      <span className="text-[11px] font-medium text-slate-500"> /pcs</span>
                    </p>
                    <p className="mt-1 text-[11px] text-slate-500">~{bottle.weightGrams}g PET</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity Stepper */}
          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="deposit-quantity-input" className="text-xs font-bold text-slate-700">
                Jumlah Botol (pcs)
              </label>
              <div className="flex items-center gap-1.5">
                {[5, 10, 20].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setQuantity(preset)}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-bold text-slate-600 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700"
                  >
                    {preset} pcs
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-2 flex items-center gap-3">
              <button
                type="button"
                id="deposit-qty-minus"
                onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                aria-label="Kurangi jumlah botol"
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              >
                <Minus className="h-4 w-4" />
              </button>
              <input
                id="deposit-quantity-input"
                type="number"
                min={1}
                max={500}
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                className="h-11 flex-1 rounded-xl border border-slate-200 bg-slate-50 text-center text-lg font-extrabold text-slate-900 tabular-nums focus:border-emerald-500 focus:bg-white focus:outline-none"
              />
              <button
                type="button"
                id="deposit-qty-plus"
                onClick={() => setQuantity((prev) => Math.min(500, prev + 1))}
                aria-label="Tambah jumlah botol"
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Pre-deposit Checklist Reminder */}
          <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50/80 p-3">
            <input
              type="checkbox"
              checked={preparedChecked}
              onChange={(e) => setPreparedChecked(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-emerald-600"
            />
            <span className="text-xs leading-relaxed text-slate-600">
              Saya memastikan botol sudah <strong className="text-slate-800">dikosongkan</strong>,{' '}
              <strong className="text-slate-800">diremas</strong>, dan{' '}
              <strong className="text-slate-800">tutupnya dipisahkan</strong> sesuai panduan pilah.
            </span>
          </label>

          {/* Summary Box */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-emerald-50 p-4">
            <div>
              <p className="text-xs font-semibold text-emerald-800">Estimasi Tambahan Saldo</p>
              <p className="mt-0.5 text-2xl font-extrabold text-emerald-700 tabular-nums">
                +{formatRupiah(totalReward)}
              </p>
            </div>
            <div className="text-right">
              <p className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800">
                <Sparkles className="h-3.5 w-3.5" />
                Dampak Setoran
              </p>
              <p className="mt-0.5 text-sm font-bold text-slate-800 tabular-nums">
                +{safeQty} botol · {formatWeightKg(totalWeightGrams)}
              </p>
            </div>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Submit */}
          <div className="flex items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              id="deposit-submit-btn"
              disabled={!preparedChecked || submitting}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-extrabold text-white shadow-sm shadow-emerald-500/25 transition-all hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Menyimpan...
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Konfirmasi Setor Botol
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
