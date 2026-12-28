import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { EXPERIENCE_COPY } from '../../config/storyConfig';

interface OpeningSceneProps {
  onEnter: () => void;
  reducedMotion: boolean;
}

export function OpeningScene({ onEnter, reducedMotion }: OpeningSceneProps) {
  const scopeRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (reducedMotion || !scopeRef.current) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.fromTo(
        '.opening-greeting',
        { opacity: 0, y: 22, scale: 0.98 },
        { opacity: 1, y: 0, scale: 1, duration: 1.0 }
      )
        .fromTo(
          '.opening-rule',
          { scaleX: 0, opacity: 0 },
          { scaleX: 1, opacity: 1, duration: 0.7 },
          '-=0.45'
        )
        .fromTo(
          '.opening-sub',
          { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: 0.85 },
          '-=0.35'
        )
        .fromTo(
          '.opening-cta',
          { opacity: 0, y: 14, scale: 0.97 },
          { opacity: 1, y: 0, scale: 1, duration: 0.75 },
          '-=0.35'
        );
    }, scopeRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      ref={scopeRef}
      aria-label="Opening"
      className="relative flex min-h-dvh w-full flex-col items-center justify-center px-6 py-20 text-center"
    >
      {/* Subtle volumetric light rays behind the opening */}
      <div
        aria-hidden="true"
        className="light-rays-beam pointer-events-none absolute left-1/2 top-1/2 h-[380px] w-[380px] -translate-x-1/2 -translate-y-1/2 sm:h-[580px] sm:w-[580px]"
      />

      <div className="relative z-20 mx-auto flex max-w-2xl flex-col items-center">
        <h1 className="opening-greeting font-display text-gold-gradient text-[clamp(2.85rem,7.8vw,5.4rem)] font-semibold leading-[1.06] tracking-[-0.015em] text-balance drop-shadow-[0_0_36px_rgba(255,215,0,0.28)]">
          {EXPERIENCE_COPY.opening.greeting}
        </h1>

        <div
          aria-hidden="true"
          className="opening-rule gold-hairline my-7 h-px w-28 origin-center"
        />

        <p className="opening-sub font-display text-[clamp(1.45rem,3.6vw,2.25rem)] font-normal italic leading-[1.32] text-[#FFF1DC] text-balance">
          {EXPERIENCE_COPY.opening.subtitle}
        </p>

        <div className="opening-cta mt-12">
          <button
            type="button"
            onClick={onEnter}
            className="gold-glow-btn inline-flex min-h-13 cursor-pointer items-center justify-center rounded-full px-10 py-3.5 text-base font-semibold tracking-[0.06em] text-[#FFF6DC] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD700]/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D0408]"
          >
            {EXPERIENCE_COPY.opening.ctaLabel}
          </button>
        </div>
      </div>
    </section>
  );
}
