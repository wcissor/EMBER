// Fine monochrome grain, a new pattern each frame (seeded by the frame number), drawn last, after the glass.
// Light and dark specks in normal blending (not overlay), so the grain is about as strong on the maroon field as on
// the light canvas: overlay would make it about five times stronger on maroon.
import React, {useLayoutEffect, useRef} from 'react';

/** `w` × `h`: the frame it covers (the films before v9 are square). */
export const Grain: React.FC<{f: number; amount: number; w?: number; h?: number}> = ({f, amount, w = 1080, h = 1080}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const c = ref.current;
    const ctx = c?.getContext('2d');
    if (!c || !ctx) return;
    const img = ctx.createImageData(c.width, c.height);
    let s = (Math.imul(f + 1, 2654435761) ^ 0x9e3779b9) >>> 0 || 1;
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      s ^= s << 13;
      s >>>= 0;
      s ^= s >>> 17;
      s ^= s << 5;
      s >>>= 0;
      const v = (s & 255) + ((s >>> 8) & 255) - 255; // triangular, −255…255
      const g = v > 0 ? 255 : 0;
      d[i] = g;
      d[i + 1] = g;
      d[i + 2] = g;
      d[i + 3] = v > 0 ? v : -v;
    }
    ctx.putImageData(img, 0, 0);
  }, [f]);
  if (amount <= 0) return null;
  return (
    <canvas
      ref={ref}
      width={w / 2}
      height={h / 2}
      style={{position: 'absolute', left: 0, top: 0, width: w, height: h, opacity: amount, pointerEvents: 'none'}}
    />
  );
};
