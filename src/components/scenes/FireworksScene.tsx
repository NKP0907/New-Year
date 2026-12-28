import { ArrowRight, Flame } from 'lucide-react';
import { EXPERIENCE_COPY } from '../../config/storyConfig';
import type { FireworkPattern } from '../../utils/fireworksMath';

interface FireworksSceneProps {
  onLaunchAt: (xRatio: number, yRatio: number, pattern?: FireworkPattern) => void;
  onGrandFinale: () => void;
  onNext: () => void;
}

const LAUNCH_PADS: ReadonlyArray<{
  id: string;
  label: string;
  xRatio: number;
  yRatio: number;
  pattern: FireworkPattern;
}> = [
  { id: 'pad-left', label: 'Willow Gold', xRatio: 0.24, yRatio: 0.26, pattern: 'willow' },
  { id: 'pad-center', label: 'Heart Burst', xRatio: 0.5, yRatio: 0.24, pattern: 'heart' },
  { id: 'pad-right', label: 'Starburst', xRatio: 0.76, yRatio: 0.26, pattern: 'multistage' },
];

export function FireworksScene({
  onLaunchAt,
  onGrandFinale,
  onNext,
}: FireworksSceneProps) {
  const handleSkyTap = (event: React.MouseEvent<HTMLElement>) => {
    // Ignore clicks originating from controls
    if ((event.target as HTMLElement).closest('button')) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const xRatio = (event.clientX - rect.left) / rect.width;
    const yRatio = Math.min(0.55, Math.max(0.12, (event.clientY - rect.top) / rect.height));
    onLaunchAt(xRatio, yRatio);
  };

  return (
    <section
      aria-label="Interactive Fireworks"
      onClick={handleSkyTap}
      className="pointer-events-auto relative flex min-h-dvh w-full cursor-crosshair flex-col items-center justify-between px-6 pb-24 pt-24 text-center"
    >
      <div className="relative z-20 mx-auto max-w-2xl">
        <h2 className="font-display text-gold-gradient text-[clamp(2.25rem,5.8vw,4rem)] font-semibold leading-[1.12] text-balance drop-shadow-[0_0_28px_rgba(255,215,0,0.26)]">
          {EXPERIENCE_COPY.fireworks.heading}
        </h2>
        <p className="mt-3 text-sm text-[#D6D6E2] sm:text-base">
          {EXPERIENCE_COPY.fireworks.hint}
        </p>
      </div>

      {/* Special glowing launch pads + grand finale + next step */}
      <div className="relative z-20 mx-auto flex w-full max-w-xl flex-col items-center gap-6">
        <div className="flex flex-wrap items-center justify-center gap-3">
          {LAUNCH_PADS.map((pad) => (
            <button
              key={pad.id}
              type="button"
              onClick={() => onLaunchAt(pad.xRatio, pad.yRatio, pad.pattern)}
              className="subtle-glass inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-[#FFD700]/30 px-5 py-2 text-xs font-medium tracking-[0.06em] text-[#FFF3C4] transition-all hover:border-[#FFD700]/75 hover:bg-[#FFD700]/12 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD700]/75 sm:text-sm"
            >
              <Flame className="h-3.5 w-3.5 text-[#FFD700]" aria-hidden="true" />
              <span>{pad.label}</span>
            </button>
          ))}
        </div>

        <div className="flex flex-col items-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={onGrandFinale}
            className="gold-glow-btn inline-flex min-h-12 cursor-pointer items-center justify-center rounded-full px-8 py-3 text-sm font-semibold tracking-[0.04em] text-[#FFF6D6] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD700]/80 sm:text-base"
          >
            {EXPERIENCE_COPY.fireworks.finaleButtonLabel}
          </button>

          <button
            type="button"
            onClick={onNext}
            className="subtle-glass inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full px-6 py-3 text-sm font-medium text-[#E8E8F0] transition-colors hover:border-[#FFD700]/45 hover:text-white whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD700]/70"
          >
            <span>{EXPERIENCE_COPY.fireworks.nextLabel}</span>
            <ArrowRight className="h-4 w-4 text-[#FFD700]" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
