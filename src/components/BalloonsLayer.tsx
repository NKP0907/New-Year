import { useCallback, useEffect, useRef, useState } from 'react';
import {
  computeBalloonSwayX,
  detectPerformanceTier,
  type PerformanceTier,
} from '../utils/fireworksMath';

export type BalloonTone = 'gold' | 'cream' | 'softred' | 'rose';

interface BalloonItem {
  id: number;
  tone: BalloonTone;
  baseX: number;
  y: number;
  speed: number;
  scale: number;
  opacity: number;
  phase: number;
  swayAmp: number;
  swayFreq: number;
  isCluster: boolean;
}

interface PopFeedback {
  id: number;
  x: number;
  y: number;
  color: string;
  message: string;
}

interface BalloonsLayerProps {
  active: boolean;
  releaseClusterTrigger: number;
  reducedMotion: boolean;
}

const POP_CONFETTI = ['#FFD700', '#FFAB4A', '#F497A9', '#FFF3DA', '#D95D6E'] as const;
const POP_MESSAGES = [
  'Make a wish ✨',
  'Keep smiling',
  'Sweetest smile',
  'You are special',
  'Happy 2027 ✨',
] as const;

const TONE_STYLES: Record<
  BalloonTone,
  {
    highlight: string;
    mid: string;
    shadow: string;
    stroke: string;
    stringColor: string;
    particle: string;
  }
> = {
  gold: {
    highlight: '#FFF6D0',
    mid: '#E8B842',
    shadow: '#7C510A',
    stroke: 'rgba(255, 232, 150, 0.5)',
    stringColor: 'rgba(255, 210, 90, 0.48)',
    particle: '#FFD700',
  },
  cream: {
    highlight: '#FFFFFF',
    mid: '#F2DCC0',
    shadow: '#9C7A58',
    stroke: 'rgba(255, 244, 224, 0.45)',
    stringColor: 'rgba(243, 217, 155, 0.42)',
    particle: '#FFF3DA',
  },
  softred: {
    highlight: '#FFD2D8',
    mid: '#D45768',
    shadow: '#641B28',
    stroke: 'rgba(255, 198, 208, 0.42)',
    stringColor: 'rgba(244, 151, 169, 0.42)',
    particle: '#E05A6D',
  },
  rose: {
    highlight: '#FFECF0',
    mid: '#E892A5',
    shadow: '#7D3948',
    stroke: 'rgba(255, 218, 226, 0.44)',
    stringColor: 'rgba(244, 151, 169, 0.46)',
    particle: '#F497A9',
  },
};

const TONES: BalloonTone[] = ['gold', 'cream', 'softred', 'rose'];

function getBalloonTier(): { tier: PerformanceTier; isMobile: boolean } {
  if (typeof window === 'undefined') return { tier: 'low', isMobile: true };
  const nav = navigator as Navigator & { deviceMemory?: number };
  return {
    tier: detectPerformanceTier(window.innerWidth, nav.hardwareConcurrency, nav.deviceMemory),
    isMobile: window.innerWidth < 520,
  };
}

function getBalloonLimits(tier: PerformanceTier, isMobile: boolean) {
  if (tier === 'low') {
    return { baseCount: isMobile ? 4 : 6, clusterSize: 2, clusterCap: isMobile ? 5 : 8, minFrameMs: 45 };
  }
  if (tier === 'medium') {
    return { baseCount: isMobile ? 5 : 7, clusterSize: 2, clusterCap: isMobile ? 7 : 11, minFrameMs: 34 };
  }
  return { baseCount: 9, clusterSize: 3, clusterCap: 14, minFrameMs: 26 };
}

export function BalloonsLayer({
  active,
  releaseClusterTrigger,
  reducedMotion,
}: BalloonsLayerProps) {
  const nextIdRef = useRef<number>(1);
  const nextPopIdRef = useRef<number>(1);
  const msgIdxRef = useRef<number>(0);
  const popTimersRef = useRef<Set<number>>(new Set());
  const [balloons, setBalloons] = useState<BalloonItem[]>([]);
  const [pops, setPops] = useState<PopFeedback[]>([]);
  const [timeSec, setTimeSec] = useState<number>(0);

  useEffect(() => {
    const timers = popTimersRef.current;
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      timers.clear();
    };
  }, []);

  const createBalloon = useCallback(
    (options?: { baseX?: number; startY?: number; isCluster?: boolean; scale?: number }): BalloonItem => {
      const id = nextIdRef.current++;
      const depth = Math.random();
      const isMobile = typeof window !== 'undefined' && window.innerWidth < 520;
      const scale = options?.scale ?? (isMobile ? 0.5 + depth * 0.34 : 0.56 + depth * 0.58);
      const tone = TONES[Math.floor(Math.random() * TONES.length)];
      const h = typeof window !== 'undefined' ? window.innerHeight : 900;
      const mobileEdgeX = Math.random() > 0.5 ? 5 + Math.random() * 9 : 86 + Math.random() * 9;

      return {
        id,
        tone,
        baseX: options?.baseX ?? (isMobile ? mobileEdgeX : 5 + Math.random() * 90),
        y: options?.startY ?? h + 60 + Math.random() * 190,
        speed: (32 + depth * 36) * (options?.isCluster ? 1.15 : 1),
        scale,
        opacity: isMobile ? 0.5 + depth * 0.24 : 0.62 + depth * 0.28,
        phase: Math.random() * Math.PI * 2,
        swayAmp: isMobile ? 6 + Math.random() * 8 : 10 + Math.random() * 18,
        swayFreq: 0.52 + Math.random() * 0.4,
        isCluster: Boolean(options?.isCluster),
      };
    },
    []
  );

  const spawnCornerCluster = useCallback(
    (side: 'left' | 'right') => {
      const h = typeof window !== 'undefined' ? window.innerHeight : 900;
      const { tier, isMobile } = getBalloonTier();
      const { clusterSize, clusterCap } = getBalloonLimits(tier, isMobile);
      const base = side === 'left' ? (isMobile ? 7 : 10) : isMobile ? 93 : 88;
      const cluster = Array.from({ length: clusterSize }, (_, idx) =>
        createBalloon({
          baseX: base + (idx - 1) * (side === 'left' ? 4 : -4),
          startY: h + 60 + idx * 60,
          isCluster: true,
          scale: (isMobile ? 0.58 : 0.78) + idx * 0.1,
        })
      );
      setBalloons((prev) => [...prev.slice(-Math.max(0, clusterCap - cluster.length)), ...cluster]);
    },
    [createBalloon]
  );

  useEffect(() => {
    if (!active || releaseClusterTrigger <= 0) return;
    if (reducedMotion) {
      const h = typeof window !== 'undefined' ? window.innerHeight : 900;
      const isMobile = typeof window !== 'undefined' && window.innerWidth < 520;
      setBalloons([
        createBalloon({ baseX: isMobile ? 6 : 11, startY: h * 0.24, scale: isMobile ? 0.6 : 0.94 }),
        createBalloon({ baseX: isMobile ? 94 : 87, startY: h * 0.22, scale: isMobile ? 0.62 : 0.98 }),
        createBalloon({ baseX: isMobile ? 8 : 18, startY: h * 0.74, scale: isMobile ? 0.54 : 0.72 }),
        createBalloon({ baseX: isMobile ? 92 : 82, startY: h * 0.72, scale: isMobile ? 0.56 : 0.76 }),
      ]);
      return;
    }
    spawnCornerCluster('left');
    spawnCornerCluster('right');
  }, [active, createBalloon, reducedMotion, releaseClusterTrigger, spawnCornerCluster]);

  useEffect(() => {
    if (!active) {
      setBalloons([]);
      return;
    }
    const h = typeof window !== 'undefined' ? window.innerHeight : 900;
    const { tier, isMobile } = getBalloonTier();
    if (reducedMotion) {
      setBalloons([
        createBalloon({ baseX: isMobile ? 6 : 10, startY: h * 0.24, scale: isMobile ? 0.6 : 0.92 }),
        createBalloon({ baseX: isMobile ? 94 : 88, startY: h * 0.22, scale: isMobile ? 0.58 : 0.9 }),
        createBalloon({ baseX: isMobile ? 8 : 18, startY: h * 0.74, scale: isMobile ? 0.52 : 0.7 }),
        createBalloon({ baseX: isMobile ? 92 : 82, startY: h * 0.72, scale: isMobile ? 0.54 : 0.74 }),
      ]);
      return;
    }

    const { baseCount } = getBalloonLimits(tier, isMobile);
    setBalloons(
      Array.from({ length: baseCount }, (_, i) =>
        createBalloon({
          baseX: isMobile
            ? i % 2 === 0
              ? 6 + (i % 3) * 3
              : 94 - (i % 3) * 3
            : 6 + ((i * 9.3) % 88),
          startY: h * (0.28 + (i % 5) * 0.22),
        })
      )
    );
  }, [active, createBalloon, reducedMotion]);

  useEffect(() => {
    if (!active || reducedMotion) return;

    let rafId = 0;
    let last = performance.now();
    let clusterTimer = 0;
    let elapsed = 0;
    const { tier, isMobile } = getBalloonTier();
    const { minFrameMs } = getBalloonLimits(tier, isMobile);

    const tick = (now: number) => {
      if (now - last < minFrameMs) {
        rafId = window.requestAnimationFrame(tick);
        return;
      }
      const dt = Math.min(0.08, Math.max(0.005, (now - last) / 1000));
      last = now;
      elapsed += dt;
      clusterTimer += dt;

      const currentTier = getBalloonTier();
      const cap = getBalloonLimits(currentTier.tier, currentTier.isMobile).baseCount;

      setTimeSec(elapsed);
      setBalloons((prev) => {
        const next: BalloonItem[] = [];
        for (const b of prev) {
          const newY = b.y - b.speed * dt;
          if (newY > -220) {
            next.push({ ...b, y: newY });
          } else if (!b.isCluster) {
            next.push(createBalloon());
          }
        }
        while (next.length < cap) {
          next.push(createBalloon());
        }
        return next;
      });

      if (clusterTimer >= 13) {
        clusterTimer = 0;
        spawnCornerCluster(Math.random() > 0.5 ? 'left' : 'right');
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
        return;
      }
      if (!rafId) {
        last = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    if (!document.hidden) {
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [active, createBalloon, reducedMotion, spawnCornerCluster]);

  const handlePop = (balloon: BalloonItem, event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    const rect = event.currentTarget.getBoundingClientRect();
    const popId = nextPopIdRef.current++;
    const color = TONE_STYLES[balloon.tone].particle;
    const message = POP_MESSAGES[msgIdxRef.current % POP_MESSAGES.length];
    msgIdxRef.current += 1;

    setPops((prev) => [
      ...prev,
      {
        id: popId,
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height * 0.34,
        color,
        message,
      },
    ]);
    setBalloons((prev) => prev.filter((item) => item.id !== balloon.id));

    const timerId = window.setTimeout(() => {
      popTimersRef.current.delete(timerId);
      setPops((prev) => prev.filter((p) => p.id !== popId));
    }, 1150);
    popTimersRef.current.add(timerId);
  };

  if (!active) return null;

  return (
    <div
      data-testid="balloons-layer"
      aria-label="Floating celebration balloons"
      className="pointer-events-none fixed inset-0 z-10 overflow-hidden"
    >
      {balloons.map((b) => {
        const style = TONE_STYLES[b.tone];
        const gradId = `balGrad-${b.id}`;
        const swayX = reducedMotion
          ? 0
          : computeBalloonSwayX(timeSec, b.phase, b.swayAmp, b.swayFreq);
        const tiltDeg = reducedMotion ? 0 : Math.sin(timeSec * b.swayFreq + b.phase) * 5;
        const w = Math.round(62 * b.scale);
        const h = Math.round(138 * b.scale);

        return (
          <button
            key={b.id}
            type="button"
            onClick={(e) => handlePop(b, e)}
            aria-label={`Pop ${b.tone} balloon`}
            style={{
              left: `${b.baseX}%`,
              top: 0,
              width: `${w}px`,
              height: `${h}px`,
              opacity: b.opacity,
              transform: `translate3d(calc(-50% + ${swayX.toFixed(1)}px), ${b.y.toFixed(1)}px, 0) rotate(${tiltDeg.toFixed(1)}deg)`,
            }}
            className="pointer-events-auto absolute cursor-pointer touch-manipulation border-0 bg-transparent p-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD700]/70"
          >
            <svg
              viewBox="0 0 64 142"
              className="h-full w-full drop-shadow-[0_14px_26px_rgba(20,4,8,0.55)] transition-transform duration-150 hover:scale-105 active:scale-y-75 active:scale-x-125"
              aria-hidden="true"
            >
              <defs>
                <radialGradient id={gradId} cx="34%" cy="28%" r="68%">
                  <stop offset="0%" stopColor={style.highlight} />
                  <stop offset="38%" stopColor={style.mid} />
                  <stop offset="100%" stopColor={style.shadow} />
                </radialGradient>
              </defs>
              <path
                d="M32 76 C 28 96, 37 114, 31 140"
                fill="none"
                stroke={style.stringColor}
                strokeWidth="1.15"
                strokeLinecap="round"
              />
              <path
                d="M32 4 C 14 4, 5 19, 5 35 C 5 54, 21 66, 30 71 L 28 76 L 36 76 L 34 71 C 43 66, 59 54, 59 35 C 59 19, 50 4, 32 4 Z"
                fill={`url(#${gradId})`}
                stroke={style.stroke}
                strokeWidth="0.9"
              />
              <ellipse
                cx="22"
                cy="24"
                rx="5.2"
                ry="10.5"
                transform="rotate(24 22 24)"
                fill="rgba(255,255,255,0.34)"
              />
              <circle cx="17.5" cy="36.5" r="2.1" fill="rgba(255,255,255,0.28)" />
            </svg>
          </button>
        );
      })}

      {pops.map((pop) => (
        <div
          key={pop.id}
          aria-hidden="true"
          style={{ left: pop.x, top: pop.y }}
          className="pointer-events-none fixed z-30 -translate-x-1/2 -translate-y-1/2"
        >
          {/* Squash shockwave ring */}
          <span
            style={{ borderColor: pop.color }}
            className="animate-balloon-ring absolute h-12 w-12 rounded-full border-2"
          />
          {Array.from({ length: 14 }, (_, idx) => {
            const angle = (Math.PI * 2 * idx) / 14;
            const dist = 34 + (idx % 3) * 15;
            const isRect = idx % 2 === 0;
            const c = idx === 0 ? pop.color : POP_CONFETTI[idx % POP_CONFETTI.length];
            return (
              <span
                key={idx}
                style={
                  {
                    backgroundColor: c,
                    '--pop-x': `${(Math.cos(angle) * dist).toFixed(1)}px`,
                    '--pop-y': `${(Math.sin(angle) * dist).toFixed(1)}px`,
                  } as React.CSSProperties
                }
                className={`animate-balloon-pop absolute ${
                  isRect ? 'h-2.5 w-1.5 rounded-[1px]' : 'h-2 w-2 rounded-full'
                }`}
              />
            );
          })}
          <span className="animate-pop-message font-display absolute left-1/2 top-0 -translate-x-1/2 whitespace-nowrap text-lg font-semibold text-[#FFF4DA] drop-shadow-[0_0_14px_rgba(255,184,72,0.72)]">
            {pop.message}
          </span>
        </div>
      ))}
    </div>
  );
}
