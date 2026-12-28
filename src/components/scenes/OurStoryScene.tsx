import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Heart } from 'lucide-react';
import { EXPERIENCE_COPY, OUR_STORY_MESSAGES, PERSONAL } from '../../config/storyConfig';

interface OurStorySceneProps {
  onChatPop: () => void;
  onNext: () => void;
  reducedMotion: boolean;
}

export function OurStoryScene({ onChatPop, onNext, reducedMotion }: OurStorySceneProps) {
  const [visibleCount, setVisibleCount] = useState<number>(1);
  const threadEndRef = useRef<HTMLDivElement | null>(null);
  const total = OUR_STORY_MESSAGES.length;
  const allRevealed = visibleCount >= total;

  useEffect(() => {
    threadEndRef.current?.scrollIntoView({
      behavior: reducedMotion ? 'auto' : 'smooth',
      block: 'end',
    });
  }, [reducedMotion, visibleCount]);

  const revealNext = useCallback(() => {
    if (visibleCount >= total) return;
    setVisibleCount((prev) => Math.min(total, prev + 1));
    onChatPop();
  }, [onChatPop, total, visibleCount]);

  const handleContainerClick = (event: React.MouseEvent<HTMLElement>) => {
    if ((event.target as HTMLElement).closest('button')) return;
    revealNext();
  };

  return (
    <section
      aria-label="Our Story"
      onClick={handleContainerClick}
      className="relative flex min-h-dvh w-full cursor-pointer flex-col items-center justify-center px-4 pb-24 pt-20 sm:px-6"
    >
      <div className="mx-auto flex w-full max-w-md flex-col">
        {/* Stylized warm DM thread header */}
        <div className="mb-5 text-center">
          <h2 className="font-display text-gold-gradient text-[clamp(2.1rem,7vw,3rem)] font-semibold leading-[1.1]">
            Our Story
          </h2>
          <p className="num-lining mt-1 text-xs tracking-[0.14em] text-[#D8BEB8]">
            {PERSONAL.HER_NAME} · {EXPERIENCE_COPY.ourStory.subtitle}
          </p>
        </div>

        {/* Phone chat container */}
        <div
          data-testid="chat-thread"
          className="subtle-glass flex max-h-[54dvh] min-h-[260px] flex-col gap-3.5 overflow-y-auto rounded-3xl border border-[#FFD700]/18 p-4 shadow-[0_24px_64px_rgba(14,4,8,0.68)] sm:p-5"
        >
          {OUR_STORY_MESSAGES.slice(0, visibleCount).map((msg, idx) => {
            const isHer = msg.sender === 'her';
            const isLastRevealed = idx === total - 1 && allRevealed;

            return (
              <motion.div
                key={`${msg.sender}-${idx}`}
                initial={reducedMotion ? false : { opacity: 0, y: 12, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{
                  duration: reducedMotion ? 0 : 0.42,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className={`flex w-full ${isHer ? 'justify-start' : 'justify-end'}`}
              >
                <div
                  className={`relative max-w-[82%] px-4 py-2.5 text-[15px] leading-[1.45] sm:text-base ${
                    isHer
                      ? 'rounded-2xl rounded-bl-sm bg-gradient-to-br from-[#F9DFE5] to-[#ECC4CE] text-[#2D0F18] shadow-[0_8px_22px_rgba(244,151,169,0.16)]'
                      : 'rounded-2xl rounded-br-sm border border-[#FFD700]/42 bg-gradient-to-br from-[#561C26] via-[#41131C] to-[#2B0B12] text-[#FFF4DC] shadow-[0_8px_24px_rgba(255,188,80,0.14)]'
                  }`}
                >
                  <span>{msg.text}</span>

                  {/* Gentle heart-react popping on the final message */}
                  {isLastRevealed && (
                    <motion.span
                      data-testid="final-heart-react"
                      initial={reducedMotion ? false : { scale: 0, opacity: 0, y: 4 }}
                      animate={{ scale: 1, opacity: 1, y: 0 }}
                      transition={
                        reducedMotion
                          ? { duration: 0 }
                          : { type: 'spring', stiffness: 320, damping: 16, delay: 0.25 }
                      }
                      aria-hidden="true"
                      className="absolute -bottom-3 right-2.5 inline-flex h-6 w-6 items-center justify-center rounded-full border border-[#FFD700]/45 bg-[#2A0B13] shadow-[0_4px_14px_rgba(244,151,169,0.45)]"
                    >
                      <Heart className="h-3.5 w-3.5 fill-[#F497A9] text-[#F497A9]" />
                    </motion.span>
                  )}
                </div>
              </motion.div>
            );
          })}
          <div ref={threadEndRef} className="h-1 shrink-0" />
        </div>

        {/* Pace control: Tap anywhere hint or Next button */}
        <div className="mt-6 flex min-h-12 flex-col items-center justify-center text-center">
          {!allRevealed ? (
            <button
              type="button"
              onClick={revealNext}
              className="cursor-pointer rounded-full px-5 py-2 text-xs tracking-[0.14em] text-[#FFDDA0]/90 transition-opacity hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD700]/70"
            >
              <span className="animate-ambient inline-block">
                {EXPERIENCE_COPY.ourStory.tapHint} ({visibleCount}/{total})
              </span>
            </button>
          ) : (
            <motion.button
              type="button"
              onClick={onNext}
              initial={reducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reducedMotion ? 0 : 0.45 }}
              className="gold-glow-btn inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full px-9 py-3 text-base font-medium tracking-[0.04em] text-[#FFF6DC] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD700]/80"
            >
              <span>{EXPERIENCE_COPY.ourStory.nextLabel}</span>
              <ArrowRight className="h-4 w-4 text-[#FFD700]" aria-hidden="true" />
            </motion.button>
          )}
        </div>
      </div>
    </section>
  );
}
