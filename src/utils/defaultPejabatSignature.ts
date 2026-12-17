export const DEFAULT_PEJABAT_SIGNATURE_URL =
  '/assets/aistudio/TTD_KOMPOL_RISMANTO__5__f0ffaecc.png';

export interface ResolvedSignatureImage {
  dataUrl: string;
  width: number;
  height: number;
}

export function resolveImageForPdf(src: string | null): Promise<ResolvedSignatureImage | null> {
  if (!src || typeof document === 'undefined') return Promise.resolve(null);

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const rawW = img.naturalWidth || 420;
        const rawH = img.naturalHeight || 200;
        const maxW = 420;
        const maxH = 220;
        const scale = Math.min(1, maxW / rawW, maxH / rawH);
        const width = Math.max(1, Math.round(rawW * scale));
        const height = Math.max(1, Math.round(rawH * scale));

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);

        // Ensure near-white pixels become transparent so overlapping signatures
        // never obscure text above or below in the exported PDF.
        const imgData = ctx.getImageData(0, 0, width, height);
        const data = imgData.data;
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          if (r > 240 && g > 240 && b > 240) {
            data[i + 3] = 0;
          }
        }
        ctx.putImageData(imgData, 0, 0);

        resolve({
          dataUrl: canvas.toDataURL('image/png'),
          width,
          height,
        });
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}
