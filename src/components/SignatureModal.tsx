import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Eraser, FileDown, PenLine, X } from 'lucide-react';

interface SignatureModalProps {
  isOpen: boolean;
  targetTitle: string;
  signerName: string;
  signerSub: string;
  existingSignature: string | null;
  submitLabel: string;
  onClose: () => void;
  onConfirm: (signatureDataUrl: string) => void;
}

export const SignatureModal: React.FC<SignatureModalProps> = ({
  isOpen,
  targetTitle,
  signerName,
  signerSub,
  existingSignature,
  submitLabel,
  onClose,
  onConfirm,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const [hasStrokes, setHasStrokes] = useState(false);
  const [penColor, setPenColor] = useState<'#0f172a' | '#1e3a8a'>('#0f172a');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const resetCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasStrokes(false);
    setErrorMsg(null);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg(null);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (existingSignature) {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        setHasStrokes(true);
      };
      img.src = existingSignature;
    } else {
      setHasStrokes(false);
    }
  }, [isOpen, existingSignature]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const getCoordinates = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    const point = getCoordinates(e);
    isDrawingRef.current = true;
    lastPointRef.current = point;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = penColor;
      ctx.beginPath();
      ctx.arc(point.x, point.y, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    setHasStrokes(true);
    setErrorMsg(null);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !lastPointRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const current = getCoordinates(e);
    const prev = lastPointRef.current;

    ctx.strokeStyle = penColor;
    ctx.lineWidth = 3.4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.beginPath();
    ctx.moveTo(prev.x, prev.y);
    ctx.lineTo(current.x, current.y);
    ctx.stroke();

    lastPointRef.current = current;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (canvasRef.current?.hasPointerCapture(e.pointerId)) {
      canvasRef.current.releasePointerCapture(e.pointerId);
    }
    isDrawingRef.current = false;
    lastPointRef.current = null;
  };

  const handleSubmit = () => {
    if (!hasStrokes) {
      setErrorMsg('Silakan bubuhkan tanda tangan pada kotak di atas terlebih dahulu.');
      return;
    }
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    onConfirm(dataUrl);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="signature-modal-title"
    >
      <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-4">
          <div>
            <h2 id="signature-modal-title" className="text-base font-semibold text-slate-900">
              {targetTitle}
            </h2>
            <p className="mt-0.5 text-xs text-slate-600">
              {signerName} <span aria-hidden="true">·</span>{' '}
              <span className="font-mono-tabular">{signerSub}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup jendela tanda tangan"
            className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="px-6 py-5">
          <div className="mb-3 flex items-center justify-between gap-3">
            <span className="flex items-center gap-1.5 text-xs font-medium text-slate-700">
              <PenLine className="h-3.5 w-3.5 text-slate-500" />
              Goreskan tanda tangan di area kotak
            </span>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500">Tinta:</span>
              <button
                type="button"
                onClick={() => setPenColor('#0f172a')}
                aria-label="Tinta Hitam"
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  penColor === '#0f172a'
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Hitam
              </button>
              <button
                type="button"
                onClick={() => setPenColor('#1e3a8a')}
                aria-label="Tinta Biru"
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  penColor === '#1e3a8a'
                    ? 'bg-blue-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Biru
              </button>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-lg border border-dashed border-slate-300 bg-slate-50/70">
            <canvas
              ref={canvasRef}
              width={640}
              height={260}
              data-testid="signature-canvas"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="h-48 w-full cursor-crosshair touch-none bg-transparent"
            />
            {!hasStrokes && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <span className="text-xs text-slate-400">Tanda tangan di sini</span>
              </div>
            )}
            <div className="pointer-events-none absolute right-6 bottom-5 left-6 border-b border-slate-200" />
          </div>

          {errorMsg && (
            <p role="alert" className="mt-2.5 text-xs font-medium text-red-600">
              {errorMsg}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-6 py-3.5 rounded-b-xl">
          <button
            type="button"
            onClick={resetCanvas}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0"
          >
            <Eraser className="h-3.5 w-3.5" />
            Hapus TTD
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              <FileDown className="h-3.5 w-3.5" />
              {submitLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
