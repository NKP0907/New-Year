import { useEffect, useRef } from 'react';

interface CursorGlowProps {
  reducedMotion: boolean;
}

/**
 * Subtle warm golden spotlight that follows the desktop cursor smoothly.
 * Automatically disabled on touch devices and when prefers-reduced-motion is enabled.
 */
export function CursorGlow({ reducedMotion }: CursorGlowProps) {
  const glowRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') return;
    if (!window.matchMedia || !window.matchMedia('(pointer: fine)').matches) return;

    const el = glowRef.current;
    if (!el) return;

    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let curX = targetX;
    let curY = targetY;
    let visible = false;
    let rafId = 0;

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      targetX = event.clientX;
      targetY = event.clientY;
      if (!visible) {
        visible = true;
        el.style.opacity = '1';
      }
    };

    const onLeave = () => {
      visible = false;
      el.style.opacity = '0';
    };

    const animate = () => {
      curX += (targetX - curX) * 0.14;
      curY += (targetY - curY) * 0.14;
      el.style.transform = `translate3d(${(curX - 160).toFixed(1)}px, ${(curY - 160).toFixed(1)}px, 0)`;
      rafId = window.requestAnimationFrame(animate);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, [reducedMotion]);

  if (reducedMotion) return null;

  return (
    <div
      ref={glowRef}
      aria-hidden="true"
      style={{ opacity: 0 }}
      className="pointer-events-none fixed left-0 top-0 z-10 h-[320px] w-[320px] rounded-full bg-[radial-gradient(circle,rgba(255,215,0,0.09)_0%,rgba(232,164,179,0.03)_36%,transparent_70%)] transition-opacity duration-500 will-change-transform"
    />
  );
}
