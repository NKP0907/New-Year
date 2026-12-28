import { useCallback, useEffect, useRef, useState } from 'react';
import { EXPERIENCE_COPY } from '../config/storyConfig';
import { computeBalloonSwayX } from '../utils/fireworksMath';

export type BalloonTone = 'gold' | 'champagne' | 'obsidian' | 'rosegold';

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
  onBalloonPop: () => void;
}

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
    mid: '#E5B942',
    shadow: '#7C5808',
    stroke: 'rgba(255, 232, 150, 0.45)',
    stringColor: 'rgba(255, 215, 0, 0.42)',
    particle: '#FFD700',
  },
  champagne: {
    highlight: '#FFFFFF',
    mid: '#E8D4B2',
    shadow: '#8A7355',
    stroke: 'rgba(255, 245, 224, 0.4)',
    stringColor: 'rgba(243, 217, 139, 0.36)',
    particle: '#F7E7CE',
  },
  obsidian: {
    highlight: '#636B82',
    mid: '#1E222E',
    shadow: '#07080C',
    stroke: 'rgba(255, 215, 0, 0.28)',
    stringColor: 'rgba(255, 215, 0, 0.32)',
    particle: '#D4A63A',
  },
  rosegold: {
    highlight: '#FFEBF0',
    mid: '#D99AA8',
    shadow: '#6E3F4B',
    stroke: 'rgba(255, 214, 224, 0.38)',
    stringColor: 'rgba(232, 164, 179, 0.4)',
    particle: '#E8A4B3',
  },
};

const TONES: BalloonTone[] = ['gold', 'champagne', 'obsidian', 'rosegold'];

export function BalloonsLayer({
  active,
  releaseClusterTrigger,
  reducedMotion,
  onBalloonPop,
}: BalloonsLayerProps) {
  const nextIdRef = useRef<number>(1);
  const nextPopIdRef = useRef<number>(1);
  const msgIdxRef = useRef<number>(0);
  const [balloons, setBalloons] = useState<BalloonItem[]>([]);
  const [pops, setPops] = useState<PopFeedback[]>([]);
  const [timeSec, setTimeSec] = useState<number>(0);

  const createBalloon = useCallback(
    (options?: { baseX?: number; startY?: number; isCluster?: boolean; scale?: number }): BalloonItem => {
      const id = nextIdRef.current++;
      const depth = Math.random();
      const scale = options?.scale ?? 0.56 + depth * 0.62;
      const tone = TONES[Math.floor(Math.random() * TONES.length)];
      const h = typeof window !== 'undefined' ? window.innerHeight : 900;

      return {
        id,
        tone,
        baseX: options?.baseX ?? 5 + Math.random() * 90,
        y: options?.startY ?? h + 60 + Math.random() * 190,
        speed: (32 + depth * 36) * (options?.isCluster ? 1.15 : 1),
        scale,
        opacity: 0.66 + depth * 0.32,
        phase: Math.random() * Math.PI * 2,
        swayAmp: 10 + Math.random() * 18,
        swayFreq: 0.52 + Math.random() * 0.4,
        isCluster: Boolean(options?.isCluster),
      };
    },
    []
  );

  const spawnCornerCluster = useCallback(
    (side: 'left' | 'right') => {
      const h = typeof window !== 'undefined' ? window.innerHeight : 900;
      const base = side === 'left' ? 10 : 88;
      const cluster = Array.from({ length: 3 }, (_, idx) =>
        createBalloon({
          baseX: base + (idx - 1) * (side === 'left' ? 5.5 : -5.5),
          startY: h + 60 + idx * 54,
          isCluster: true,
          scale: 0.78 + idx * 0.14,
        })
      );
      setBalloons((prev) => {
        const cap = typeof window !== 'undefined' && window.innerWidth < 520 ? 11 : 18;
        return [...prev.slice(-(cap - cluster.length)), ...cluster];
      });
    },
    [createBalloon]
  );

  useEffect(() => {
    if (!active || releaseClusterTrigger <= 0) return;
    if (reducedMotion) {
      const h = typeof window !== 'undefined' ? window.innerHeight : 900;
      setBalloons([
        createBalloon({ baseX: 11, startY: h * 0.28, scale: 0.96 }),
        createBalloon({ baseX: 87, startY: h * 0.24, scale: 1.0 }),
        createBalloon({ baseX: 18, startY: h * 0.64, scale: 0.72 }),
        createBalloon({ baseX: 82, startY: h * 0.62, scale: 0.76 }),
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
    if (reducedMotion) {
      setBalloons([
        createBalloon({ baseX: 10, startY: h * 0.28, scale: 0.94 }),
        createBalloon({ baseX: 88, startY: h * 0.26, scale: 0.92 }),
        createBalloon({ baseX: 18, startY: h * 0.68, scale: 0.7 }),
        createBalloon({ baseX: 82, startY: h * 0.64, scale: 0.74 }),
      ]);
      return;
    }

    const isMobile = typeof window !== 'undefined' && window.innerWidth < 520;
    const count = isMobile ? 6 : 10;
    setBalloons(
      Array.from({ length: count }, (_, i) =>
        createBalloon({
          baseX: 6 + ((i * 9.3) % 88),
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
    const minFrameMs = 34;

    const tick = (now: number) => {
      if (document.hidden) {
        last = now;
        rafId = window.requestAnimationFrame(tick);
        return;
      }
      if (now - last < minFrameMs) {
        rafId = window.requestAnimationFrame(tick);
        return;
      }
      const dt = Math.min(0.08, Math.max(0.005, (now - last) / 1000));
      last = now;
      elapsed += dt;
      clusterTimer += dt;

      setTimeSec(elapsed);
      setBalloons((prev) => {
        const cap = window.innerWidth < 520 ? 6 : 9;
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

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [active, createBalloon, reducedMotion, spawnCornerCluster]);

  const handlePop = (balloon: BalloonItem, event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    const rect = event.currentTarget.getBoundingClientRect();
    const popId = nextPopIdRef.current++;
    const color = TONE_STYLES[balloon.tone].particle;
    const msgs = EXPERIENCE_COPY.balloons.popToastMessages;
    const message = msgs[msgIdxRef.current % msgs.length];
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
    onBalloonPop();

    window.setTimeout(() => {
      setPops((prev) => prev.filter((p) => p.id !== popId));
    }, 1150);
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
              className="h-full w-full drop-shadow-[0_14px_26px_rgba(0,0,0,0.48)] transition-transform duration-150 active:scale-90"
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
          {Array.from({ length: 10 }, (_, idx) => {
            const angle = (Math.PI * 2 * idx) / 10;
            const dist = 30 + (idx % 2) * 16;
            return (
              <span
                key={idx}
                style={
                  {
                    backgroundColor: pop.color,
                    '--pop-x': `${(Math.cos(angle) * dist).toFixed(1)}px`,
                    '--pop-y': `${(Math.sin(angle) * dist).toFixed(1)}px`,
                  } as React.CSSProperties
                }
                className="animate-balloon-pop absolute h-2 w-2 rounded-full"
              />
            );
          })}
          <span className="animate-pop-message font-display absolute left-1/2 top-0 -translate-x-1/2 whitespace-nowrap text-base font-medium text-[#FFF6D6] drop-shadow-[0_0_12px_rgba(255,215,0,0.65)]">
            {pop.message}
          </span>
        </div>
      ))}
    </div>
  );
}
