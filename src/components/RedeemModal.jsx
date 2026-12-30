import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Coffee,
  Gift,
  Loader2,
  Package,
  ShoppingBag,
  Smartphone,
  Sprout,
  X,
} from 'lucide-react';
import { formatPoints } from '../utils/formatters';
import QrVoucherCard from './QrVoucherCard';

const CATEGORY_ICONS = {
  Voucher: ShoppingBag,
  'Donasi Alam': Sprout,
  'E-Wallet': Smartphone,
  'Gaya Hidup': Coffee,
  Barang: Package,
  'Alat Tulis': BookOpen,
};

export default function RedeemModal({ isOpen, balance, rewards = [], onClose, onConfirmRedeem }) {
  const [selectedId, setSelectedId] = useState('');
  const [ewalletProvider, setEwalletProvider] = useState('GoPay');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [receipt, setReceipt] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleClose = () => {
    setReceipt(null);
    setErrorMsg('');
    onClose();
  };

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setReceipt(null);
        setErrorMsg('');
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const selectedOption = useMemo(
    () => rewards.find((opt) => opt.id === selectedId) || rewards[0] || null,
    [rewards, selectedId]
  );

  if (!isOpen) return null;

  const canAfford = selectedOption ? balance >= selectedOption.cost : false;
  const deficit = selectedOption ? Math.max(0, selectedOption.cost - balance) : 0;

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!selectedOption || !canAfford || submitting) return;

    setErrorMsg('');
    setSubmitting(true);
    try {
      const serverReceipt = await onConfirmRedeem({
        optionId: selectedOption.id,
        ewalletProvider,
        phoneNumber,
      });
      setReceipt(serverReceipt);
    } catch (err) {
      setErrorMsg(err?.message || 'Gagal menukar poin. Silakan coba lagi.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="redeem-modal-title"
      onClick={handleClose}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-emerald-100 bg-white p-5 shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <Gift className="h-5 w-5" />
            </div>
            <div>
              <h2 id="redeem-modal-title" className="text-lg font-extrabold text-slate-900">
                Tukar Poin Eco-Wallet
              </h2>
              <p className="text-xs text-slate-500">
                Poin tersedia:{' '}
                <strong className="font-extrabold text-emerald-700 tabular-nums">
                  {formatPoints(balance)}
                </strong>
              </p>
            </div>
          </div>
          <button
            type="button"
            id="redeem-close-btn"
            onClick={handleClose}
            aria-label="Tutup modal tukar poin"
            className="rounded-xl p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {receipt ? (
          <div className="mt-5 space-y-4 rounded-2xl border border-emerald-200 bg-[#F0F7F4] p-4 sm:p-5">
            <div className="flex items-center justify-center gap-2 text-emerald-700">
              <CheckCircle2 className="h-5 w-5" />
              <span className="text-xs font-extrabold tracking-wider uppercase">
                Penukaran Berhasil — QR Code Siap Dipindai
              </span>
            </div>

            <QrVoucherCard
              code={receipt.code}
              title={receipt.title}
              points={receipt.cost}
              detail={receipt.detail}
              qrPayload={receipt.qrPayload}
            />

            <button
              type="button"
              id="redeem-done-btn"
              onClick={handleClose}
              className="w-full rounded-xl bg-emerald-500 py-3 text-sm font-extrabold text-white hover:bg-emerald-600"
            >
              Selesai
            </button>
          </div>
        ) : rewards.length === 0 ? (
          <div className="mt-5 space-y-3 rounded-2xl border border-dashed border-emerald-200 bg-emerald-50/40 p-6 text-center">
            <Gift className="mx-auto h-10 w-10 text-emerald-400" />
            <p className="text-sm font-extrabold text-slate-800">
              Belum Ada Barang / Voucher Tersedia
            </p>
            <p className="text-xs text-slate-500">
              Panitia sekolah belum mengaktifkan daftar penukaran poin saat ini. Silakan cek lagi
              nanti atau hubungi admin sekolah.
            </p>
            <button
              type="button"
              onClick={handleClose}
              className="mt-2 rounded-xl border border-slate-200 bg-white px-5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              Tutup
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {errorMsg && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="grid grid-cols-1 gap-2.5">
              {rewards.map((option) => {
                const Icon = CATEGORY_ICONS[option.category] || Gift;
                const isSelected = selectedOption && option.id === selectedOption.id;
                const affordable = balance >= option.cost;

                return (
                  <button
                    key={option.id}
                    type="button"
                    id={`redeem-option-${option.id}`}
                    onClick={() => {
                      setSelectedId(option.id);
                      setErrorMsg('');
                    }}
                    className={`flex items-start justify-between gap-3 rounded-2xl border p-3.5 text-left transition-all ${
                      isSelected
                        ? 'border-emerald-500 bg-emerald-50/90 ring-2 ring-emerald-500/20'
                        : 'border-slate-200 bg-white hover:border-emerald-200'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                          affordable
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-slate-100 text-slate-400'
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-extrabold text-slate-900">{option.title}</p>
                          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                            {option.category}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {option.description || option.partner || 'Tukarkan poin di Panitia Sekolah'}
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0 text-right">
                      <p
                        className={`text-sm font-extrabold tabular-nums ${
                          affordable ? 'text-emerald-700' : 'text-rose-600'
                        }`}
                      >
                        {formatPoints(option.cost)}
                      </p>
                      {!affordable && (
                        <p className="mt-0.5 text-[10px] font-semibold text-rose-500">
                          Poin kurang
                        </p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {selectedOption?.requiresPhone && (
              <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3.5 sm:grid-cols-2">
                <label className="block text-xs font-bold text-slate-700">
                  Penyedia E-Wallet
                  <select
                    value={ewalletProvider}
                    onChange={(e) => setEwalletProvider(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 focus:border-emerald-500 focus:outline-none"
                  >
                    <option value="GoPay">GoPay</option>
                    <option value="OVO">OVO</option>
                    <option value="DANA">DANA</option>
                    <option value="ShopeePay">ShopeePay</option>
                  </select>
                </label>

                <label className="block text-xs font-bold text-slate-700">
                  Nomor HP Terdaftar
                  <input
                    type="tel"
                    required
                    minLength={8}
                    maxLength={20}
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="08xx-xxxx-xxxx"
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 focus:border-emerald-500 focus:outline-none"
                  />
                </label>
              </div>
            )}

            {selectedOption && !canAfford && (
              <p className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                Poin belum mencukupi. Kamu masih butuh{' '}
                <strong className="tabular-nums">{formatPoints(deficit)}</strong> lagi — setor botol
                atau selesaikan kuis edukasi!
              </p>
            )}

            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                onClick={handleClose}
                className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="submit"
                id="redeem-submit-btn"
                disabled={!selectedOption || !canAfford || submitting}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-extrabold text-white shadow-sm shadow-emerald-500/25 transition-all hover:bg-emerald-600 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Membuat QR...
                  </>
                ) : (
                  <>
                    <Gift className="h-4 w-4" />
                    Tukar ({formatPoints(selectedOption?.cost || 0)})
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
