export interface AudioTrackSpec {
  src: string;
  label: string;
  baseVolume: number;
  loop?: boolean;
}

export const AUDIO_MANIFEST = {
  music: {
    src: '/assets/aistudio/sandesh_4676928e.mp3',
    label: 'Background Music',
    baseVolume: 0.7,
    loop: true,
  },
  /** Optional soft pop file for chat bubbles; falls back to a light Web Audio tone if missing. */
  chatPop: {
    src: '/audio/chat-pop.wav',
    label: 'Chat Pop',
    baseVolume: 0.32,
  },
} as const satisfies Record<string, AudioTrackSpec>;

export const BACKGROUND_MUSIC = AUDIO_MANIFEST.music;
