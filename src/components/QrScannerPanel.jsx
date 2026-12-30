import { useEffect, useId, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { AlertCircle, Camera, CameraOff } from 'lucide-react';

export default function QrScannerPanel({ onDetected }) {
  const reactId = useId();
  const containerId = `ecobottle-qr-reader-${reactId.replace(/[^a-zA-Z0-9]/g, '')}`;
  const scannerRef = useRef(null);
  const onDetectedRef = useRef(onDetected);
  const [active, setActive] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    onDetectedRef.current = onDetected;
  }, [onDetected]);

  const stopScanner = async () => {
    const instance = scannerRef.current;
    scannerRef.current = null;
    if (instance) {
      try {
        if (instance.isScanning) {
          await instance.stop();
        }
        await instance.clear();
      } catch {
        // Abaikan error saat kamera sudah berhenti
      }
    }
    setActive(false);
  };

  useEffect(() => {
    return () => {
      const instance = scannerRef.current;
      scannerRef.current = null;
      if (instance) {
        instance
          .stop()
          .then(() => instance.clear())
          .catch(() => {});
      }
    };
  }, []);

  const handleStart = async () => {
    setErrorMsg('');
    try {
      const scanner = new Html5Qrcode(containerId);
      scannerRef.current = scanner;
      setActive(true);

      await scanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        (decodedText) => {
          stopScanner();
          onDetectedRef.current?.(decodedText);
        },
        () => {
          // Frame tanpa QR diabaikan
        }
      );
    } catch (err) {
      scannerRef.current = null;
      setActive(false);
      setErrorMsg(
        err?.message?.includes('NotAllowed') || err?.name === 'NotAllowedError'
          ? 'Izin kamera ditolak. Izinkan akses kamera di peramban, atau cari siswa secara manual di bawah.'
          : 'Kamera tidak tersedia di perangkat ini. Anda tetap bisa memilih siswa lewat pencarian manual di bawah.'
      );
    }
  };

  return (
    <div className="space-y-3 rounded-2xl border border-emerald-200 bg-[#F0F7F4] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-extrabold text-emerald-900">Kamera Pemindai QR Siswa</p>
          <p className="text-[11px] text-slate-600">
            Arahkan kamera ke layar HP siswa yang membuka menu <strong>QR Saya</strong>.
          </p>
        </div>

        {active ? (
          <button
            type="button"
            id="admin-scanner-stop"
            onClick={stopScanner}
            className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-rose-700"
          >
            <CameraOff className="h-4 w-4" />
            Stop Kamera
          </button>
        ) : (
          <button
            type="button"
            id="admin-scanner-start"
            onClick={handleStart}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700"
          >
            <Camera className="h-4 w-4" />
            Buka Kamera Scan QR
          </button>
        )}
      </div>

      <div
        id={containerId}
        className={`mx-auto w-full max-w-xs overflow-hidden rounded-xl border border-emerald-200 bg-slate-950 ${
          active ? 'min-h-[240px]' : 'hidden'
        }`}
      />

      {errorMsg && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-2.5 text-[11px] font-semibold text-amber-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <span>{errorMsg}</span>
        </div>
      )}
    </div>
  );
}
