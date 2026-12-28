import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Mic, MicOff } from 'lucide-react';
import { EXPERIENCE_COPY } from '../../config/storyConfig';
import { useMicrophoneBlow } from '../../hooks/useMicrophoneBlow';
import { advanceBalloonInflation } from '../../utils/fireworksMath';

interface BalloonWishSceneProps {
  onNext: () => void;
  onInflateCue: () => void;
  onReleaseBalloon: () => void;
  reducedMotion: boolean;
}

type HeroTone = {
  name: string;
  highlight: string;
  mid: string;
  shadow: string;
  glow: string;
};

const HERO_TONES: readonly HeroTone[] = [
  { name: 'gold', highlight: '#FFF6D0', mid: '#E8BC42', shadow: '#7D590A', glow: 'rgba(255,215,0,0.45)' },
  { name: 'rosegold', highlight: '#FFEBF0', mid: '#DE9AA9', shadow: '#6E3C49', glow: 'rgba(232,164,179,0.45)' },
  { name: 'champagne', highlight: '#FFFFFF', mid: '#EAD6B5', shadow: '#8C7250', glow: 'rgba(247,231,206,0.42)' },
  { name: 'obsidian', highlight: '#6A738C', mid: '#202532', shadow: '#08090E', glow: 'rgba(255,215,0,0.34)' },
];

export function BalloonWishScene({
  onNext,
  onInflateCue,
  onReleaseBalloon,
  reducedMotion,
}: BalloonWishSceneProps) {
  const { status: micStatus, intensity: micIntensity, start: startMic, stop: stopMic } =
    useMicrophoneBlow();

  const [inflation, setInflation] = useState<number>(0.18);
  const [holding, setHolding] = useState<boolean>(false);
  const [releasing, setReleasing] = useState<boolean>(false);
  const [releasedCount, setReleasedCount] = useState<number>(0);
  const [toneIndex, setToneIndex] = useState<number>(0);

  const micIntensityRef = useRef<number>(0);
  const holdingRef = useRef<boolean>(false);
  const releasingRef = useRef<boolean>(false);
  const cueTimerRef = useRef<number>(0);

  useEffect(() => {
    micIntensityRef.current = micIntensity;
  }, [micIntensity]);

  useEffect(() => {
    holdingRef.current = holding;
  }, [holding]);

  useEffect(() => {
    releasingRef.current = releasing;
  }, [releasing]);

  // Stop microphone tracks cleanly when leaving this scene
  useEffect(() => {
    return () => {
      stopMic();
    };
  }, [stopMic]);

  // Smooth inflation loop driven by either local microphone airflow or Press & Hold
  useEffect(() => {
    let rafId = 0;
    let last = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.08, Math.max(0.008, (now - last) / 1000));
      last = now;

      if (!releasingRef.current) {
        const input = holdingRef.current ? 0.92 : micIntensityRef.current;
        if (input > 0.1) {
          cueTimerRef.current += dt;
          if (cueTimerRef.current >= 0.95) {
            cueTimerRef.current = 0;
            onInflateCue();
          }
        }
        setInflation((prev) =>
          advanceBalloonInflation(prev, input, dt, 0.56, 0.025)
        );
      }

      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, [onInflateCue]);

  const isReadyToRelease = inflation >= 0.8;
  const activeTone = HERO_TONES[toneIndex % HERO_TONES.length];

  const handleRelease = useCallback(() => {
    if (releasing) return;
    setHolding(false);
    setReleasing(true);
    onReleaseBalloon();
    setReleasedCount((c) => c + 1);

    window.setTimeout(() => {
      setReleasing(false);
      setInflation(0.18);
      setToneIndex((prev) => prev + 1);
    }, reducedMotion ? 200 : 1050);
  }, [onReleaseBalloon, reducedMotion, releasing]);

  const balloonScale = 0.62 + inflation * 0.72;
  const fillPct = Math.round(Math.min(100, inflation * 100));

  return (
    <section
      aria-label="Interactive Balloon Wish"
      className="pointer-events-none relative flex min-h-dvh w-full flex-col items-center justify-center px-5 pb-24 pt-20 text-center sm:px-6"
    >
      <div className="relative z-20 mx-auto flex w-full max-w-xl flex-col items-center">
        <h2 className="font-display text-[clamp(2.1rem,5.2vw,3.45rem)] font-medium leading-[1.14] text-white text-balance">
          {EXPERIENCE_COPY.balloons.heading}
        </h2>

        <p className="mt-2.5 text-sm text-[#D6D6E2] sm:text-base">
          {EXPERIENCE_COPY.balloons.subtext}
        </p>

        {/* Interactive Hero Metallic Balloon */}
        <div className="relative my-8 flex h-[220px] w-full items-center justify-center sm:h-[250px]">
          <div
            aria-hidden="true"
            style={{
              background: `radial-gradient(circle, ${activeTone.glow} 0%, transparent 68%)`,
              opacity: isReadyToRelease ? 0.95 : 0.25 + inflation * 0.4,
              transform: `scale(${0.75 + inflation * 0.55})`,
            }}
            className="pointer-events-none absolute h-52 w-52 rounded-full blur-2xl transition-all duration-300"
          />

          <motion.div
            data-testid="hero-balloon"
            data-inflation={fillPct}
            animate={
              releasing
                ? { y: -420, opacity: 0, scale: balloonScale * 0.72 }
                : {
                    y: reducedMotion ? 0 : Math.sin(inflation * 12) * -6,
                    opacity: 1,
                    scale: balloonScale,
                  }
            }
            transition={
              releasing
                ? { duration: 0.95, ease: [0.16, 1, 0.3, 1] }
                : { type: 'spring', stiffness: 180, damping: 18 }
            }
            className="relative h-40 w-28 will-change-transform"
          >
            <svg
              viewBox="0 0 110 175"
              className="h-full w-full drop-shadow-[0_18px_36px_rgba(0,0,0,0.55)]"
              aria-hidden="true"
            >
              <defs>
                <radialGradient id="heroBalloonGrad" cx="34%" cy="28%" r="68%">
                  <stop offset="0%" stopColor={activeTone.highlight} />
                  <stop offset="40%" stopColor={activeTone.mid} />
                  <stop offset="100%" stopColor={activeTone.shadow} />
                </radialGradient>
              </defs>
              <path
                d="M55 112 C 49 132, 62 152, 54 173"
                fill="none"
                stroke="rgba(255,215,0,0.5)"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
              <path
                d="M55 6 C 24 6, 8 30, 8 56 C 8 85, 35 102, 51 108 L 48 115 L 62 115 L 59 108 C 75 102, 102 85, 102 56 C 102 30, 86 6, 55 6 Z"
                fill="url(#heroBalloonGrad)"
                stroke="rgba(255,235,160,0.48)"
                strokeWidth="1.1"
              />
              <ellipse
                cx="37"
                cy="38"
                rx="9"
                ry="18"
                transform="rotate(24 37 38)"
                fill="rgba(255,255,255,0.34)"
              />
              <circle cx="29" cy="60" r="3.6" fill="rgba(255,255,255,0.28)" />
            </svg>
          </motion.div>
        </div>

        {/* Inflation indicator bar */}
        <div className="mb-6 flex w-full max-w-[240px] flex-col items-center gap-1.5">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#FFD700]/75 via-[#FFD700] to-[#E8A4B3] transition-all duration-150"
              style={{ width: `${fillPct}%` }}
            />
          </div>
          <p className="num-lining text-xs text-[#B8B8C5]">
            {isReadyToRelease
              ? 'Ready to soar!'
              : `${fillPct}% filled${releasedCount > 0 ? ` · ${releasedCount} released` : ''}`}
          </p>
        </div>

        {/* Controls: Mic + Hold alternative + Release */}
        <div className="pointer-events-auto flex flex-col items-center gap-3 sm:flex-row sm:flex-wrap sm:justify-center">
          {!isReadyToRelease ? (
            <>
              <button
                type="button"
                onClick={() => (micStatus === 'active' ? stopMic() : void startMic())}
                className={`inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full px-6 py-3 text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD700]/75 ${
                  micStatus === 'active'
                    ? 'border border-[#FFD700]/70 bg-[#FFD700]/20 text-[#FFF6D6]'
                    : 'subtle-glass text-[#E8E8F0] hover:border-[#FFD700]/45 hover:text-white'
                }`}
              >
                {micStatus === 'active' ? (
                  <>
                    <MicOff className="h-4 w-4 text-[#FFD700]" aria-hidden="true" />
                    <span>{EXPERIENCE_COPY.balloons.micActiveLabel}</span>
                  </>
                ) : (
                  <>
                    <Mic className="h-4 w-4 text-[#FFD700]" aria-hidden="true" />
                    <span>{EXPERIENCE_COPY.balloons.micButtonLabel}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault();
                  setHolding(true);
                }}
                onPointerUp={() => setHolding(false)}
                onPointerLeave={() => setHolding(false)}
                onPointerCancel={() => setHolding(false)}
                onKeyDown={(e) => {
                  if (e.key === ' ' || e.key === 'Enter') {
                    e.preventDefault();
                    setHolding(true);
                  }
                }}
                onKeyUp={() => setHolding(false)}
                className="gold-glow-btn inline-flex min-h-12 cursor-pointer touch-none select-none items-center justify-center rounded-full px-7 py-3 text-sm font-medium text-[#FFF6D6] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD700]/80"
              >
                {EXPERIENCE_COPY.balloons.holdButtonLabel}
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={handleRelease}
              className="gold-glow-btn inline-flex min-h-12 cursor-pointer items-center justify-center rounded-full px-9 py-3.5 text-base font-medium text-[#FFF6D6] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD700]/80"
            >
              {EXPERIENCE_COPY.balloons.releaseButtonLabel}
            </button>
          )}
        </div>

        <p className="mt-4 max-w-sm text-[11px] leading-[1.5] text-[#B8B8C5]/80">
          {micStatus === 'denied' || micStatus === 'unsupported'
            ? EXPERIENCE_COPY.balloons.micDeniedNote
            : EXPERIENCE_COPY.balloons.privacyNote}
        </p>

        <div className="pointer-events-auto mt-8">
          <button
            type="button"
            onClick={() => {
              stopMic();
              onNext();
            }}
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-5 py-2 text-sm text-[#E8D4B2] transition-colors hover:text-white whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD700]/65"
          >
            <span>{EXPERIENCE_COPY.balloons.nextLabel}</span>
            <ArrowRight className="h-4 w-4 text-[#FFD700]" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
