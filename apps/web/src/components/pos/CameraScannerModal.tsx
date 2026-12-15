'use client';

import { useEffect, useRef, useState } from 'react';
import { Camera, CameraOff, CheckCircle2, Keyboard, QrCode } from 'lucide-react';
import { ProductItem } from '@/lib/mock-data';

interface BarcodeDetectorLike {
  detect: (source: HTMLVideoElement) => Promise<Array<{ rawValue?: string }>>;
}

declare global {
  interface Window {
    BarcodeDetector?: new (options?: { formats?: string[] }) => BarcodeDetectorLike;
  }
}

function playPosBeep() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 1320;
    gain.gain.value = 0.08;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.09);
  } catch {
    // Ignore audio errors if blocked
  }
}

export function CameraScannerModal({
  open,
  products,
  lastScanStatus,
  onClose,
  onDetected,
}: {
  open: boolean;
  products: ProductItem[];
  lastScanStatus?: string | null;
  onClose: () => void;
  onDetected: (code: string) => void | Promise<void>;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const onDetectedRef = useRef(onDetected);
  onDetectedRef.current = onDetected;

  const cooldownMapRef = useRef<Map<string, number>>(new Map());
  const isProcessingRef = useRef(false);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [detectorSupported, setDetectorSupported] = useState(true);
  const [manualCode, setManualCode] = useState('');
  const [lastAutoCode, setLastAutoCode] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;

    let stream: MediaStream | null = null;
    let intervalId: ReturnType<typeof setInterval> | null = null;
    let cancelled = false;

    const startCamera = async () => {
      setCameraError(null);
      setLastAutoCode(null);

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
            if (!videoRef.current || videoRef.current.readyState < 2 || isProcessingRef.current) {
              return;
            }
            try {
              const results = await detector.detect(videoRef.current);
              const raw = results.find((r) => r.rawValue)?.rawValue?.trim();
              if (!raw) return;

              const now = Date.now();
              const lastTime = cooldownMapRef.current.get(raw) ?? 0;
              if (now - lastTime < 2200) return;

              cooldownMapRef.current.set(raw, now);
              isProcessingRef.current = true;
              setLastAutoCode(raw);
              playPosBeep();
              await onDetectedRef.current(raw);
            } catch {
              // Ignore transient frame decode errors
            } finally {
              isProcessingRef.current = false;
            }
          }, 200);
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
  }, [open]);

  if (!open) return null;

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = manualCode.trim();
    if (!trimmed) return;
    playPosBeep();
    await onDetectedRef.current(trimmed);
    setManualCode('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
      <div className="w-full max-w-lg space-y-4 rounded-2xl bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Camera className="h-5 w-5 text-orange-500" />
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Auto Real-Time Scanner (Barcode & QR Code)
              </h3>
              <p className="text-[11px] text-slate-500">
                Hands-free: hold any barcode or QR code in front of the webcam — adds automatically to checkout
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close camera scanner"
            onClick={onClose}
            className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200"
          >
            Done
          </button>
        </div>

        {/* Live Camera Preview */}
        <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-950">
          <video ref={videoRef} playsInline muted className="h-56 w-full object-cover" />
          {cameraActive && (
            <>
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="h-32 w-56 rounded-xl border-2 border-emerald-400/90 shadow-[0_0_0_9999px_rgba(0,0,0,0.28)]" />
              </div>
              <div className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-600/90 px-2.5 py-1 text-[10px] font-bold text-white">
                <span className="h-2 w-2 animate-pulse rounded-full bg-white" />
                AUTO-SCANNING LIVE
              </div>
            </>
          )}
          {!cameraActive && (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center text-xs text-slate-300">
              <CameraOff className="mb-2 h-7 w-7 text-slate-400" />
              <span>{cameraError ?? 'Starting camera...'}</span>
            </div>
          )}
        </div>

        {(lastAutoCode || lastScanStatus) && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>{lastScanStatus ?? `Detected code: ${lastAutoCode}`}</span>
          </div>
        )}

        {cameraActive && !detectorSupported && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] text-amber-800">
            Live camera is open, but automatic BarcodeDetector is not supported in this browser.
            Use Chrome or Edge for hands-free webcam decoding, or type the code below.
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
                  playPosBeep();
                  onDetectedRef.current(p.barcode);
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
