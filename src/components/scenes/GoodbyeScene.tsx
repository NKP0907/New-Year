import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { EXPERIENCE_COPY } from '../../config/storyConfig';

interface GoodbyeSceneProps {
  onReplay: () => void;
  reducedMotion: boolean;
}

const LINES = EXPERIENCE_COPY.goodbye.lines;
const LINE_INTERVAL_MS = 1900;

export function GoodbyeScene({ onReplay, reducedMotion }: GoodbyeSceneProps) {
  const [visibleCount, setVisibleCount] = useState<number>(reducedMotion ? LINES.length : 1);

  useEffect(() => {
    if (reducedMotion) {
      setVisibleCount(LINES.length);
      return;
    }

    const timers: number[] = [];
    for (let i = 1; i < LINES.length; i++) {
      timers.push(
        window.setTimeout(() => {
          setVisibleCount((prev) => Math.max(prev, i + 1));
        }, i * LINE_INTERVAL_MS)
      );
    }
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [reducedMotion]);

  const allShown = visibleCount >= LINES.length;

  return (
    <section
      aria-label="Goodbye"
      className="relative flex min-h-dvh w-full flex-col items-center justify-center px-5 pb-24 pt-16 text-center sm:px-6 sm:pb-28 sm:pt-24"
    >
      {/* Dim quiet overlay to softly darken the background */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-10 bg-[#060204]/82"
      />

      <div className="relative z-20 mx-auto flex w-full max-w-2xl flex-col items-center space-y-3 sm:space-y-5">
        {LINES.map((line, idx) => {
          const isShown = idx < visibleCount;
          const isHeading = idx === 0;
          const isLastLine = idx === LINES.length - 1;
          const isWithoutMe = idx === LINES.length - 2;

          return (
            <motion.p
              key={line}
              initial={reducedMotion ? false : { opacity: 0, y: 12 }}
              animate={isShown ? { opacity: isHeading ? 0.72 : 1, y: 0 } : { opacity: 0, y: 12 }}
              transition={{ duration: reducedMotion ? 0 : 1.15, ease: [0.16, 1, 0.3, 1] }}
              className={
                isHeading
                  ? 'num-lining text-[11px] tracking-[0.26em] uppercase text-[#C9B3A9] sm:text-xs'
                  : isLastLine
                  ? 'font-display pt-1 text-[clamp(1.68rem,5.4vw,3rem)] font-medium italic text-[#F8EDE7] text-balance'
                  : isWithoutMe
                  ? 'font-display pt-0.5 text-[clamp(1.16rem,3.7vw,1.88rem)] italic text-[#E7CFC4] text-balance'
                  : 'font-display text-[clamp(1.02rem,3.3vw,1.62rem)] font-normal leading-[1.38] text-[#EFE3DC]/92 text-balance sm:leading-[1.5]'
              }
            >
              {line}
            </motion.p>
          );
        })}

        <motion.div
          initial={reducedMotion ? false : { opacity: 0 }}
          animate={allShown ? { opacity: 1 } : { opacity: 0 }}
          transition={{ duration: reducedMotion ? 0 : 1.1, delay: reducedMotion ? 0 : 0.4 }}
          className={`pt-4 sm:pt-7 ${allShown ? 'pointer-events-auto' : 'pointer-events-none'}`}
        >
          <button
            type="button"
            onClick={onReplay}
            className="subtle-glass inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full px-7 py-2.5 text-sm font-medium tracking-[0.03em] text-[#E6D6CE] transition-colors hover:border-[#FFD700]/35 hover:text-[#FFF8F0] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD700]/60 sm:min-h-12 sm:px-8 sm:py-3"
          >
            {EXPERIENCE_COPY.goodbye.replayLabel}
          </button>
        </motion.div>
      </div>
    </section>
  );
}
