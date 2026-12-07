import { useEffect, useRef } from 'react';
import type { ThemeId } from '../config/partyConfig';

interface ConfettiCanvasProps {
  theme: ThemeId;
  active?: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  rotationSpeed: number;
  color: string;
  alpha: number;
  shape: 'rect' | 'dot';
}

const THEME_PALETTES: Record<ThemeId, string[]> = {
  FESTIVE_POP: ['#E5C17B', '#F8F4EC', '#D46A84', '#B98C47', '#F2D9A2'],
  WARM_EDITORIAL: ['#1A4D3E', '#B64829', '#C9974F', '#2E6B58', '#DF8E67'],
};

/**
 * 진입 시 1회성 경쾌한 컨페티 버스트를 재생하는 경량 Canvas 컴포넌트입니다.
 * prefers-reduced-motion: reduce 환경에서는 애니메이션을 실행하지 않습니다.
 */
export function ConfettiCanvas({ theme, active = true }: ConfettiCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active || typeof window === 'undefined') return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reducedMotion.matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = canvas.clientWidth || 430;
    const height = canvas.clientHeight || 420;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    const palette = THEME_PALETTES[theme];
    const count = 42;
    const particles: Particle[] = Array.from({ length: count }, (_, idx) => {
      const fromLeft = idx % 2 === 0;
      const spreadX = (Math.random() - 0.5) * 3.4;
      return {
        x: fromLeft ? width * 0.25 + Math.random() * 40 : width * 0.75 - Math.random() * 40,
        y: 36 + Math.random() * 24,
        vx: spreadX + (fromLeft ? 0.6 : -0.6),
        vy: -2.2 - Math.random() * 2.8,
        size: 4 + Math.random() * 4.5,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.14,
        color: palette[idx % palette.length],
        alpha: 0.92,
        shape: idx % 3 === 0 ? 'dot' : 'rect',
      };
    });

    let rafId = 0;
    let frame = 0;
    const maxFrames = 170;

    const render = () => {
      frame += 1;
      ctx.clearRect(0, 0, width, height);

      let anyVisible = false;
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.065;
        p.vx *= 0.992;
        p.rotation += p.rotationSpeed;

        if (frame > 100) {
          p.alpha = Math.max(0, p.alpha - 0.018);
        }

        if (p.alpha > 0.01 && p.y < height + 16) {
          anyVisible = true;
          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.fillStyle = p.color;

          if (p.shape === 'dot') {
            ctx.beginPath();
            ctx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillRect(-p.size * 0.5, -p.size * 0.3, p.size, p.size * 0.55);
          }
          ctx.restore();
        }
      }

      if (anyVisible && frame < maxFrames) {
        rafId = window.requestAnimationFrame(render);
      } else {
        ctx.clearRect(0, 0, width, height);
      }
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [theme, active]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 h-[420px] w-full"
    />
  );
}
