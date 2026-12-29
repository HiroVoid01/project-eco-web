import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Award,
  History,
  Loader2,
  QrCode,
  RotateCcw,
  X,
} from 'lucide-react';
import { formatDateTimeID, formatPoints, formatWeightKg } from '../utils/formatters';
import QrVoucherCard from './QrVoucherCard';

export default function HistoryModal({ isOpen, transactions, onClose, onResetZero }) {
  const [filter, setFilter] = useState('all'); // 'all' | 'in' | 'out'
  const [expandedQrTxId, setExpandedQrTxId] = useState(null);
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [resetting, setResetting] = useState(false);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setConfirmingReset(false);
        setExpandedQrTxId(null);
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const filtered = useMemo(() => {
    if (filter === 'in') return transactions.filter((t) => t.amount >= 0);
    if (filter === 'out') return transactions.filter((t) => t.amount < 0);
    return transactions;
  }, [transactions, filter]);

  if (!isOpen) return null;

  const handleClose = () => {
    setConfirmingReset(false);
    setExpandedQrTxId(null);
    onClose();
  };

  const handleReset = async () => {
    if (!confirmingReset) {
      setConfirmingReset(true);
      return;
    }
    setResetting(true);
    try {
      await onResetZero();
      setConfirmingReset(false);
      setExpandedQrTxId(null);
    } finally {
      setResetting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="history-modal-title"
      onClick={handleClose}
    >
      <div
        className="relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <History className="h-5 w-5" />
            </div>
            <div>
              <h2 id="history-modal-title" className="text-lg font-extrabold text-slate-900">
                Riwayat Transaksi Poin
              </h2>
              <p className="text-xs text-slate-500">
                Catatan database setoran botol, bonus kuis, dan QR code penukaran poin.
              </p>
            </div>
          </div>
          <button
            type="button"
            id="history-close-btn"
            onClick={handleClose}
            aria-label="Tutup riwayat transaksi"
            className="rounded-xl p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/70 px-5 py-3 sm:px-6">
          <div className="flex items-center gap-1.5">
            {[
              { id: 'all', label: 'Semua' },
              { id: 'in', label: 'Masuk' },
              { id: 'out', label: 'Keluar' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                  filter === tab.id
                    ? 'bg-emerald-500 text-white'
                    : 'bg-white text-slate-600 hover:bg-emerald-50 hover:text-emerald-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <span className="text-xs font-semibold text-slate-500">
            {filtered.length} transaksi
          </span>
        </div>

        <div className="flex-1 space-y-2.5 overflow-y-auto p-5 sm:p-6">
          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 py-10 text-center">
              <p className="text-sm font-semibold text-slate-500">
                Belum ada transaksi pada kategori ini.
              </p>
            </div>
          ) : (
            filtered.map((tx) => {
              const isIncoming = tx.amount >= 0;
              const isQuiz = tx.type === 'quiz';
              const hasQr = tx.type === 'redeem' && Boolean(tx.voucherCode);
              const isQrExpanded = expandedQrTxId === tx.id;

              return (
                <div
                  key={tx.id}
                  className="rounded-2xl border border-slate-100 bg-slate-50/65 p-3.5 transition-colors hover:bg-emerald-50/35"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                          isQuiz
                            ? 'bg-teal-100 text-teal-700'
                            : isIncoming
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-amber-100 text-amber-700'
                        }`}
                      >
                        {isQuiz ? (
                          <Award className="h-5 w-5" />
                        ) : isIncoming ? (
                          <ArrowDownLeft className="h-5 w-5" />
                        ) : (
                          <ArrowUpRight className="h-5 w-5" />
                        )}
                      </span>

                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900">{tx.title}</p>
                        <p className="text-xs text-slate-500">{tx.detail}</p>
                        <p className="mt-0.5 text-[11px] font-medium text-slate-400">
                          {formatDateTimeID(tx.date)}
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <p
                        className={`text-sm font-extrabold tabular-nums ${
                          isIncoming ? 'text-emerald-600' : 'text-slate-800'
                        }`}
                      >
                        {isIncoming ? `+${formatPoints(tx.amount)}` : formatPoints(tx.amount)}
                      </p>
                      {tx.bottles > 0 && (
                        <p className="mt-0.5 text-[11px] font-semibold text-slate-500 tabular-nums">
                          +{tx.bottles} pcs · {formatWeightKg(tx.weightGrams)}
                        </p>
                      )}
                      {hasQr && (
                        <button
                          type="button"
                          onClick={() => setExpandedQrTxId(isQrExpanded ? null : tx.id)}
                          className="mt-1.5 inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-white px-2.5 py-1 text-[11px] font-bold text-emerald-700 hover:bg-emerald-50"
                        >
                          <QrCode className="h-3.5 w-3.5" />
                          {isQrExpanded ? 'Tutup QR' : 'Lihat QR'}
                        </button>
                      )}
                    </div>
                  </div>

                  {isQrExpanded && hasQr && (
                    <div className="mt-3 border-t border-slate-200/70 pt-3">
                      <QrVoucherCard
                        code={tx.voucherCode}
                        title={tx.title}
                        points={Math.abs(tx.amount)}
                        detail={tx.detail}
                      />
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/70 px-5 py-3.5 sm:px-6">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              id="history-reset-btn"
              onClick={handleReset}
              disabled={resetting}
              className={`inline-flex items-center gap-1.5 text-xs font-semibold transition-colors ${
                confirmingReset
                  ? 'rounded-lg bg-rose-600 px-2.5 py-1.5 text-white hover:bg-rose-700'
                  : 'text-slate-500 hover:text-rose-600'
              }`}
            >
              {resetting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <RotateCcw className="h-3.5 w-3.5" />
              )}
              {confirmingReset ? 'Konfirmasi Reset 0 Poin?' : 'Reset Poin ke 0'}
            </button>
            {confirmingReset && !resetting && (
              <button
                type="button"
                onClick={() => setConfirmingReset(false)}
                className="text-xs font-semibold text-slate-500 hover:text-slate-800"
              >
                Batal
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
