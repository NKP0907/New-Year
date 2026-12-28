import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { EXPERIENCE_COPY } from '../../config/storyConfig';

interface PetalsSceneProps {
  onNext: () => void;
  reducedMotion: boolean;
}

const FLOATING_PETALS: ReadonlyArray<{
  left: string;
  size: number;
  delay: number;
  duration: number;
  color: string;
  opacity: number;
}> = [
  { left: '12%', size: 12, delay: 0, duration: 13, color: '#F497A9', opacity: 0.42 },
  { left: '28%', size: 9, delay: 2.6, duration: 15, color: '#FFAB4A', opacity: 0.34 },
  { left: '46%', size: 11, delay: 5.1, duration: 14, color: '#E88A9E', opacity: 0.32 },
  { left: '66%', size: 10, delay: 1.4, duration: 16, color: '#FFD066', opacity: 0.3 },
  { left: '82%', size: 13, delay: 3.8, duration: 13.5, color: '#F497A9', opacity: 0.38 },
  { left: '91%', size: 8, delay: 6.4, duration: 15.5, color: '#F49B33', opacity: 0.28 },
];

export function PetalsScene({ onNext, reducedMotion }: PetalsSceneProps) {
  const [showLine, setShowLine] = useState<boolean>(reducedMotion);
  const [showContinue, setShowContinue] = useState<boolean>(reducedMotion);

  useEffect(() => {
    if (reducedMotion) {
      setShowLine(true);
      setShowContinue(true);
      return;
    }

    const lineTimer = window.setTimeout(() => {
      setShowLine(true);
    }, 3200);

    const continueTimer = window.setTimeout(() => {
      setShowContinue(true);
    }, 6200);

    return () => {
      window.clearTimeout(lineTimer);
      window.clearTimeout(continueTimer);
    };
  }, [reducedMotion]);

  return (
    <section
      aria-label="Just Us"
      className="relative flex min-h-dvh w-full flex-col items-center justify-center overflow-hidden px-6 py-24 text-center"
    >
      {/* Subtle soft foreground petals (warm rose & marigold only) */}
      {!reducedMotion && (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-10 overflow-hidden">
          {FLOATING_PETALS.map((petal, idx) => (
            <motion.span
              key={idx}
              style={{
                left: petal.left,
                top: -28,
                width: petal.size,
                height: petal.size * 1.55,
                backgroundColor: petal.color,
                opacity: petal.opacity,
              }}
              animate={{
                y: ['0vh', '112vh'],
                x: [0, idx % 2 === 0 ? 28 : -28, idx % 2 === 0 ? -12 : 16],
                rotate: [0, idx % 2 === 0 ? 180 : -180, idx % 2 === 0 ? 320 : -320],
              }}
              transition={{
                duration: petal.duration,
                delay: petal.delay,
                repeat: Infinity,
                ease: 'linear',
              }}
              className="pointer-events-none absolute rounded-full blur-[0.4px]"
            />
          ))}
        </div>
      )}

      {/* Calm full-screen tap target (never auto-advances) */}
      <button
        type="button"
        onClick={onNext}
        aria-label="Continue to next scene"
        className="relative z-20 flex min-h-[70dvh] w-full max-w-2xl cursor-pointer flex-col items-center justify-center border-0 bg-transparent p-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD700]/50"
      >
        <div
          aria-hidden="true"
          className="animate-diya pointer-events-none absolute left-1/2 top-1/2 h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,184,72,0.18)_0%,rgba(244,151,169,0.08)_46%,transparent_74%)] blur-2xl"
        />

        <motion.p
          initial={reducedMotion ? false : { opacity: 0, y: 12 }}
          animate={showLine ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
          transition={{ duration: reducedMotion ? 0 : 1.4, ease: [0.16, 1, 0.3, 1] }}
          className="font-display relative z-10 text-[clamp(2rem,6vw,3.4rem)] font-medium leading-[1.24] text-[#FFF3DA] text-balance drop-shadow-[0_0_28px_rgba(255,184,72,0.26)]"
        >
          {EXPERIENCE_COPY.petals.line}
        </motion.p>
      </button>

      <motion.span
        initial={reducedMotion ? false : { opacity: 0 }}
        animate={showContinue ? { opacity: 0.72 } : { opacity: 0 }}
        transition={{ duration: reducedMotion ? 0 : 1.1 }}
        className="pointer-events-none fixed inset-x-0 bottom-20 z-20 text-xs tracking-[0.2em] text-[#E6CEC4]"
      >
        {EXPERIENCE_COPY.petals.continueHint}
      </motion.span>
    </section>
  );
}
