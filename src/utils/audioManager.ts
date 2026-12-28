import { Howl, Howler } from 'howler';
import { AUDIO_ASSET_LIST, AUDIO_MANIFEST, type AudioAssetKey } from '../config/audioManifest';
import { clampVolume, type FireworkPattern } from './fireworksMath';

export interface AudioStatusSnapshot {
  initialized: boolean;
  loadedCount: number;
  missingAssets: string[];
  totalAssets: number;
}

type StatusListener = (snapshot: AudioStatusSnapshot) => void;

const SFX_COOLDOWN_MS: Partial<Record<AudioAssetKey, number>> = {
  fireworkLaunch: 220,
  fireworkSmall: 160,
  fireworkLarge: 220,
  fireworkCrackle: 420,
  balloonInflate: 750,
  balloonPop: 90,
  sparkle: 180,
};

/**
 * Professional Howler.js audio manager for licensed music & firework recordings.
 * Supports smooth fades, master + music volumes, overlap throttling, pitch variation,
 * and graceful fallback status when local /public/audio assets are not yet provided.
 */
class AudioManager {
  private howls = new Map<AudioAssetKey, Howl>();
  private loaded = new Set<AudioAssetKey>();
  private failed = new Set<AudioAssetKey>();
  private lastPlayAt = new Map<AudioAssetKey, number>();
  private listeners = new Set<StatusListener>();

  private initialized = false;
  private musicEnabled = false;
  private sfxEnabled = false;
  private masterVolume = 0.85;
  private musicVolume = 0.55;
  private musicSoundId: number | null = null;
  private activeSfxCount = 0;
  private readonly maxConcurrentSfx = 6;

  public subscribe(listener: StatusListener): () => void {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => {
      this.listeners.delete(listener);
    };
  }

  public getSnapshot(): AudioStatusSnapshot {
    const missingAssets = AUDIO_ASSET_LIST.filter((spec) => this.failed.has(spec.key)).map(
      (spec) => spec.filename
    );
    return {
      initialized: this.initialized,
      loadedCount: this.loaded.size,
      missingAssets,
      totalAssets: AUDIO_ASSET_LIST.length,
    };
  }

  private emit(): void {
    const snap = this.getSnapshot();
    this.listeners.forEach((fn) => fn(snap));
  }

  /**
   * Initializes Howler instances strictly after a user gesture so browsers never block audio.
   */
  public initOnUserGesture(): void {
    if (this.initialized) return;
    this.initialized = true;
    Howler.volume(this.masterVolume);

    for (const spec of AUDIO_ASSET_LIST) {
      const howl = new Howl({
        src: [spec.src],
        loop: Boolean(spec.loop),
        preload: true,
        volume: spec.category === 'music' ? 0 : spec.baseVolume,
        html5: spec.category === 'music',
        onload: () => {
          this.loaded.add(spec.key);
          this.failed.delete(spec.key);
          this.emit();
          if (spec.key === 'music' && this.musicEnabled) {
            this.playMusicWithFade();
          }
        },
        onloaderror: () => {
          this.failed.add(spec.key);
          this.loaded.delete(spec.key);
          this.emit();
        },
      });
      this.howls.set(spec.key, howl);
    }

    this.emit();
  }

  public setMasterVolume(volume: number): void {
    this.masterVolume = clampVolume(volume);
    Howler.volume(this.masterVolume);
  }

  public setMusicVolume(volume: number): void {
    this.musicVolume = clampVolume(volume);
    const music = this.howls.get('music');
    if (music && this.musicEnabled && this.loaded.has('music')) {
      const target = this.getEffectiveMusicVolume();
      music.fade(music.volume(), target, 180);
    }
  }

  private getEffectiveMusicVolume(): number {
    return clampVolume(this.musicVolume * AUDIO_MANIFEST.music.baseVolume);
  }

  public setMusicEnabled(enabled: boolean): void {
    this.musicEnabled = enabled;
    if (enabled) {
      this.initOnUserGesture();
      this.playMusicWithFade();
    } else {
      this.fadeOutMusic();
    }
  }

  public setSfxEnabled(enabled: boolean): void {
    this.sfxEnabled = enabled;
    if (enabled) {
      this.initOnUserGesture();
    }
  }

  private playMusicWithFade(): void {
    const music = this.howls.get('music');
    if (!music || !this.loaded.has('music')) return;

    const target = this.getEffectiveMusicVolume();
    if (this.musicSoundId !== null && music.playing(this.musicSoundId)) {
      music.fade(music.volume(), target, 650, this.musicSoundId);
      return;
    }

    const id = music.play();
    this.musicSoundId = id;
    music.volume(0, id);
    music.fade(0, target, 1400, id);
  }

  private fadeOutMusic(): void {
    const music = this.howls.get('music');
    if (!music || !this.loaded.has('music')) return;
    if (this.musicSoundId !== null && music.playing(this.musicSoundId)) {
      const id = this.musicSoundId;
      music.fade(music.volume(id) as number, 0, 700, id);
      window.setTimeout(() => {
        if (!this.musicEnabled && music.playing(id)) {
          music.pause(id);
        }
      }, 740);
    }
  }

  public playSfx(key: Exclude<AudioAssetKey, 'music'>, volumeScale = 1): void {
    if (!this.sfxEnabled || !this.initialized) return;
    if (!this.loaded.has(key)) return;
    if (this.activeSfxCount >= this.maxConcurrentSfx) return;

    const now = performance.now();
    const cooldown = SFX_COOLDOWN_MS[key] ?? 0;
    const prev = this.lastPlayAt.get(key) ?? 0;
    if (now - prev < cooldown) return;

    const howl = this.howls.get(key);
    const spec = AUDIO_MANIFEST[key];
    if (!howl || !spec) return;

    this.lastPlayAt.set(key, now);
    const vol = clampVolume(spec.baseVolume * volumeScale);
    const id = howl.play();
    howl.volume(vol, id);

    if (spec.rateRange) {
      const [minR, maxR] = spec.rateRange;
      howl.rate(minR + Math.random() * (maxR - minR), id);
    }

    this.activeSfxCount += 1;
    const release = () => {
      this.activeSfxCount = Math.max(0, this.activeSfxCount - 1);
    };
    howl.once('end', release, id);
    howl.once('stop', release, id);
  }

  public playFireworkLaunch(): void {
    this.playSfx('fireworkLaunch', 0.85 + Math.random() * 0.25);
  }

  public playFireworkBurst(pattern: FireworkPattern): void {
    const isLarge =
      pattern === 'chrysanthemum' ||
      pattern === 'multistage' ||
      pattern === 'willow' ||
      pattern === 'heart';
    this.playSfx(isLarge ? 'fireworkLarge' : 'fireworkSmall', 0.8 + Math.random() * 0.25);
  }

  public playFireworkCrackle(): void {
    this.playSfx('fireworkCrackle', 0.7 + Math.random() * 0.35);
  }

  public playFinaleSalvo(): void {
    this.playSfx('fireworksFinale', 0.95);
  }

  public playBalloonInflate(): void {
    this.playSfx('balloonInflate', 0.8);
  }

  public playBalloonPop(): void {
    this.playSfx('balloonPop', 0.88 + Math.random() * 0.2);
  }

  public playSparkle(): void {
    this.playSfx('sparkle', 0.85 + Math.random() * 0.2);
  }

  public playCelebration(): void {
    this.playSfx('celebration', 0.95);
  }

  public dispose(): void {
    this.howls.forEach((howl) => {
      howl.unload();
    });
    this.howls.clear();
    this.loaded.clear();
    this.failed.clear();
    this.initialized = false;
    this.musicSoundId = null;
    this.activeSfxCount = 0;
  }
}

export const audioManager = new AudioManager();
