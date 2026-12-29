import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Coffee,
  Copy,
  Gift,
  Loader2,
  ShoppingBag,
  Smartphone,
  Sprout,
  X,
} from 'lucide-react';
import { REDEEM_OPTIONS } from '../data/ecoData';
import { formatRupiah } from '../utils/formatters';

const CATEGORY_ICONS = {
  Voucher: ShoppingBag,
  'Donasi Alam': Sprout,
  'E-Wallet': Smartphone,
  'Gaya Hidup': Coffee,
};

export default function RedeemModal({ isOpen, balance, onClose, onConfirmRedeem }) {
  const [selectedId, setSelectedId] = useState(REDEEM_OPTIONS[0].id);
  const [ewalletProvider, setEwalletProvider] = useState('GoPay');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [receipt, setReceipt] = useState(null);
  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleClose = () => {
    setReceipt(null);
    setCopied(false);
    setErrorMsg('');
    onClose();
  };

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setReceipt(null);
        setCopied(false);
        setErrorMsg('');
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const selectedOption = useMemo(
    () => REDEEM_OPTIONS.find((opt) => opt.id === selectedId) || REDEEM_OPTIONS[0],
    [selectedId]
  );

  if (!isOpen) return null;

  const canAfford = balance >= selectedOption.cost;
  const deficit = Math.max(0, selectedOption.cost - balance);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!canAfford || submitting) return;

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
      setErrorMsg(err?.message || 'Gagal menukar saldo. Silakan coba lagi.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyCode = async () => {
    if (!receipt?.code) return;
    try {
      await navigator.clipboard.writeText(receipt.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard opsional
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
                Tukar Saldo Eco-Wallet
              </h2>
              <p className="text-xs text-slate-500">
                Saldo tersedia:{' '}
                <strong className="font-extrabold text-emerald-700 tabular-nums">
                  {formatRupiah(balance)}
                </strong>
              </p>
            </div>
          </div>
          <button
            type="button"
            id="redeem-close-btn"
            onClick={handleClose}
            aria-label="Tutup modal tukar saldo"
            className="rounded-xl p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {receipt ? (
          <div className="mt-6 space-y-4 rounded-2xl border border-emerald-200 bg-[#F0F7F4] p-5 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500 text-white shadow-md shadow-emerald-500/25">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <div>
              <p className="text-xs font-bold tracking-wider text-emerald-700 uppercase">
                Penukaran Berhasil
              </p>
              <h3 className="mt-1 text-lg font-extrabold text-slate-900">{receipt.title}</h3>
              <p className="mt-1 text-xs text-slate-600">{receipt.detail}</p>
            </div>

            <div className="mx-auto flex max-w-xs items-center justify-between rounded-xl border border-emerald-200 bg-white px-4 py-2.5">
              <span className="font-mono text-sm font-extrabold text-emerald-700">
                {receipt.code}
              </span>
              <button
                type="button"
                onClick={handleCopyCode}
                className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 hover:bg-emerald-100"
              >
                <Copy className="h-3.5 w-3.5" />
                {copied ? 'Tersalin' : 'Salin'}
              </button>
            </div>

            <button
              type="button"
              onClick={handleClose}
              className="w-full rounded-xl bg-emerald-500 py-3 text-sm font-extrabold text-white hover:bg-emerald-600"
            >
              Selesai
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
              {REDEEM_OPTIONS.map((option) => {
                const Icon = CATEGORY_ICONS[option.category] || Gift;
                const isSelected = option.id === selectedOption.id;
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
                        <p className="mt-0.5 text-xs text-slate-500">{option.description}</p>
                      </div>
                    </div>

                    <div className="shrink-0 text-right">
                      <p
                        className={`text-sm font-extrabold tabular-nums ${
                          affordable ? 'text-emerald-700' : 'text-rose-600'
                        }`}
                      >
                        {formatRupiah(option.cost)}
                      </p>
                      {!affordable && (
                        <p className="mt-0.5 text-[10px] font-semibold text-rose-500">
                          Saldo kurang
                        </p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {selectedOption.requiresPhone && (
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

            {!canAfford && (
              <p className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                Saldo belum mencukupi. Kamu masih butuh{' '}
                <strong className="tabular-nums">{formatRupiah(deficit)}</strong> lagi — setor botol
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
                disabled={!canAfford || submitting}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-extrabold text-white shadow-sm shadow-emerald-500/25 transition-all hover:bg-emerald-600 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Memproses...
                  </>
                ) : (
                  <>
                    <Gift className="h-4 w-4" />
                    Tukar ({formatRupiah(selectedOption.cost)})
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
