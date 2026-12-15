'use client';

import { useEffect, useRef, useState } from 'react';
import { Camera, CameraOff, Keyboard, QrCode, X } from 'lucide-react';
import { ProductItem } from '@/lib/mock-data';

interface BarcodeDetectorLike {
  detect: (source: HTMLVideoElement) => Promise<Array<{ rawValue?: string }>>;
}

declare global {
  interface Window {
    BarcodeDetector?: new (options?: { formats?: string[] }) => BarcodeDetectorLike;
  }
}

export function CameraScannerModal({
  open,
  products,
  onClose,
  onDetected,
}: {
  open: boolean;
  products: ProductItem[];
  onClose: () => void;
  onDetected: (code: string) => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [detectorSupported, setDetectorSupported] = useState(true);
  const [manualCode, setManualCode] = useState('');

  useEffect(() => {
    if (!open) return;

    let stream: MediaStream | null = null;
    let intervalId: ReturnType<typeof setInterval> | null = null;
    let cancelled = false;

    const startCamera = async () => {
      setCameraError(null);
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError('Camera API is not available in this browser. Use manual entry below.');
        return;
      }

      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
          setCameraActive(true);
        }

        if (typeof window !== 'undefined' && window.BarcodeDetector) {
          setDetectorSupported(true);
          const detector = new window.BarcodeDetector({
            formats: ['ean_13', 'ean_8', 'code_128', 'code_39', 'qr_code', 'upc_a'],
          });

          intervalId = setInterval(async () => {
            if (!videoRef.current || videoRef.current.readyState < 2) return;
            try {
              const results = await detector.detect(videoRef.current);
              const raw = results.find((r) => r.rawValue)?.rawValue;
              if (raw) {
                onDetected(raw);
                onClose();
              }
            } catch {
              // Ignore transient frame decode errors
            }
          }, 250);
        } else {
          setDetectorSupported(false);
        }
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Unable to access camera permission.';
        setCameraError(`Camera unavailable (${message}). Use manual barcode/QR entry below.`);
        setCameraActive(false);
      }
    };

    startCamera();

    return () => {
      cancelled = true;
      if (intervalId) clearInterval(intervalId);
      if (stream) {
        stream.getTracks().forEach((t) => t.stop());
      }
      setCameraActive(false);
    };
  }, [open, onClose, onDetected]);

  if (!open) return null;

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = manualCode.trim();
    if (!trimmed) return;
    onDetected(trimmed);
    setManualCode('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
      <div className="w-full max-w-lg space-y-4 rounded-2xl bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Camera className="h-5 w-5 text-orange-500" />
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Camera Scanner (Barcode & QR Code)
              </h3>
              <p className="text-[11px] text-slate-500">
                Point camera at a product barcode or QR code, or enter code manually
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close camera scanner"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Live Camera Preview */}
        <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-950">
          <video
            ref={videoRef}
            playsInline
            muted
            className="h-56 w-full object-cover"
          />
          {cameraActive && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="h-32 w-56 rounded-xl border-2 border-orange-400/90 shadow-[0_0_0_9999px_rgba(0,0,0,0.28)]" />
            </div>
          )}
          {!cameraActive && (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center text-xs text-slate-300">
              <CameraOff className="mb-2 h-7 w-7 text-slate-400" />
              <span>{cameraError ?? 'Starting camera...'}</span>
            </div>
          )}
        </div>

        {cameraActive && !detectorSupported && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] text-amber-800">
            Live camera is open, but automatic BarcodeDetector is not supported in this browser.
            Please type the barcode/QR code manually below (or use Chrome/Edge for auto-scan).
          </div>
        )}

        {/* Manual Fallback Form */}
        <form onSubmit={handleManualSubmit} className="space-y-2">
          <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
            <Keyboard className="h-3.5 w-3.5 text-slate-500" />
            Manual Barcode / QR Code Entry (Fallback)
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value)}
              placeholder="Type barcode or SRBIS-QR-... number"
              className="flex-1 rounded-xl border border-slate-200 px-3 py-2 font-mono text-xs outline-none focus:border-orange-500"
            />
            <button
              type="submit"
              className="rounded-xl bg-orange-500 px-4 py-2 text-xs font-semibold text-white hover:bg-orange-600"
            >
              Add to Cart
            </button>
          </div>
        </form>

        {/* Quick Demo Scan Pills */}
        <div className="border-t border-slate-100 pt-3">
          <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
            <QrCode className="h-3.5 w-3.5" />
            Quick Test Scan (Registered Products):
          </div>
          <div className="flex flex-wrap gap-1.5">
            {products.slice(0, 4).map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  onDetected(p.barcode);
                  onClose();
                }}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-orange-50 hover:text-orange-700"
              >
                {p.name} ({p.codeType === 'QR' ? 'QR' : 'Barcode'}: {p.barcode})
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
