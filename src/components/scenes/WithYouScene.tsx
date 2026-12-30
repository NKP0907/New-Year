import { motion } from 'framer-motion';
import { EXPERIENCE_COPY } from '../../config/storyConfig';

interface WithYouSceneProps {
  onContinue: () => void;
  reducedMotion: boolean;
}

export function WithYouScene({ onContinue, reducedMotion }: WithYouSceneProps) {
  return (
    <section
      aria-label="With You"
      className="relative flex min-h-dvh w-full flex-col items-center justify-center px-6 py-24 text-center"
    >
      <div
        aria-hidden="true"
        className="animate-diya pointer-events-none absolute left-1/2 top-1/2 h-[360px] w-[360px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,184,72,0.26)_0%,rgba(244,151,169,0.1)_46%,transparent_72%)] blur-2xl sm:h-[460px] sm:w-[460px]"
      />

      <div className="relative z-20 mx-auto flex w-full max-w-2xl flex-col items-center">
        <motion.h1
          initial={reducedMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.95, ease: [0.16, 1, 0.3, 1] }}
          className="font-display text-gold-gradient text-[clamp(2.4rem,7.8vw,4.6rem)] font-semibold leading-[1.12] text-balance drop-shadow-[0_0_38px_rgba(255,184,72,0.3)]"
        >
          {EXPERIENCE_COPY.withYou.line}
        </motion.h1>

        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.85, delay: reducedMotion ? 0 : 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="mt-12"
        >
          <button
            type="button"
            onClick={onContinue}
            className="gold-glow-btn inline-flex min-h-13 cursor-pointer items-center justify-center rounded-full px-10 py-3.5 text-base font-semibold tracking-[0.04em] text-[#FFF6DC] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD700]/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D0408]"
          >
            {EXPERIENCE_COPY.withYou.continueLabel}
          </button>
        </motion.div>
      </div>
    </section>
  );
}
