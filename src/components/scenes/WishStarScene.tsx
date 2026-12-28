import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { EXPERIENCE_COPY } from '../../config/storyConfig';

interface WishStarSceneProps {
  onStarTap: () => void;
  onNext: () => void;
  reducedMotion: boolean;
}

export function WishStarScene({
  onStarTap,
  onNext,
  reducedMotion,
}: WishStarSceneProps) {
  const [wished, setWished] = useState<boolean>(false);
  const [revealedLines, setRevealedLines] = useState<number>(0);

  const handleTapStar = () => {
    if (!wished) {
      setWished(true);
    }
    onStarTap();
  };

  useEffect(() => {
    if (!wished) return;
    if (reducedMotion) {
      setRevealedLines(EXPERIENCE_COPY.wishStar.messages.length);
      return;
    }

    const timers: number[] = [];
    EXPERIENCE_COPY.wishStar.messages.forEach((_, idx) => {
      timers.push(
        window.setTimeout(() => {
          setRevealedLines((prev) => Math.max(prev, idx + 1));
        }, 380 + idx * 780)
      );
    });
    return () => {
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [reducedMotion, wished]);

  const allShown = revealedLines >= EXPERIENCE_COPY.wishStar.messages.length;

  return (
    <section
      aria-label="Make a Wish"
      className="relative flex min-h-dvh w-full flex-col items-center justify-center px-6 py-24 text-center"
    >
      <div className="relative z-20 mx-auto flex max-w-xl flex-col items-center">
        <p className="font-display text-[clamp(1.9rem,4.5vw,3rem)] font-medium leading-[1.2] text-white text-balance">
          {EXPERIENCE_COPY.wishStar.prompt}
        </p>

        {/* Interactive glowing golden star */}
        <motion.button
          type="button"
          onClick={handleTapStar}
          aria-label="Tap the glowing star to make a wish"
          whileHover={reducedMotion ? undefined : { scale: 1.09 }}
          whileTap={reducedMotion ? undefined : { scale: 0.94 }}
          className="relative my-11 flex h-28 w-28 cursor-pointer items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD700]/80"
        >
          <span
            aria-hidden="true"
            className="animate-diya pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(255,186,78,0.48)_0%,rgba(244,151,169,0.16)_48%,transparent_74%)] blur-md"
          />
          <svg
            aria-hidden="true"
            viewBox="0 0 64 64"
            className="relative z-10 h-16 w-16 drop-shadow-[0_0_24px_rgba(255,196,72,0.92)]"
          >
            <defs>
              <linearGradient id="wishStarGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FFF8E6" />
                <stop offset="45%" stopColor="#FFD700" />
                <stop offset="100%" stopColor="#F08A4B" />
              </linearGradient>
            </defs>
            <path
              d="M32 3 Q36 28 61 32 Q36 36 32 61 Q28 36 3 32 Q28 28 32 3 Z"
              fill="url(#wishStarGrad)"
            />
          </svg>
        </motion.button>

        {!wished ? (
          <p className="text-sm tracking-[0.1em] text-[#FFD98A]">
            {EXPERIENCE_COPY.wishStar.starHint}
          </p>
        ) : (
          <div className="space-y-3.5" aria-live="polite">
            {EXPERIENCE_COPY.wishStar.messages.map((line, idx) => (
              <motion.p
                key={line}
                initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                animate={
                  idx < revealedLines
                    ? { opacity: 1, y: 0 }
                    : { opacity: 0, y: 12 }
                }
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                className="font-display text-[clamp(1.55rem,4vw,2.25rem)] font-medium text-[#FFF3DA]"
              >
                {line}
              </motion.p>
            ))}

            {allShown && (
              <motion.div
                initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65 }}
                className="pt-7"
              >
                <button
                  type="button"
                  onClick={onNext}
                  className="gold-glow-btn inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full px-8 py-3 text-base font-medium tracking-[0.04em] text-[#FFF6DC] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD700]/80"
                >
                  <span>{EXPERIENCE_COPY.wishStar.nextLabel}</span>
                  <ArrowRight className="h-4 w-4 text-[#FFD700]" aria-hidden="true" />
                </button>
              </motion.div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
