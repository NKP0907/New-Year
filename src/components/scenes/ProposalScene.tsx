import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { EXPERIENCE_COPY } from '../../config/storyConfig';

export type ProposalAnswer = 'yes' | 'needs-time';

interface ProposalSceneProps {
  onAccept: () => void;
  onNeedsTime: () => void;
  onContinueAfterNeedsTime: () => void;
  reducedMotion: boolean;
}

const NOTIFY_URL = "https://script.google.com/macros/s/AKfycbyHguWX83Es3mi9FaArE7PtPgGAelMg0tfcPQchNQN610p7P55tahZG5tOP2hGOWnlDLg/exec";

const BURST_COLORS = ['#FFD700', '#FFAB4A', '#F497A9', '#FFF3DA', '#E05A6D'] as const;

export function ProposalScene({
  onAccept,
  onNeedsTime,
  onContinueAfterNeedsTime,
  reducedMotion,
}: ProposalSceneProps) {
  const [showQuestion, setShowQuestion] = useState<boolean>(reducedMotion);
  const [response, setResponse] = useState<ProposalAnswer | null>(null);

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
    fetch(`${NOTIFY_URL}?answer=yes`, { mode: 'no-cors' }).catch(() => {});
    if (response !== null) return;
    setResponse('yes');
    onAccept();
  };

  const handleNeedsTime = () => {
    fetch(`${NOTIFY_URL}?answer=needs-time`, { mode: 'no-cors' }).catch(() => {});
    if (response !== null) return;
    setResponse('needs-time');
    onNeedsTime();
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
          response === 'yes'
            ? 'h-[620px] w-[620px] bg-[radial-gradient(circle,rgba(255,206,96,0.42)_0%,rgba(244,151,169,0.22)_38%,transparent_72%)] blur-2xl'
            : response === 'needs-time'
            ? 'h-[480px] w-[480px] bg-[radial-gradient(circle,rgba(244,151,169,0.28)_0%,rgba(255,184,72,0.12)_42%,transparent_72%)] blur-2xl'
            : 'animate-diya h-[360px] w-[360px] bg-[radial-gradient(circle,rgba(255,184,72,0.28)_0%,rgba(244,151,169,0.1)_46%,transparent_72%)] blur-2xl sm:h-[460px] sm:w-[460px]'
        }`}
      />

      {/* Celebratory soft gold + rose confetti burst when she taps Haan */}
      {response === 'yes' && !reducedMotion && (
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

      <div className="relative z-20 mx-auto flex w-full max-w-2xl flex-col items-center">
        <motion.p
          initial={reducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: response !== null ? 0.55 : 0.92, y: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="font-display text-[clamp(1.35rem,4vw,1.95rem)] italic text-[#FFDDA0] text-balance"
        >
          {EXPERIENCE_COPY.proposal.leadLine}
        </motion.p>

        <div aria-hidden="true" className="gold-hairline my-7 h-px w-20" />

        {response === null && (
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 16 }}
            animate={showQuestion ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
            transition={{ duration: reducedMotion ? 0 : 0.95, ease: [0.16, 1, 0.3, 1] }}
            className="flex w-full flex-col items-center"
          >
            <h1 className="font-display text-gold-gradient text-[clamp(2.2rem,7.2vw,4.15rem)] font-semibold leading-[1.12] text-balance drop-shadow-[0_0_38px_rgba(255,184,72,0.3)]">
              {EXPERIENCE_COPY.proposal.question}
            </h1>

            <div className="mt-12 flex w-full max-w-md flex-col items-stretch justify-center gap-4 sm:max-w-none sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={handleAccept}
                className="proposal-yes-btn inline-flex min-h-14 cursor-pointer items-center justify-center rounded-full px-9 py-4 text-base font-semibold tracking-[0.03em] text-[#FFF8E6] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD700]/85 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D0408] sm:min-w-52 sm:text-lg"
              >
                {EXPERIENCE_COPY.proposal.acceptLabel}
              </button>

              <button
                type="button"
                onClick={handleNeedsTime}
                className="proposal-option-btn inline-flex min-h-14 cursor-pointer items-center justify-center rounded-full px-9 py-4 text-base font-semibold tracking-[0.02em] text-[#FFF5EE] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F497A9]/85 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D0408] sm:min-w-52 sm:text-lg"
              >
                {EXPERIENCE_COPY.proposal.needsTimeLabel}
              </button>
            </div>
          </motion.div>
        )}

        {response === 'yes' && (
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

        {response === 'needs-time' && (
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.75, ease: [0.16, 1, 0.3, 1] }}
            aria-live="polite"
            className="flex flex-col items-center gap-9"
          >
            <p className="font-display max-w-xl text-[clamp(1.75rem,5.2vw,2.75rem)] font-medium leading-[1.34] text-[#FFF3DA] text-balance drop-shadow-[0_0_26px_rgba(244,151,169,0.25)]">
              {EXPERIENCE_COPY.proposal.needsTimeLine}
            </p>

            <button
              type="button"
              onClick={onContinueAfterNeedsTime}
              className="gold-glow-btn inline-flex min-h-12 cursor-pointer items-center justify-center rounded-full px-9 py-3 text-base font-medium tracking-[0.04em] text-[#FFF6DC] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD700]/80"
            >
              {EXPERIENCE_COPY.proposal.continueLabel}
            </button>
          </motion.div>
        )}
      </div>
    </section>
  );
}
