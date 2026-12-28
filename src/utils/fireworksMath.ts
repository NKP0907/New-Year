export interface VelocityVector {
  vx: number;
  vy: number;
}

export type FireworkPattern =
  | 'chrysanthemum'
  | 'peony'
  | 'willow'
  | 'glitter'
  | 'multistage'
  | 'heart';

export type PerformanceTier = 'low' | 'medium' | 'high';

/**
 * Generates parametric heart curve velocity vectors for occasional surprise fireworks.
 */
export function createHeartBurstVectors(count: number, scale: number): VelocityVector[] {
  const safeCount = Math.max(12, Math.floor(count));
  const vectors: VelocityVector[] = [];

  for (let i = 0; i < safeCount; i++) {
    const t = (Math.PI * 2 * i) / safeCount;
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y = -(
      13 * Math.cos(t) -
      5 * Math.cos(2 * t) -
      2 * Math.cos(3 * t) -
      Math.cos(4 * t)
    );
    vectors.push({ vx: x * scale, vy: y * scale });
  }

  return vectors;
}

/**
 * Generates radial burst vectors with angular spacing and optional jitter.
 */
export function createRadialBurstVectors(
  count: number,
  minSpeed: number,
  maxSpeed: number,
  randomFn: () => number = Math.random
): VelocityVector[] {
  const safeCount = Math.max(8, Math.floor(count));
  const vectors: VelocityVector[] = [];
  const spread = maxSpeed - minSpeed;

  for (let i = 0; i < safeCount; i++) {
    const baseAngle = (Math.PI * 2 * i) / safeCount;
    const angle = baseAngle + (randomFn() - 0.5) * 0.14;
    const speed = minSpeed + randomFn() * spread;
    vectors.push({
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
    });
  }

  return vectors;
}

/**
 * Generates symmetric concentric ring vectors for multi-stage bursts.
 */
export function createRingBurstVectors(count: number, speed: number): VelocityVector[] {
  const safeCount = Math.max(10, Math.floor(count));
  const vectors: VelocityVector[] = [];
  for (let i = 0; i < safeCount; i++) {
    const angle = (Math.PI * 2 * i) / safeCount;
    vectors.push({
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
    });
  }
  return vectors;
}

/**
 * Computes balloon horizontal sway using layered sine harmonics.
 */
export function computeBalloonSwayX(
  timeSec: number,
  phase: number,
  amplitude: number,
  freq = 0.62
): number {
  return (
    Math.sin(timeSec * freq + phase) * amplitude +
    Math.sin(timeSec * freq * 0.43 + phase * 1.7) * (amplitude * 0.35)
  );
}

/**
 * Advances balloon inflation value [0, 1] smoothly from airflow intensity or hold state.
 */
export function advanceBalloonInflation(
  current: number,
  inputStrength: number,
  dtSec: number,
  inflateRate = 0.48,
  gentleDeflateRate = 0.04
): number {
  const clampedCurrent = Math.min(1, Math.max(0, current));
  if (inputStrength > 0.08) {
    return Math.min(1, clampedCurrent + inputStrength * inflateRate * dtSec);
  }
  return Math.max(0, clampedCurrent - gentleDeflateRate * dtSec);
}

/**
 * Computes calibrated airflow intensity [0, 1] from average RMS mic energy.
 */
export function normalizeAirflowEnergy(
  rmsEnergy: number,
  threshold = 0.035,
  ceiling = 0.24
): number {
  if (!Number.isFinite(rmsEnergy) || rmsEnergy <= threshold) return 0;
  return Math.min(1, (rmsEnergy - threshold) / Math.max(0.01, ceiling - threshold));
}

/**
 * Classifies hardware capability so lower-end Android phones automatically scale particle counts.
 */
export function detectPerformanceTier(
  viewportWidth: number,
  hardwareConcurrency?: number,
  deviceMemoryGb?: number
): PerformanceTier {
  const cores = hardwareConcurrency ?? 4;
  const mem = deviceMemoryGb ?? 4;
  if (viewportWidth < 480 || cores <= 4 || mem <= 3) return 'low';
  if (viewportWidth < 900 || cores <= 6) return 'medium';
  return 'high';
}

export function clampDevicePixelRatio(dpr: number, maxDpr = 2): number {
  if (!Number.isFinite(dpr) || dpr <= 0) return 1;
  return Math.min(dpr, maxDpr);
}

export function clampVolume(value: number): number {
  if (!Number.isFinite(value)) return 0.5;
  return Math.min(1, Math.max(0, value));
}
