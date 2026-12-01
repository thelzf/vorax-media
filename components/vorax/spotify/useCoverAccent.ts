import { useEffect, useState } from 'react';

// Sample the artwork separately so a CORS restriction never hides the displayed cover.
export function useCoverAccent(src?: string) {
  const [sample, setSample] = useState({ src: '', color: '' });
  useEffect(() => {
    if (!src) return;
    let active = true;
    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.onload = () => {
      if (!active) return;
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 24;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      try {
        ctx.drawImage(image, 0, 0, 24, 24);
        const data = ctx.getImageData(0, 0, 24, 24).data;
        const buckets = new Map<
          number,
          { count: number; r: number; g: number; b: number }
        >();
        for (let i = 0; i < data.length; i += 4) {
          const [r, g, b, a] = data.subarray(i, i + 4);
          if (a < 128) continue;
          const key = (r >> 5) * 64 + (g >> 5) * 8 + (b >> 5);
          const bin = buckets.get(key) ?? { count: 0, r: 0, g: 0, b: 0 };
          bin.count++;
          bin.r += r;
          bin.g += g;
          bin.b += b;
          buckets.set(key, bin);
        }
        const best = [...buckets.values()].sort((a, b) => b.count - a.count)[0];
        if (best)
          setSample({
            src,
            color:
              'rgb(' +
              [best.r, best.g, best.b]
                .map((n) => Math.round(n / best.count))
                .join(' ') +
              ')',
          });
      } catch {
        /* The neutral border remains available for restricted artwork. */
      }
    };
    image.src = src;
    return () => {
      active = false;
      image.onload = null;
    };
  }, [src]);
  return sample.src === src ? sample.color : undefined;
}
