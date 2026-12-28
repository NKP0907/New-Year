import { useEffect, useRef, useState } from 'react';
import { detectPerformanceTier } from '../utils/fireworksMath';

interface CursorGlowProps {
  reducedMotion: boolean;
}

/**
 * Subtle warm golden spotlight that follows the desktop cursor smoothly.
 * Automatically disabled on touch devices, low-tier hardware, and reduced-motion mode.
 * Only runs requestAnimationFrame while converging toward the pointer.
 */
export function CursorGlow({ reducedMotion }: CursorGlowProps) {
  const glowRef = useRef<HTMLDivElement | null>(null);
  const [enabled, setEnabled] = useState<boolean>(false);

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') {
      setEnabled(false);
      return;
    }
    const finePointer = Boolean(window.matchMedia?.('(pointer: fine)').matches);
    const nav = navigator as Navigator & { deviceMemory?: number };
    const tier = detectPerformanceTier(window.innerWidth, nav.hardwareConcurrency, nav.deviceMemory);
    setEnabled(finePointer && tier !== 'low');
  }, [reducedMotion]);

  useEffect(() => {
    if (!enabled || reducedMotion || typeof window === 'undefined') return;

    const el = glowRef.current;
    if (!el) return;

    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let curX = targetX;
    let curY = targetY;
    let visible = false;
    let rafId = 0;

    const animate = () => {
      if (document.hidden) {
        rafId = 0;
        return;
      }
      const dx = targetX - curX;
      const dy = targetY - curY;
      curX += dx * 0.14;
      curY += dy * 0.14;
      el.style.transform = `translate3d(${(curX - 160).toFixed(1)}px, ${(curY - 160).toFixed(1)}px, 0)`;

      if (Math.hypot(targetX - curX, targetY - curY) > 0.4) {
        rafId = window.requestAnimationFrame(animate);
      } else {
        curX = targetX;
        curY = targetY;
        el.style.transform = `translate3d(${(curX - 160).toFixed(1)}px, ${(curY - 160).toFixed(1)}px, 0)`;
        rafId = 0;
      }
    };

    const scheduleFrame = () => {
      if (!rafId && !document.hidden) {
        rafId = window.requestAnimationFrame(animate);
      }
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      targetX = event.clientX;
      targetY = event.clientY;
      if (!visible) {
        visible = true;
        el.style.opacity = '1';
      }
      scheduleFrame();
    };

    const onLeave = () => {
      visible = false;
      el.style.opacity = '0';
    };

    const onVisibilityChange = () => {
      if (document.hidden && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [enabled, reducedMotion]);

  if (!enabled || reducedMotion) return null;

  return (
    <div
      ref={glowRef}
      aria-hidden="true"
      style={{ opacity: 0 }}
      className="pointer-events-none fixed left-0 top-0 z-10 h-[320px] w-[320px] rounded-full bg-[radial-gradient(circle,rgba(255,186,78,0.1)_0%,rgba(244,151,169,0.045)_38%,transparent_72%)] transition-opacity duration-500 will-change-transform"
    />
  );
}
