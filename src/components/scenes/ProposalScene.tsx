import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { EXPERIENCE_COPY } from '../../config/storyConfig';

interface ProposalSceneProps {
  onAccept: () => void;
  reducedMotion: boolean;
}

const BURST_COLORS = ['#FFD700', '#FFAB4A', '#F497A9', '#FFF3DA', '#E05A6D'] as const;

export function ProposalScene({ onAccept, reducedMotion }: ProposalSceneProps) {
  const [showQuestion, setShowQuestion] = useState<boolean>(reducedMotion);
  const [accepted, setAccepted] = useState<boolean>(false);

  useEffect(() => {
    if (reducedMotion) {
      setShowQuestion(true);
      return;
    }
    const timer = window.setTimeout(() => {
      setShowQuestion(true);
    }, 1050);
    return () => window.clearTimeout(timer);
  }, [reducedMotion]);

  const handleAccept = () => {
    if (accepted) return;
    setAccepted(true);
    onAccept();
  };

  return (
    <section
      aria-label="One Question"
      className="relative flex min-h-dvh w-full flex-col items-center justify-center px-6 py-24 text-center"
    >
      {/* Single calm, warm diya-light glow source */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-1000 ${
          accepted
            ? 'h-[620px] w-[620px] bg-[radial-gradient(circle,rgba(255,206,96,0.42)_0%,rgba(244,151,169,0.22)_38%,transparent_72%)] blur-2xl'
            : 'animate-diya h-[360px] w-[360px] bg-[radial-gradient(circle,rgba(255,184,72,0.28)_0%,rgba(244,151,169,0.1)_46%,transparent_72%)] blur-2xl sm:h-[460px] sm:w-[460px]'
        }`}
      />

      {/* Celebratory soft gold + rose confetti burst when she taps Yes */}
      {accepted && !reducedMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
        >
          {Array.from({ length: 24 }, (_, idx) => {
            const angle = (Math.PI * 2 * idx) / 24 + (idx % 2) * 0.08;
            const dist = 110 + (idx % 4) * 42;
            return (
              <span
                key={idx}
                style={
                  {
                    backgroundColor: BURST_COLORS[idx % BURST_COLORS.length],
                    '--pop-x': `${(Math.cos(angle) * dist).toFixed(1)}px`,
                    '--pop-y': `${(Math.sin(angle) * dist).toFixed(1)}px`,
                  } as React.CSSProperties
                }
                className={`animate-balloon-pop absolute ${
                  idx % 2 === 0 ? 'h-3 w-1.5 rounded-[1px]' : 'h-2.5 w-2.5 rounded-full'
                }`}
              />
            );
          })}
        </div>
      )}

      <div className="relative z-20 mx-auto flex w-full max-w-xl flex-col items-center">
        <motion.p
          initial={reducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: accepted ? 0.55 : 0.92, y: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="font-display text-[clamp(1.35rem,4vw,1.95rem)] italic text-[#FFDDA0] text-balance"
        >
          {EXPERIENCE_COPY.proposal.leadLine}
        </motion.p>

        <div aria-hidden="true" className="gold-hairline my-7 h-px w-20" />

        {!accepted ? (
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 16 }}
            animate={showQuestion ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
            transition={{ duration: reducedMotion ? 0 : 0.95, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center"
          >
            <h1 className="font-display text-gold-gradient text-[clamp(2.35rem,8vw,4.35rem)] font-semibold leading-[1.12] text-balance drop-shadow-[0_0_38px_rgba(255,184,72,0.3)]">
              {EXPERIENCE_COPY.proposal.question}
            </h1>

            <div className="mt-12">
              <button
                type="button"
                onClick={handleAccept}
                className="proposal-yes-btn inline-flex min-h-14 cursor-pointer items-center justify-center rounded-full px-12 py-4 text-lg font-semibold tracking-[0.04em] text-[#FFF8E6] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD700]/85 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D0408]"
              >
                {EXPERIENCE_COPY.proposal.acceptLabel}
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.p
            initial={reducedMotion ? false : { opacity: 0, scale: 0.95, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.65, ease: [0.16, 1, 0.3, 1] }}
            aria-live="polite"
            className="font-display text-gold-gradient text-[clamp(2.15rem,7vw,3.6rem)] font-semibold leading-[1.18] text-balance"
          >
            {EXPERIENCE_COPY.proposal.acceptedLine}
          </motion.p>
        )}
      </div>
    </section>
  );
}
