export interface AudioTrackSpec {
  src: string;
  label: string;
  baseVolume: number;
  loop?: boolean;
  format?: readonly string[];
}

export const AUDIO_MANIFEST = {
  music: {
    src: '/assets/aistudio/WhatsApp_Audio_2026-12-30_at_10.11.51_PM_99198ddc.mpeg',
    label: 'Background Music',
    baseVolume: 0.7,
    loop: true,
    format: ['mp3'],
  },
  /** Optional soft pop file for chat bubbles; falls back to a light Web Audio tone if missing. */
  chatPop: {
    src: '/audio/chat-pop.wav',
    label: 'Chat Pop',
    baseVolume: 0.32,
  },
} as const satisfies Record<string, AudioTrackSpec>;

export const BACKGROUND_MUSIC = AUDIO_MANIFEST.music;
