import { motion } from 'framer-motion';
import { EXPERIENCE_COPY } from '../../config/storyConfig';

interface GoodbyeSceneProps {
  onReplay: () => void;
  reducedMotion: boolean;
}

export function GoodbyeScene({ onReplay, reducedMotion }: GoodbyeSceneProps) {
  return (
    <section
      aria-label="Goodbye"
      className="relative flex min-h-dvh w-full flex-col items-center justify-center px-6 py-24 text-center"
    >
      {/* Dim quiet overlay to softly darken the background */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-10 bg-[#070204]/78"
      />

      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reducedMotion ? 0 : 1.3, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-20 mx-auto flex w-full max-w-xl flex-col items-center"
      >
        <p className="font-display text-[clamp(1.6rem,4.8vw,2.45rem)] font-normal leading-[1.45] text-[#EDE2DC]/92 text-balance">
          {EXPERIENCE_COPY.goodbye.firstLine}
        </p>

        <p className="font-display mt-6 text-[clamp(1.6rem,4.8vw,2.45rem)] font-medium italic leading-[1.45] text-[#F6E9E2] text-balance">
          {EXPERIENCE_COPY.goodbye.secondLine}
        </p>

        <motion.div
          initial={reducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: reducedMotion ? 0 : 1.0, delay: reducedMotion ? 0 : 0.7 }}
          className="mt-14"
        >
          <button
            type="button"
            onClick={onReplay}
            className="subtle-glass inline-flex min-h-12 cursor-pointer items-center justify-center rounded-full px-8 py-3 text-sm font-medium tracking-[0.03em] text-[#E6D6CE] transition-colors hover:border-[#FFD700]/35 hover:text-[#FFF8F0] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD700]/60"
          >
            {EXPERIENCE_COPY.goodbye.replayLabel}
          </button>
        </motion.div>
      </motion.div>
    </section>
  );
}
