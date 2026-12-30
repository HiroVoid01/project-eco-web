import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  Check,
  Copy,
  Download,
  Milk,
  QrCode,
  RefreshCw,
  Sparkles,
  X,
} from 'lucide-react';
import {
  buildStudentQrPayload,
  formatPoints,
} from '../utils/formatters';

export default function StudentQrModal({
  isOpen,
  user,
  balance,
  products = [],
  onClose,
  onSyncBalance,
}) {
  const [dataUrl, setDataUrl] = useState('');
  const [copied, setCopied] = useState(false);
  const [syncing, setSyncing] = useState(false);

  const payload = user ? buildStudentQrPayload(user) : '';

  useEffect(() => {
    if (!isOpen || !payload) return undefined;
    let cancelled = false;

    QRCode.toDataURL(payload, {
      width: 300,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#064e3b',
        light: '#ffffff',
      },
    })
      .then((url) => {
        if (!cancelled) setDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setDataUrl('');
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, payload]);

  // Auto-sync wallet every 4s while the student holds their QR open at the school booth
  useEffect(() => {
    if (!isOpen || !user) return undefined;
    const interval = window.setInterval(() => {
      onSyncBalance?.({ silent: true });
    }, 4000);
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, user, onSyncBalance, onClose]);

  if (!isOpen || !user) return null;

  const shortId = user.id.slice(0, 8).toUpperCase();

  const handleCopyId = async () => {
    try {
      await navigator.clipboard.writeText(user.id);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Abaikan jika clipboard dibatasi browser
    }
  };

  const handleDownload = () => {
    if (!dataUrl) return;
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `EcoBottle-QR-${user.name.replace(/\s+/g, '-')}.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const handleManualRefresh = async () => {
    setSyncing(true);
    try {
      await onSyncBalance?.({ silent: false });
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="student-qr-title"
      onClick={onClose}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-md overflow-y-auto rounded-2xl border border-emerald-100 bg-white p-5 shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500 text-white shadow-sm shadow-emerald-500/25">
              <QrCode className="h-5 w-5" />
            </div>
            <div>
              <h2 id="student-qr-title" className="text-lg font-extrabold text-slate-900">
                QR Code Siswa
              </h2>
              <p className="text-xs text-slate-500">
                Tunjukkan ke Admin / Panitia saat menyerahkan botol.
              </p>
            </div>
          </div>
          <button
            type="button"
            id="student-qr-close-btn"
            onClick={onClose}
            aria-label="Tutup QR Code siswa"
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Personal QR Card */}
        <div className="mt-5 rounded-2xl border border-emerald-200 bg-gradient-to-b from-[#F0F7F4] to-white p-5 text-center">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-[11px] font-bold text-emerald-800">
            <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
            Poin Terkini: <span className="tabular-nums">{formatPoints(balance)}</span>
          </div>

          <div className="mx-auto mt-4 flex h-56 w-56 items-center justify-center overflow-hidden rounded-2xl border-2 border-emerald-200 bg-white p-2.5 shadow-sm">
            {dataUrl ? (
              <img
                src={dataUrl}
                alt={`QR Code milik ${user.name}`}
                className="h-full w-full object-contain"
              />
            ) : (
              <QrCode className="h-16 w-16 animate-pulse text-emerald-300" />
            )}
          </div>

          <h3 className="mt-4 text-base font-extrabold text-slate-900">{user.name}</h3>
          <p className="text-xs text-slate-500">{user.email}</p>
          <p className="mt-1 font-mono text-[11px] font-bold text-emerald-700">ID: {shortId}</p>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={handleCopyId}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-white px-3 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-50"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'ID Tersalin' : 'Salin ID'}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              disabled={!dataUrl}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-white px-3 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-50 disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" />
              Unduh QR
            </button>
            <button
              type="button"
              onClick={handleManualRefresh}
              disabled={syncing}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-600 disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`} />
              Cek Poin
            </button>
          </div>

          <p className="mt-3 text-[11px] leading-relaxed text-slate-500">
            Poin otomatis bertambah setelah Panitia memindai QR ini (layar memperbarui sendiri tiap
            beberapa detik).
          </p>
        </div>

        {/* Live Product Rates from Database */}
        <div className="mt-4 space-y-2">
          <p className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
            <Milk className="h-4 w-4 text-emerald-600" />
            Daftar Nilai Poin Produk Saat Ini
          </p>
          {products.length === 0 ? (
            <p className="rounded-xl bg-slate-50 px-3 py-2.5 text-xs text-slate-500">
              Belum ada daftar produk aktif.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {products.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 text-xs"
                >
                  <div className="min-w-0">
                    <p className="truncate font-bold text-slate-800">{p.name}</p>
                    <p className="truncate text-[11px] text-slate-500">{p.size}</p>
                  </div>
                  <span className="shrink-0 font-extrabold text-emerald-700 tabular-nums">
                    {formatPoints(p.pointsPerUnit)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
