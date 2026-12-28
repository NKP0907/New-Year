export type AudioAssetKey =
  | 'music'
  | 'fireworkLaunch'
  | 'fireworkSmall'
  | 'fireworkLarge'
  | 'fireworkCrackle'
  | 'fireworksFinale'
  | 'balloonInflate'
  | 'balloonPop'
  | 'sparkle'
  | 'celebration';

export interface AudioAssetSpec {
  key: AudioAssetKey;
  filename: string;
  src: string;
  label: string;
  category: 'music' | 'sfx';
  baseVolume: number;
  loop?: boolean;
  rateRange?: readonly [number, number];
}

export const AUDIO_MANIFEST: Record<AudioAssetKey, AudioAssetSpec> = {
  music: {
    key: 'music',
    filename: 'romantic-original-instrumental.mp3',
    src: '/audio/romantic-original-instrumental.mp3',
    label: 'Background Score',
    category: 'music',
    baseVolume: 0.42,
    loop: true,
  },
  fireworkLaunch: {
    key: 'fireworkLaunch',
    filename: 'firework-launch.wav',
    src: '/audio/firework-launch.wav',
    label: 'Firework Launch',
    category: 'sfx',
    baseVolume: 0.36,
    rateRange: [0.92, 1.08],
  },
  fireworkSmall: {
    key: 'fireworkSmall',
    filename: 'firework-small-explosion.wav',
    src: '/audio/firework-small-explosion.wav',
    label: 'Small Firework Burst',
    category: 'sfx',
    baseVolume: 0.48,
    rateRange: [0.88, 1.12],
  },
  fireworkLarge: {
    key: 'fireworkLarge',
    filename: 'firework-large-explosion.wav',
    src: '/audio/firework-large-explosion.wav',
    label: 'Large Firework Burst',
    category: 'sfx',
    baseVolume: 0.56,
    rateRange: [0.9, 1.06],
  },
  fireworkCrackle: {
    key: 'fireworkCrackle',
    filename: 'firework-crackling.wav',
    src: '/audio/firework-crackling.wav',
    label: 'Crackling Sparkle Tail',
    category: 'sfx',
    baseVolume: 0.28,
    rateRange: [0.92, 1.1],
  },
  fireworksFinale: {
    key: 'fireworksFinale',
    filename: 'fireworks-finale.wav',
    src: '/audio/fireworks-finale.wav',
    label: 'Grand Finale Fireworks',
    category: 'sfx',
    baseVolume: 0.62,
  },
  balloonInflate: {
    key: 'balloonInflate',
    filename: 'balloon-inflate.wav',
    src: '/audio/balloon-inflate.wav',
    label: 'Balloon Inflate',
    category: 'sfx',
    baseVolume: 0.34,
    rateRange: [0.96, 1.06],
  },
  balloonPop: {
    key: 'balloonPop',
    filename: 'balloon-pop.wav',
    src: '/audio/balloon-pop.wav',
    label: 'Balloon Pop',
    category: 'sfx',
    baseVolume: 0.44,
    rateRange: [0.94, 1.12],
  },
  sparkle: {
    key: 'sparkle',
    filename: 'sparkle.wav',
    src: '/audio/sparkle.wav',
    label: 'Magical Sparkle',
    category: 'sfx',
    baseVolume: 0.42,
    rateRange: [0.95, 1.08],
  },
  celebration: {
    key: 'celebration',
    filename: 'celebration.wav',
    src: '/audio/celebration.wav',
    label: 'Celebration Chime',
    category: 'sfx',
    baseVolume: 0.55,
  },
};

export const AUDIO_ASSET_LIST: readonly AudioAssetSpec[] = Object.values(AUDIO_MANIFEST);
