import { useEffect, useRef } from 'react';
import { drawWeapon } from '../graphics/weaponRenderer';
import { ForgedWeapon } from '../types/game';

interface WeaponCanvasProps {
  weapon: ForgedWeapon;
  className?: string;
  height?: number;
  angle?: number;
  polishProgress?: number;
  forgeShapeProgress?: number;
  heatGlow?: number;
  showAura?: boolean;
  interactiveLight?: boolean;
}

export function WeaponCanvas({
  weapon,
  className = '',
  height = 220,
  angle = -0.06,
  polishProgress = 1,
  forgeShapeProgress = 1,
  heatGlow = 0,
  showAura = true,
  interactiveLight = true,
}: WeaponCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number; active: boolean }>({ x: 0, active: false });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const start = performance.now();

    const resize = () => {
      // transform: scale(...) アニメーション中の歪みを避けるため clientWidth/clientHeight を基準にする
      const w = Math.max(1, canvas.clientWidth);
      const h = Math.max(1, canvas.clientHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    ro?.observe(canvas);

    const render = (now: number) => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (w > 0 && h > 0) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const expectedW = Math.floor(w * dpr);
        const expectedH = Math.floor(h * dpr);
        if (Math.abs(canvas.width - expectedW) > 2 || Math.abs(canvas.height - expectedH) > 2) {
          canvas.width = Math.max(1, expectedW);
          canvas.height = Math.max(1, expectedH);
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }

        ctx.clearRect(0, 0, w, h);
        const t = Math.max(0, (now - start) / 1000);
        const lightX = pointerRef.current.active
          ? pointerRef.current.x
          : Math.sin(t * 1.15) * 0.72;
        const length = Math.min(w * 0.76, h * 2.55, 600);

        drawWeapon(ctx, weapon, {
          cx: w * 0.5,
          cy: h * 0.52,
          length,
          angle,
          time: t,
          lightX,
          polishProgress,
          forgeShapeProgress,
          heatGlow,
          showAura,
        });
      }
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(rafId);
      ro?.disconnect();
      window.removeEventListener('resize', resize);
    };
  }, [weapon, angle, polishProgress, forgeShapeProgress, heatGlow, showAura]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{ width: '100%', height: `${height}px`, display: 'block', touchAction: 'none' }}
      onPointerMove={(e) => {
        if (!interactiveLight) return;
        const rect = e.currentTarget.getBoundingClientRect();
        pointerRef.current = {
          x: ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1,
          active: true,
        };
      }}
      onPointerLeave={() => {
        pointerRef.current.active = false;
      }}
    />
  );
}
