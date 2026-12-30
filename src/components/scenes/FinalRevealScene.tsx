import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { EXPERIENCE_COPY, PERSONAL } from '../../config/storyConfig';
import {
  computeCountdown,
  formatLocalTimeInZone,
  padCountdownUnit,
} from '../../utils/countdown';

interface FinalRevealSceneProps {
  proposalAnswer?: 'yes' | 'needs-time' | null;
  onCelebrateAgain: () => void;
  onContinue: () => void;
  reducedMotion: boolean;
}

export function FinalRevealScene({
  proposalAnswer = null,
  onCelebrateAgain,
  onContinue,
  reducedMotion,
}: FinalRevealSceneProps) {
  const showOfficialLines = proposalAnswer !== 'needs-time';
  const scopeRef = useRef<HTMLElement | null>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const countdown = computeCountdown(PERSONAL.COUNTDOWN_TARGET_ISO, nowMs);
  const localTime = formatLocalTimeInZone(nowMs, PERSONAL.TIMEZONE);

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (reducedMotion || !scopeRef.current) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.fromTo(
        '.final-hello',
        { opacity: 0, scale: 0.9, y: 18 },
        { opacity: 1, scale: 1, y: 0, duration: 0.95 }
      )
        .fromTo(
          '.final-name',
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.75 },
          '-=0.45'
        );

      if (showOfficialLines) {
        tl.fromTo(
          '.final-together',
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.75 },
          '-=0.35'
        );
      }

      tl.fromTo(
        '.final-countdown',
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.7 },
        '-=0.3'
      )
        .fromTo(
          '.final-crossed',
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.75 },
          '+=0.15'
        )
        .fromTo(
          '.final-closing',
          { opacity: 0, y: 8 },
          { opacity: 1, y: 0, duration: 0.65 },
          '-=0.2'
        )
        .fromTo(
          '.final-actions',
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.6 },
          '-=0.2'
        );
    }, scopeRef);

    return () => ctx.revert();
  }, [reducedMotion, showOfficialLines]);

  const units = [
    { label: 'Days', value: padCountdownUnit(countdown.days) },
    { label: 'Hours', value: padCountdownUnit(countdown.hours) },
    { label: 'Minutes', value: padCountdownUnit(countdown.minutes) },
    { label: 'Seconds', value: padCountdownUnit(countdown.seconds) },
  ];

  return (
    <section
      ref={scopeRef}
      aria-label="Final New Year Reveal"
      className="pointer-events-none relative flex min-h-dvh w-full flex-col items-center justify-center px-5 pb-24 pt-20 text-center sm:px-6"
    >
      <div
        aria-hidden="true"
        className="light-rays-beam pointer-events-none absolute left-1/2 top-1/2 h-[380px] w-[380px] -translate-x-1/2 -translate-y-1/2 sm:h-[640px] sm:w-[640px]"
      />

      <div className="relative z-20 mx-auto flex w-full max-w-3xl flex-col items-center">
        <h1 className="final-hello font-display text-gold-gradient num-lining text-[clamp(3.1rem,10vw,6.2rem)] font-semibold leading-[1.03] tracking-[0.02em] drop-shadow-[0_0_48px_rgba(255,184,72,0.36)]">
          {EXPERIENCE_COPY.finale.helloTitle}
        </h1>

        <p className="final-name font-display mt-3.5 text-[clamp(1.45rem,4vw,2.35rem)] font-medium tracking-[0.05em] text-[#FFF8F0] text-balance">
          {EXPERIENCE_COPY.finale.happyNewYear}
        </p>

        {showOfficialLines && (
          <p className="final-together mt-4 text-lg font-medium text-[#FFD0D8] drop-shadow-[0_2px_12px_rgba(13,4,8,0.92)] sm:text-xl text-balance">
            {EXPERIENCE_COPY.finale.togetherLine}
          </p>
        )}

        <p className={`${showOfficialLines ? 'mt-1.5' : 'mt-4'} text-sm text-[#F2DED6] drop-shadow-[0_2px_10px_rgba(13,4,8,0.9)] sm:text-base`}>
          {EXPERIENCE_COPY.finale.wishLine}
        </p>

        {/* Live Asia/Kolkata (IST) Countdown */}
        <div className="final-countdown mt-7 w-full max-w-md">
          {!countdown.isNewYear ? (
            <>
              <div
                data-testid="countdown-timer"
                className="grid grid-cols-4 gap-2 sm:gap-3"
              >
                {units.map((u) => (
                  <div
                    key={u.label}
                    className="subtle-glass flex flex-col items-center justify-center rounded-xl px-1.5 py-3 sm:py-4"
                  >
                    <span className="font-display text-gold-gradient num-lining text-[clamp(1.65rem,4.6vw,2.45rem)] font-semibold leading-none">
                      {u.value}
                    </span>
                    <span className="mt-1.5 text-[10px] tracking-[0.12em] text-[#D8BEB8] sm:text-[11px]">
                      {u.label}
                    </span>
                  </div>
                ))}
              </div>
              <p className="num-lining mt-2.5 text-[11px] text-[#D8BEB8]/85">
                IST Midnight{localTime ? ` · ${localTime}` : ''}
              </p>
            </>
          ) : (
            <p className="font-display text-gold-gradient num-lining text-2xl font-semibold sm:text-3xl">
              {EXPERIENCE_COPY.finale.countdownPassedLabel}
            </p>
          )}
        </div>

        <div aria-hidden="true" className="gold-hairline my-6 h-px w-24" />

        <p className="final-crossed font-display num-lining text-xl italic text-[#FFD98A] sm:text-2xl">
          {EXPERIENCE_COPY.finale.crossedLine}
        </p>

        <p className="final-closing mt-2 text-sm font-medium tracking-[0.04em] text-[#FFF3DA] sm:text-base">
          {EXPERIENCE_COPY.finale.closingLine}
        </p>

        <div className="final-actions pointer-events-auto mt-8 flex flex-col items-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={onCelebrateAgain}
            className="gold-glow-btn inline-flex min-h-12 cursor-pointer items-center justify-center rounded-full px-8 py-3 text-sm font-medium tracking-[0.03em] text-[#FFF6DC] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD700]/80 sm:text-base"
          >
            {EXPERIENCE_COPY.finale.celebrateAgainLabel}
          </button>

          <button
            type="button"
            onClick={onContinue}
            className="subtle-glass inline-flex min-h-12 cursor-pointer items-center justify-center rounded-full px-7 py-3 text-sm font-medium text-[#F8EAE2] transition-colors hover:border-[#FFD700]/45 hover:text-white whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD700]/70"
          >
            {EXPERIENCE_COPY.finale.continueLabel}
          </button>
        </div>
      </div>
    </section>
  );
}
