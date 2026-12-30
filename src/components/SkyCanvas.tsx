import { useEffect, useRef } from 'react';
import {
  clampDevicePixelRatio,
  createHeartBurstVectors,
  createRadialBurstVectors,
  createRingBurstVectors,
  detectPerformanceTier,
  type FireworkPattern,
  type PerformanceTier,
} from '../utils/fireworksMath';

export type SkyMode = 'opening' | 'our-story' | 'wish-star' | 'proposal' | 'finale' | 'goodbye';

export interface FireworkLaunchRequest {
  id: number;
  xRatio: number; // 0..1 viewport X
  yRatio: number; // 0..1 viewport target Y
  pattern?: FireworkPattern;
}

interface SkyCanvasProps {
  mode: SkyMode;
  burstTrigger: number;
  grandSalvoTrigger: number;
  starBurstTrigger: number;
  proposalCelebrationTrigger: number;
  launchRequest: FireworkLaunchRequest | null;
  reducedMotion: boolean;
}

interface Star {
  x: number;
  y: number;
  radius: number;
  baseAlpha: number;
  twinkleSpeed: number;
  phase: number;
  color: string;
}

interface DustMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  color: string;
}

interface MarigoldPetal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  rot: number;
  rotSpeed: number;
  swayPhase: number;
  alpha: number;
  color: string;
}

interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  rot: number;
  rotSpeed: number;
  tilt: number;
  tiltSpeed: number;
  color: string;
  alpha: number;
}

interface SkyFlash {
  x: number;
  y: number;
  radius: number;
  life: number;
  maxLife: number;
  color: string;
}

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
  pattern: FireworkPattern;
  palette: readonly string[];
  trail: Array<{ x: number; y: number }>;
}

interface SubBurst {
  x: number;
  y: number;
  delay: number;
  color: string;
}

interface Spark {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  gravity: number;
  drag: number;
  twinkle: boolean;
  drawTrail: boolean;
  crackleFired: boolean;
}

interface SparkleGlint {
  x: number;
  y: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
}

const GOLD_PALETTE = ['#FFD700', '#FFE8A0', '#FFAB4A', '#FFF3DA'] as const;
const CREAM_PALETTE = ['#FFF3DA', '#FFE4B5', '#FFD700', '#FFEBD2'] as const;
const ROSE_GOLD_PALETTE = ['#F497A9', '#FF8DA1', '#FFD700', '#FFE6DC'] as const;
const MARIGOLD_PALETTE = ['#FFD700', '#FFAB4A', '#F497A9', '#FFF3DA'] as const;
const CONFETTI_COLORS = ['#FFD700', '#FFAB4A', '#F497A9', '#FFF3DA', '#D95D6E'] as const;
const PETAL_COLORS = ['#FFAB4A', '#F49B33', '#FFD066', '#E88B9E'] as const;

const ALL_PATTERNS: readonly FireworkPattern[] = [
  'chrysanthemum',
  'peony',
  'willow',
  'glitter',
  'multistage',
  'heart',
];

function drawFourPointSparkle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
  alpha: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.quadraticCurveTo(size * 0.14, -size * 0.14, size, 0);
  ctx.quadraticCurveTo(size * 0.14, size * 0.14, 0, size);
  ctx.quadraticCurveTo(-size * 0.14, size * 0.14, -size, 0);
  ctx.quadraticCurveTo(-size * 0.14, -size * 0.14, 0, -size);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function SkyCanvas({
  mode,
  burstTrigger,
  grandSalvoTrigger,
  starBurstTrigger,
  proposalCelebrationTrigger,
  launchRequest,
  reducedMotion,
}: SkyCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const modeRef = useRef<SkyMode>(mode);
  const reducedMotionRef = useRef<boolean>(reducedMotion);
  const drawStaticRef = useRef<(() => void) | null>(null);

  const launchQueueRef = useRef<Array<{ pattern: FireworkPattern; xRatio?: number; yRatio?: number }>>([]);
  const confettiBurstRef = useRef<number>(0);
  const starBurstRef = useRef<number>(0);

  useEffect(() => {
    modeRef.current = mode;
    if (reducedMotionRef.current) {
      drawStaticRef.current?.();
    }
  }, [mode]);

  useEffect(() => {
    reducedMotionRef.current = reducedMotion;
  }, [reducedMotion]);

  useEffect(() => {
    if (burstTrigger > 0 && !reducedMotionRef.current) {
      launchQueueRef.current.push(
        { pattern: 'chrysanthemum', xRatio: 0.3 },
        { pattern: 'glitter', xRatio: 0.7 }
      );
    }
  }, [burstTrigger]);

  useEffect(() => {
    if (grandSalvoTrigger > 0 && !reducedMotionRef.current) {
      launchQueueRef.current.push(
        { pattern: 'multistage', xRatio: 0.5, yRatio: 0.24 },
        { pattern: 'willow', xRatio: 0.2, yRatio: 0.28 },
        { pattern: 'willow', xRatio: 0.8, yRatio: 0.28 },
        { pattern: 'chrysanthemum', xRatio: 0.36, yRatio: 0.22 },
        { pattern: 'glitter', xRatio: 0.64, yRatio: 0.22 },
        { pattern: 'heart', xRatio: 0.5, yRatio: 0.28 },
        { pattern: 'peony', xRatio: 0.28, yRatio: 0.34 },
        { pattern: 'multistage', xRatio: 0.72, yRatio: 0.32 }
      );
      confettiBurstRef.current += 28;
    }
  }, [grandSalvoTrigger]);

  useEffect(() => {
    if (starBurstTrigger > 0 && !reducedMotionRef.current) {
      starBurstRef.current += 1;
      confettiBurstRef.current += 18;
    }
  }, [starBurstTrigger]);

  useEffect(() => {
    if (proposalCelebrationTrigger > 0 && !reducedMotionRef.current) {
      confettiBurstRef.current += 44;
      launchQueueRef.current.push(
        { pattern: 'heart', xRatio: 0.5, yRatio: 0.28 },
        { pattern: 'willow', xRatio: 0.25, yRatio: 0.3 },
        { pattern: 'willow', xRatio: 0.75, yRatio: 0.3 },
        { pattern: 'glitter', xRatio: 0.5, yRatio: 0.22 }
      );
    }
  }, [proposalCelebrationTrigger]);

  useEffect(() => {
    if (launchRequest && !reducedMotionRef.current) {
      const pattern =
        launchRequest.pattern ??
        ALL_PATTERNS[Math.floor(Math.random() * ALL_PATTERNS.length)];
      launchQueueRef.current.push({
        pattern,
        xRatio: launchRequest.xRatio,
        yRatio: launchRequest.yRatio,
      });
    }
  }, [launchRequest]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = clampDevicePixelRatio(window.devicePixelRatio || 1);
    const nav = navigator as Navigator & { deviceMemory?: number };
    let tier: PerformanceTier = detectPerformanceTier(
      width,
      nav.hardwareConcurrency,
      nav.deviceMemory
    );

    let stars: Star[] = [];
    let dust: DustMote[] = [];
    let petals: MarigoldPetal[] = [];
    const confetti: ConfettiPiece[] = [];
    const flashes: SkyFlash[] = [];
    const subBursts: SubBurst[] = [];
    const sparkles: SparkleGlint[] = [];
    const rockets: Rocket[] = [];
    const sparks: Spark[] = [];

    const bgCanvas = document.createElement('canvas');
    const bgCtx = bgCanvas.getContext('2d');
    let lastCachedMode: SkyMode | null = null;

    const sparkCap = () => (tier === 'low' ? 180 : tier === 'medium' ? 380 : 520);
    const scaleCount = (base: number) =>
      Math.max(12, Math.round(base * (tier === 'low' ? 0.52 : tier === 'medium' ? 0.8 : 1)));

    const rebuildBackgroundCache = (currentMode: SkyMode) => {
      if (!bgCtx || width <= 0 || height <= 0) return;
      bgCanvas.width = Math.max(1, Math.floor(width));
      bgCanvas.height = Math.max(1, Math.floor(height));

      const grad = bgCtx.createLinearGradient(0, 0, 0, height);
      if (currentMode === 'goodbye') {
        grad.addColorStop(0, '#050203');
        grad.addColorStop(0.55, '#0B0306');
        grad.addColorStop(1, '#100408');
      } else {
        grad.addColorStop(0, currentMode === 'finale' ? '#090205' : '#0B0306');
        grad.addColorStop(0.55, currentMode === 'proposal' ? '#17050B' : '#14050B');
        grad.addColorStop(1, currentMode === 'finale' ? '#240A13' : '#1F0810');
      }
      bgCtx.fillStyle = grad;
      bgCtx.fillRect(0, 0, width, height);

      const bloomAlpha =
        currentMode === 'goodbye'
          ? 0.02
          : currentMode === 'finale'
          ? 0.16
          : currentMode === 'proposal'
          ? 0.14
          : currentMode === 'wish-star'
          ? 0.12
          : 0.085;
      const bloom = bgCtx.createRadialGradient(
        width * 0.5,
        height * 0.45,
        0,
        width * 0.5,
        height * 0.45,
        Math.max(width, height) * 0.6
      );
      bloom.addColorStop(0, `rgba(255, 184, 72, ${bloomAlpha})`);
      bloom.addColorStop(0.42, 'rgba(244, 151, 169, 0.055)');
      bloom.addColorStop(0.75, 'rgba(130, 32, 52, 0.04)');
      bloom.addColorStop(1, 'rgba(13, 4, 8, 0)');
      bgCtx.fillStyle = bloom;
      bgCtx.fillRect(0, 0, width, height);

      lastCachedMode = currentMode;
    };

    const spawnConfetti = (count: number) => {
      const cap = tier === 'low' ? 32 : tier === 'medium' ? 50 : 72;
      for (let i = 0; i < count && confetti.length < cap; i++) {
        confetti.push({
          x: Math.random() * width,
          y: -14 - Math.random() * height * 0.3,
          vx: (Math.random() - 0.5) * 0.9,
          vy: 0.85 + Math.random() * 1.4,
          w: 4 + Math.random() * 4.5,
          h: 6.5 + Math.random() * 5.5,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.08,
          tilt: Math.random() * Math.PI * 2,
          tiltSpeed: 0.04 + Math.random() * 0.06,
          color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
          alpha: 0.55 + Math.random() * 0.35,
        });
      }
    };

    const buildAmbientLayers = () => {
      const starBase = Math.min(130, Math.max(55, Math.floor((width * height) / 11500)));
      stars = Array.from({ length: scaleCount(starBase) }, () => {
        const roll = Math.random();
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          radius: 0.45 + Math.random() * 1.35,
          baseAlpha: 0.16 + Math.random() * 0.58,
          twinkleSpeed: 0.45 + Math.random() * 1.3,
          phase: Math.random() * Math.PI * 2,
          color: roll > 0.68 ? '#FFE1A0' : roll > 0.4 ? '#FAD0D9' : '#FFF3DA',
        };
      });

      const dustBase = Math.min(36, Math.max(16, Math.floor(width / 42)));
      dust = Array.from({ length: scaleCount(dustBase) }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.14,
        vy: -0.09 - Math.random() * 0.22,
        radius: 0.9 + Math.random() * 1.8,
        alpha: 0.16 + Math.random() * 0.34,
        color: Math.random() > 0.35 ? '#FFBE55' : '#F497A9',
      }));

      // Subtle slow-drifting marigold & rose petals
      const petalCount = tier === 'low' ? 6 : tier === 'medium' ? 9 : 12;
      petals = Array.from({ length: petalCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.2,
        vy: 0.2 + Math.random() * 0.28,
        w: 4 + Math.random() * 3.5,
        h: 7 + Math.random() * 4.5,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.015,
        swayPhase: Math.random() * Math.PI * 2,
        alpha: 0.2 + Math.random() * 0.24,
        color: PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)],
      }));
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      tier = detectPerformanceTier(width, nav.hardwareConcurrency, nav.deviceMemory);
      dpr = clampDevicePixelRatio(window.devicePixelRatio || 1, tier === 'low' ? 1.5 : 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildAmbientLayers();
      rebuildBackgroundCache(modeRef.current);
    };

    const pushFlash = (x: number, y: number, color: string, radius = 160) => {
      if (flashes.length > 5) return;
      flashes.push({ x, y, radius, life: 0, maxLife: 0.52, color });
    };

    const emitStarExplosion = () => {
      const cx = width * 0.5;
      const cy = height * 0.48;
      const vectors = createRadialBurstVectors(scaleCount(72), 1.4, 7.2);
      pushFlash(cx, cy, 'rgba(255,215,0,0.3)', 280);
      for (const v of vectors) {
        sparks.push({
          x: cx,
          y: cy,
          prevX: cx,
          prevY: cy,
          vx: v.vx,
          vy: v.vy,
          life: 0,
          maxLife: 1.5 + Math.random() * 0.8,
          size: 1.6 + Math.random() * 1.4,
          color: GOLD_PALETTE[Math.floor(Math.random() * GOLD_PALETTE.length)],
          gravity: 0.024,
          drag: 0.968,
          twinkle: true,
          drawTrail: true,
          crackleFired: true,
        });
      }
    };

    const explodeRocket = (rocket: Rocket) => {
      if (sparks.length > sparkCap()) return;
      const sScale = width < 520 ? 0.72 : 1;
      pushFlash(rocket.x, rocket.y, rocket.palette[0], width < 520 ? 120 : 190);

      if (rocket.pattern === 'heart') {
        const vectors = createHeartBurstVectors(scaleCount(64), width < 520 ? 0.15 : 0.24);
        for (const v of vectors) {
          sparks.push({
            x: rocket.x,
            y: rocket.y,
            prevX: rocket.x,
            prevY: rocket.y,
            vx: v.vx + (Math.random() - 0.5) * 0.15,
            vy: v.vy + (Math.random() - 0.5) * 0.15,
            life: 0,
            maxLife: 1.9 + Math.random() * 0.65,
            size: 1.8 + Math.random() * 1.1,
            color:
              Math.random() > 0.45
                ? ROSE_GOLD_PALETTE[Math.floor(Math.random() * 2)]
                : GOLD_PALETTE[Math.floor(Math.random() * GOLD_PALETTE.length)],
            gravity: 0.017,
            drag: 0.978,
            twinkle: true,
            drawTrail: true,
            crackleFired: false,
          });
        }
        return;
      }

      if (rocket.pattern === 'peony') {
        const vectors = createRadialBurstVectors(scaleCount(58), 1.6 * sScale, 5.1 * sScale);
        for (const v of vectors) {
          sparks.push({
            x: rocket.x,
            y: rocket.y,
            prevX: rocket.x,
            prevY: rocket.y,
            vx: v.vx,
            vy: v.vy,
            life: 0,
            maxLife: 1.1 + Math.random() * 0.55,
            size: 2.0 + Math.random() * 1.2,
            color: MARIGOLD_PALETTE[Math.floor(Math.random() * MARIGOLD_PALETTE.length)],
            gravity: 0.036,
            drag: 0.964,
            twinkle: false,
            drawTrail: false,
            crackleFired: true,
          });
        }
        return;
      }

      if (rocket.pattern === 'willow') {
        const vectors = createRadialBurstVectors(scaleCount(62), 1.2 * sScale, 4.3 * sScale);
        for (const v of vectors) {
          sparks.push({
            x: rocket.x,
            y: rocket.y,
            prevX: rocket.x,
            prevY: rocket.y,
            vx: v.vx,
            vy: v.vy,
            life: 0,
            maxLife: 2.1 + Math.random() * 0.75,
            size: 1.45 + Math.random() * 0.9,
            color: CREAM_PALETTE[Math.floor(Math.random() * CREAM_PALETTE.length)],
            gravity: 0.072,
            drag: 0.958,
            twinkle: true,
            drawTrail: true,
            crackleFired: false,
          });
        }
        return;
      }

      if (rocket.pattern === 'glitter') {
        const vectors = createRadialBurstVectors(scaleCount(64), 1.1 * sScale, 5.8 * sScale);
        for (const v of vectors) {
          sparks.push({
            x: rocket.x,
            y: rocket.y,
            prevX: rocket.x,
            prevY: rocket.y,
            vx: v.vx,
            vy: v.vy,
            life: 0,
            maxLife: 1.65 + Math.random() * 0.7,
            size: 1.55 + Math.random() * 1.25,
            color: GOLD_PALETTE[Math.floor(Math.random() * GOLD_PALETTE.length)],
            gravity: 0.04,
            drag: 0.966,
            twinkle: true,
            drawTrail: true,
            crackleFired: false,
          });
        }
        return;
      }

      if (rocket.pattern === 'multistage') {
        const outer = createRingBurstVectors(scaleCount(46), 4.8 * sScale);
        for (const v of outer) {
          sparks.push({
            x: rocket.x,
            y: rocket.y,
            prevX: rocket.x,
            prevY: rocket.y,
            vx: v.vx,
            vy: v.vy,
            life: 0,
            maxLife: 1.45 + Math.random() * 0.35,
            size: 1.9,
            color: '#FFD700',
            gravity: 0.036,
            drag: 0.968,
            twinkle: true,
            drawTrail: true,
            crackleFired: false,
          });
        }
        // Schedule delayed secondary sub-bursts around the ring
        for (let k = 0; k < 3; k++) {
          const ang = (Math.PI * 2 * k) / 3 + Math.random() * 0.5;
          subBursts.push({
            x: rocket.x + Math.cos(ang) * (54 * sScale),
            y: rocket.y + Math.sin(ang) * (44 * sScale),
            delay: 0.36 + k * 0.08,
            color: k % 2 === 0 ? '#E8A4B3' : '#FFF3C4',
          });
        }
        return;
      }

      // Classic chrysanthemum
      const vectors = createRadialBurstVectors(scaleCount(70), 1.4 * sScale, 6.2 * sScale);
      for (const v of vectors) {
        sparks.push({
          x: rocket.x,
          y: rocket.y,
          prevX: rocket.x,
          prevY: rocket.y,
          vx: v.vx,
          vy: v.vy,
          life: 0,
          maxLife: 1.4 + Math.random() * 0.7,
          size: 1.35 + Math.random() * 1.4,
          color: rocket.palette[Math.floor(Math.random() * rocket.palette.length)],
          gravity: 0.044,
          drag: 0.968,
          twinkle: true,
          drawTrail: true,
          crackleFired: false,
        });
      }
    };

    const spawnRocket = (pattern: FireworkPattern, xRatio?: number, yRatio?: number) => {
      if (rockets.length > 8 || sparks.length > sparkCap()) return;
      const paletteRoll = Math.random();
      const palette =
        paletteRoll > 0.65
          ? GOLD_PALETTE
          : paletteRoll > 0.32
          ? CREAM_PALETTE
          : ROSE_GOLD_PALETTE;
      const x =
        xRatio !== undefined
          ? width * Math.min(0.94, Math.max(0.06, xRatio))
          : width * (0.1 + Math.random() * 0.8);
      const targetY =
        yRatio !== undefined
          ? height * Math.min(0.58, Math.max(0.1, yRatio))
          : height * (0.12 + Math.random() * 0.28);

      const distY = Math.max(120, height - targetY);
      const speedY = Math.sqrt(2 * 0.08 * distY) * 0.9;

      rockets.push({
        x,
        y: height + 10,
        vx: (Math.random() - 0.5) * (xRatio !== undefined ? 0.35 : 1.15),
        vy: -Math.max(6.5, Math.min(12.2, speedY * 0.82)),
        targetY,
        color: palette[0],
        pattern,
        palette,
        trail: [],
      });
    };

    const drawBackgroundAndStars = (timeSec: number, currentMode: SkyMode) => {
      if (lastCachedMode !== currentMode || bgCanvas.width !== Math.max(1, Math.floor(width))) {
        rebuildBackgroundCache(currentMode);
      }
      ctx.drawImage(bgCanvas, 0, 0, width, height);

      for (const star of stars) {
        const twinkle = reducedMotionRef.current
          ? 1
          : 0.62 + 0.38 * Math.sin(timeSec * star.twinkleSpeed + star.phase);
        ctx.globalAlpha = star.baseAlpha * twinkle;
        ctx.fillStyle = star.color;
        if (star.radius < 1.05) {
          const s = star.radius * 1.7;
          ctx.fillRect(star.x, star.y, s, s);
        } else {
          ctx.beginPath();
          ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    };

    const drawStaticFrame = () => {
      const currentMode = modeRef.current;
      drawBackgroundAndStars(0, currentMode);
      if (currentMode === 'goodbye') {
        ctx.globalAlpha = 1;
        return;
      }
      for (const mote of dust) {
        ctx.globalAlpha = mote.alpha * 0.72;
        ctx.fillStyle = mote.color;
        ctx.beginPath();
        ctx.arc(mote.x, mote.y, mote.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      for (const p of petals) {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.w * 0.5, p.h * 0.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      drawFourPointSparkle(ctx, width * 0.16, height * 0.22, 9, '#FFD700', 0.55);
      drawFourPointSparkle(ctx, width * 0.84, height * 0.3, 11, '#FFF3DA', 0.5);
      drawFourPointSparkle(ctx, width * 0.24, height * 0.76, 8, '#F497A9', 0.48);
      ctx.globalAlpha = 1;
    };

    drawStaticRef.current = drawStaticFrame;
    resize();

    if (reducedMotion) {
      const handleStaticResize = () => {
        resize();
        drawStaticFrame();
      };
      drawStaticFrame();
      window.addEventListener('resize', handleStaticResize);
      return () => {
        drawStaticRef.current = null;
        window.removeEventListener('resize', handleStaticResize);
      };
    }

    let rafId = 0;
    let lastTime = performance.now();
    let elapsedSec = 0;
    let rocketTimer = 0;
    let queueTimer = 0;
    let sparkleTimer = 0;
    let confettiTimer = 0;
    const minFrameMs = tier === 'low' ? 32 : 24;

    const frame = (now: number) => {
      if (now - lastTime < minFrameMs) {
        rafId = window.requestAnimationFrame(frame);
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      elapsedSec += dt;

      const currentMode = modeRef.current;
      drawBackgroundAndStars(elapsedSec, currentMode);

      if (currentMode === 'goodbye') {
        launchQueueRef.current.length = 0;
        confettiBurstRef.current = 0;
        starBurstRef.current = 0;
        rockets.length = 0;
        sparks.length = 0;
        confetti.length = 0;
        flashes.length = 0;
        subBursts.length = 0;
        sparkles.length = 0;
        rafId = window.requestAnimationFrame(frame);
        return;
      }

      if (starBurstRef.current > 0) {
        starBurstRef.current = 0;
        emitStarExplosion();
      }

      if (confettiBurstRef.current > 0) {
        spawnConfetti(confettiBurstRef.current);
        confettiBurstRef.current = 0;
      }

      // Soft warm light reflections from recent firework bursts
      for (let i = flashes.length - 1; i >= 0; i--) {
        const f = flashes[i];
        f.life += dt;
        if (f.life >= f.maxLife) {
          flashes.splice(i, 1);
          continue;
        }
        const alpha = (1 - f.life / f.maxLife) * 0.14;
        const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.radius);
        g.addColorStop(0, f.color);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = alpha;
        ctx.fillStyle = g;
        ctx.fillRect(f.x - f.radius, f.y - f.radius, f.radius * 2, f.radius * 2);
      }
      ctx.globalAlpha = 1;

      // Sub-bursts for multistage fireworks
      for (let i = subBursts.length - 1; i >= 0; i--) {
        const sb = subBursts[i];
        sb.delay -= dt;
        if (sb.delay <= 0) {
          const vecs = createRadialBurstVectors(scaleCount(22), 0.9, 3.1);
          for (const v of vecs) {
            sparks.push({
              x: sb.x,
              y: sb.y,
              prevX: sb.x,
              prevY: sb.y,
              vx: v.vx,
              vy: v.vy,
              life: 0,
              maxLife: 1.0 + Math.random() * 0.4,
              size: 1.35,
              color: sb.color,
              gravity: 0.04,
              drag: 0.96,
              twinkle: true,
              drawTrail: true,
              crackleFired: true,
            });
          }
          subBursts.splice(i, 1);
        }
      }

      // Launch queued rockets
      if (launchQueueRef.current.length > 0) {
        queueTimer += dt;
        if (queueTimer >= 0.25) {
          queueTimer = 0;
          const next = launchQueueRef.current.shift();
          if (next) spawnRocket(next.pattern, next.xRatio, next.yRatio);
        }
      }

      // Ambient periodic fireworks by scene (kept completely calm during proposal and our-story)
      if (currentMode !== 'proposal' && currentMode !== 'our-story') {
        rocketTimer += dt;
        const autoInterval =
          currentMode === 'finale'
            ? tier === 'low'
              ? 1.45
              : 0.95
            : currentMode === 'opening'
            ? 5.4
            : 6.0;
        if (rocketTimer >= autoInterval) {
          rocketTimer = 0;
          const p =
            currentMode === 'opening' || currentMode === 'wish-star'
              ? 'willow'
              : ALL_PATTERNS[Math.floor(Math.random() * ALL_PATTERNS.length)];
          spawnRocket(p);
        }
      }

      // Continuous golden confetti during finale only
      if (currentMode === 'finale') {
        confettiTimer += dt;
        if (
          confettiTimer >= (tier === 'low' ? 0.72 : 0.52) &&
          confetti.length < (tier === 'low' ? 20 : 46)
        ) {
          confettiTimer = 0;
          spawnConfetti(2);
        }
      }

      // Random golden 4-point sparkles
      sparkleTimer += dt;
      if (sparkleTimer >= 0.7 && sparkles.length < 8) {
        sparkleTimer = 0;
        sparkles.push({
          x: width * (0.06 + Math.random() * 0.88),
          y: height * (0.08 + Math.random() * 0.82),
          size: 5 + Math.random() * 7.5,
          life: 0,
          maxLife: 1.5 + Math.random() * 1.1,
          color: Math.random() > 0.3 ? '#FFD700' : '#FFF3C4',
        });
      }

      // Diya-light dust motes
      for (const mote of dust) {
        mote.x += mote.vx * dt * 60;
        mote.y += mote.vy * dt * 60;
        if (mote.y < -12) {
          mote.y = height + 12;
          mote.x = Math.random() * width;
        }
        if (mote.x < -12) mote.x = width + 12;
        if (mote.x > width + 12) mote.x = -12;
        ctx.globalAlpha = mote.alpha;
        ctx.fillStyle = mote.color;
        ctx.beginPath();
        ctx.arc(mote.x, mote.y, mote.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      // Subtle slow-drifting marigold petals
      for (const p of petals) {
        p.swayPhase += dt * 0.9;
        p.rot += p.rotSpeed * dt * 60;
        p.x += (p.vx + Math.sin(p.swayPhase) * 0.25) * dt * 60;
        p.y += p.vy * dt * 60;
        if (p.y > height + 14) {
          p.y = -14;
          p.x = Math.random() * width;
        }
        if (p.x < -14) p.x = width + 14;
        if (p.x > width + 14) p.x = -14;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.w * 0.5, p.h * 0.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.globalAlpha = 1;

      // Confetti
      for (let i = confetti.length - 1; i >= 0; i--) {
        const c = confetti[i];
        c.tilt += c.tiltSpeed * dt * 60;
        c.rot += c.rotSpeed * dt * 60;
        c.x += (c.vx + Math.sin(c.tilt) * 0.5) * dt * 60;
        c.y += c.vy * dt * 60;
        if (c.y > height + 18) {
          confetti.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        ctx.scale(Math.cos(c.tilt), 1);
        ctx.globalAlpha = c.alpha;
        ctx.fillStyle = c.color;
        ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
        ctx.restore();
      }
      ctx.globalAlpha = 1;

      // Sparkle glints
      for (let i = sparkles.length - 1; i >= 0; i--) {
        const sp = sparkles[i];
        sp.life += dt;
        if (sp.life >= sp.maxLife) {
          sparkles.splice(i, 1);
          continue;
        }
        const p = sp.life / sp.maxLife;
        const alpha = p < 0.3 ? p / 0.3 : (1 - p) / 0.7;
        drawFourPointSparkle(
          ctx,
          sp.x,
          sp.y,
          sp.size * (0.6 + 0.55 * Math.sin(p * Math.PI)),
          sp.color,
          alpha * 0.78
        );
      }

      // Rockets
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 10) r.trail.shift();

        r.x += r.vx * dt * 60;
        r.y += r.vy * dt * 60;
        r.vy += 0.08 * dt * 60;

        if (r.trail.length > 1) {
          ctx.beginPath();
          ctx.moveTo(r.trail[0].x, r.trail[0].y);
          for (let j = 1; j < r.trail.length; j++) {
            ctx.lineTo(r.trail[j].x, r.trail[j].y);
          }
          ctx.strokeStyle = r.color;
          ctx.globalAlpha = 0.62;
          ctx.lineWidth = 1.7;
          ctx.stroke();
        }
        ctx.globalAlpha = 0.96;
        ctx.fillStyle = '#FFF8DC';
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;

        if (r.y <= r.targetY || r.vy >= -0.6) {
          explodeRocket(r);
          rockets.splice(i, 1);
        }
      }

      // Sparks & crackling tail sync
      let crackleQueued = false;
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life += dt;
        if (s.life >= s.maxLife) {
          sparks.splice(i, 1);
          continue;
        }
        if (!s.crackleFired && !crackleQueued && s.life / s.maxLife > 0.66) {
          s.crackleFired = true;
          crackleQueued = true;
        }

        s.prevX = s.x;
        s.prevY = s.y;
        const dragFactor = Math.pow(s.drag, dt * 60);
        s.vx *= dragFactor;
        s.vy *= dragFactor;
        s.vy += s.gravity * dt * 60;
        s.x += s.vx * dt * 60;
        s.y += s.vy * dt * 60;

        const lifeRatio = 1 - s.life / s.maxLife;
        const shimmer = s.twinkle ? 0.62 + 0.38 * Math.sin(elapsedSec * 24 + i) : 1;
        ctx.globalAlpha = Math.max(0, lifeRatio * shimmer);

        if (s.drawTrail) {
          ctx.strokeStyle = s.color;
          ctx.lineWidth = s.size * Math.max(0.45, lifeRatio);
          ctx.beginPath();
          ctx.moveTo(s.prevX, s.prevY);
          ctx.lineTo(s.x, s.y);
          ctx.stroke();
        }

        ctx.fillStyle = s.drawTrail ? '#FFF8E1' : s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * (s.drawTrail ? 0.45 : 0.9) * lifeRatio, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      rafId = window.requestAnimationFrame(frame);
    };

    const handleVisibility = () => {
      if (document.hidden) {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
        return;
      }
      if (!rafId) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(frame);
      }
    };

    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', handleVisibility);
    rafId = window.requestAnimationFrame(frame);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      data-testid="sky-canvas"
      data-sky-mode={mode}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 block h-full w-full"
    />
  );
}
