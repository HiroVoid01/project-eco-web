import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, Download, QrCode } from 'lucide-react';
import { buildVoucherQrPayload, formatPoints } from '../utils/formatters';

export default function QrVoucherCard({ code, title, points, detail, qrPayload }) {
  const [dataUrl, setDataUrl] = useState('');
  const [copied, setCopied] = useState(false);

  const payload =
    qrPayload || buildVoucherQrPayload({ code, title, points, detail });

  useEffect(() => {
    let cancelled = false;
    QRCode.toDataURL(payload, {
      width: 240,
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
  }, [payload]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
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
    link.download = `EcoBottle-QR-${code}.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <div className="space-y-3 rounded-2xl border border-emerald-200 bg-white p-4 text-center shadow-sm">
      <div className="mx-auto flex h-44 w-44 items-center justify-center overflow-hidden rounded-2xl border border-emerald-100 bg-white p-2 shadow-inner">
        {dataUrl ? (
          <img
            src={dataUrl}
            alt={`QR Code penukaran ${code}`}
            className="h-full w-full object-contain"
          />
        ) : (
          <QrCode className="h-12 w-12 animate-pulse text-emerald-300" />
        )}
      </div>

      <div className="space-y-0.5">
        <p className="text-xs font-extrabold text-slate-900">{title}</p>
        <p className="text-xs font-bold text-emerald-700 tabular-nums">
          {formatPoints(Math.abs(points))}
        </p>
        {detail && <p className="text-[11px] text-slate-500">{detail}</p>}
      </div>

      <div className="mx-auto flex max-w-xs items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-2">
        <span className="truncate font-mono text-sm font-extrabold text-emerald-800">{code}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-emerald-700 shadow-sm hover:bg-emerald-100"
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? 'Tersalin' : 'Salin'}
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={handleDownload}
          disabled={!dataUrl}
          className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800 transition-colors hover:bg-emerald-100 disabled:opacity-50"
        >
          <Download className="h-3.5 w-3.5" />
          Unduh QR (.png)
        </button>
      </div>

      <p className="text-[11px] leading-relaxed text-slate-500">
        Tunjukkan QR code ini ke kasir atau petugas mitra EcoBottle untuk verifikasi penukaran poin.
      </p>
    </div>
  );
}
