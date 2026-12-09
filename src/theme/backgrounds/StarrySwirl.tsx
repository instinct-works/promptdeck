import { useEffect, useRef } from 'react';
import type { Palette } from '../../core/types';

type Star = { x: number; y: number; r: number; p: number };
type Particle = { x: number; y: number };

/** Low-resolution flow field at half scale, 30 fps max, transparent so the CSS sky shows through. */
export default function StarrySwirl({ palette }: { palette: Palette }) {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let w = 0;
    let h = 0;
    const resize = () => {
      w = Math.max(1, Math.floor(window.innerWidth * 0.5));
      h = Math.max(1, Math.floor(window.innerHeight * 0.5));
      canvas.width = w;
      canvas.height = h;
    };
    resize();
    window.addEventListener('resize', resize);

    const stars: Star[] = Array.from({ length: 54 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.4 + Math.random() * 0.9,
      p: Math.random() * Math.PI * 2,
    }));
    const parts: Particle[] = Array.from({ length: 90 }, () => ({ x: Math.random() * w, y: Math.random() * h }));

    let raf = 0;
    let last = 0;
    let t = 0;
    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      if (now - last < 33) return;
      last = now;
      t += 0.012;
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0,0,0,0.05)';
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'source-over';
      ctx.lineWidth = 0.6;
      ctx.strokeStyle = `rgba(244,211,94,0.10)`;
      for (const p of parts) {
        const angle = (Math.sin((p.x + t * 40) / 55) + Math.cos((p.y - t * 26) / 70)) * Math.PI;
        const nx = p.x + Math.cos(angle) * 0.9;
        const ny = p.y + Math.sin(angle) * 0.9;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(nx, ny);
        ctx.stroke();
        p.x = nx;
        p.y = ny;
        if (p.x < 0 || p.x > w || p.y < 0 || p.y > h) {
          p.x = Math.random() * w;
          p.y = Math.random() * h;
        }
      }
      for (const s of stars) {
        const tw = 0.5 + 0.5 * Math.sin(t * 2.2 + s.p);
        ctx.fillStyle = `rgba(244,211,94,${0.2 + 0.6 * tw})`;
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * h, s.r * (0.7 + tw * 0.9), 0, Math.PI * 2);
        ctx.fill();
      }
    };
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [palette]);

  return <canvas ref={ref} className="bg-canvas" />;
}
