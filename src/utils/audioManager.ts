import { Howl, Howler } from 'howler';
import { AUDIO_MANIFEST } from '../config/audioManifest';
import { clampVolume } from './fireworksMath';

/**
 * Howler.js audio manager for the looping background soundtrack and the soft chat-bubble pop.
 * Background music streams via html5: true and never autoplays before a user gesture.
 * chatPop uses preload: false and is loaded lazily right before the Our Story scene opens,
 * with a tiny Web Audio API fallback tone if /audio/chat-pop.wav is not provided.
 */
class AudioManager {
  private music: Howl | null = null;
  private chatPop: Howl | null = null;
  private chatPopLoaded = false;
  private chatPopAttempted = false;
  private audioCtx: AudioContext | null = null;

  private masterVolume = 1;
  private musicVolume = 0.7;
  private musicEnabled = false;
  private sfxEnabled = true;
  private soundId: number | null = null;
  private fadeTimer: number | null = null;
  private musicSuppressed = false;
  private pausedByVisibility = false;
  private visibilityListenerAttached = false;

  private readonly handleVisibilityChange = (): void => {
    if (typeof document === 'undefined') return;
    if (document.visibilityState === 'hidden') {
      if (this.fadeTimer !== null) {
        window.clearTimeout(this.fadeTimer);
        this.fadeTimer = null;
      }
      if (this.musicEnabled && this.music && this.soundId !== null && this.music.playing(this.soundId)) {
        this.music.pause(this.soundId);
        this.pausedByVisibility = true;
      }
      return;
    }

    if (this.pausedByVisibility) {
      this.pausedByVisibility = false;
      if (
        this.musicEnabled &&
        !this.musicSuppressed &&
        this.music &&
        this.soundId !== null &&
        !this.music.playing(this.soundId)
      ) {
        const target = this.getTargetMusicVolume();
        this.music.play(this.soundId);
        this.music.volume(target, this.soundId);
      }
    }
  };

  private attachVisibilityListener(): void {
    if (this.visibilityListenerAttached || typeof document === 'undefined') return;
    document.addEventListener('visibilitychange', this.handleVisibilityChange);
    this.visibilityListenerAttached = true;
  }

  private detachVisibilityListener(): void {
    if (!this.visibilityListenerAttached || typeof document === 'undefined') return;
    document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    this.visibilityListenerAttached = false;
  }

  private ensureTrack(): Howl {
    if (this.music) return this.music;
    this.attachVisibilityListener();
    this.music = new Howl({
      src: [AUDIO_MANIFEST.music.src],
      ...(AUDIO_MANIFEST.music.format ? { format: [...AUDIO_MANIFEST.music.format] } : {}),
      loop: AUDIO_MANIFEST.music.loop,
      preload: true,
      html5: true,
      volume: 0,
      onplayerror: (_id, _err) => {
        // Browser blocked autoplay until first user gesture; keep soundId so we reuse the same Audio element
      },
    });
    return this.music;
  }

  private ensureChatPop(): void {
    if (this.chatPopAttempted) return;
    this.chatPopAttempted = true;
    this.chatPop = new Howl({
      src: [AUDIO_MANIFEST.chatPop.src],
      preload: false,
      volume: AUDIO_MANIFEST.chatPop.baseVolume,
      onload: () => {
        this.chatPopLoaded = true;
      },
      onloaderror: () => {
        this.chatPopLoaded = false;
      },
    });
  }

  /**
   * Lazily initializes and loads the optional chat-pop SFX right before Our Story becomes active.
   */
  public preloadChatPop(): void {
    if (!this.sfxEnabled) return;
    this.ensureChatPop();
    if (this.chatPop && this.chatPop.state() === 'unloaded') {
      this.chatPop.load();
    }
  }

  private playChatPopFallback(): void {
    if (typeof window === 'undefined') return;
    const AudioCtx =
      window.AudioContext ||
      (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    try {
      if (!this.audioCtx) {
        this.audioCtx = new AudioCtx();
      }
      if (this.audioCtx.state === 'suspended') {
        void this.audioCtx.resume().catch(() => {
          // Ignore autoplay restriction
        });
      }
      const ctx = this.audioCtx;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(540, now);
      osc.frequency.exponentialRampToValueAtTime(860, now + 0.055);
      const peak = clampVolume(0.08 * this.masterVolume);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(Math.max(0.0002, peak), now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.095);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.11);
    } catch {
      // Ignore Web Audio fallback errors
    }
  }

  private getTargetMusicVolume(): number {
    return clampVolume(this.musicVolume * AUDIO_MANIFEST.music.baseVolume);
  }

  /**
   * Completely silences background music (e.g. on the Goodbye page) and resumes it
   * when leaving that page if the user still has music enabled.
   */
  public setMusicSuppressed(suppressed: boolean): void {
    if (this.musicSuppressed === suppressed) return;
    this.musicSuppressed = suppressed;
    if (this.fadeTimer !== null) {
      window.clearTimeout(this.fadeTimer);
      this.fadeTimer = null;
    }

    if (suppressed) {
      if (this.music && this.soundId !== null && this.music.playing(this.soundId)) {
        const track = this.music;
        const id = this.soundId;
        track.fade(track.volume(id) as number, 0, 850, id);
        this.fadeTimer = window.setTimeout(() => {
          if (this.musicSuppressed && track.playing(id)) {
            track.pause(id);
          }
          this.fadeTimer = null;
        }, 900);
      }
      return;
    }

    if (this.musicEnabled && !this.pausedByVisibility) {
      this.setMusicEnabled(true);
    }
  }

  public setMasterVolume(val: number): void {
    this.masterVolume = clampVolume(val);
    Howler.volume(this.masterVolume);
  }

  public setSfxEnabled(enabled: boolean): void {
    this.sfxEnabled = enabled;
  }

  public setMusicVolume(val: number): void {
    this.musicVolume = clampVolume(val);
    if (this.music && this.musicEnabled && this.soundId !== null) {
      this.music.fade(
        this.music.volume(this.soundId) as number,
        this.getTargetMusicVolume(),
        180,
        this.soundId
      );
    }
  }

  public setMusicEnabled(enabled: boolean): void {
    this.musicEnabled = enabled;
    this.pausedByVisibility = false;
    if (this.fadeTimer !== null) {
      window.clearTimeout(this.fadeTimer);
      this.fadeTimer = null;
    }

    if (enabled) {
      if (this.musicSuppressed) {
        return;
      }
      Howler.volume(this.masterVolume);
      const track = this.ensureTrack();
      const target = this.getTargetMusicVolume();
      if (this.soundId !== null && track.playing(this.soundId)) {
        track.fade(track.volume(this.soundId) as number, target, 550, this.soundId);
        return;
      }
      const id = this.soundId !== null ? track.play(this.soundId) : track.play();
      this.soundId = id;
      track.volume(0, id);
      track.fade(0, target, 900, id);
      return;
    }

    if (this.music && this.soundId !== null && this.music.playing(this.soundId)) {
      const track = this.music;
      const id = this.soundId;
      track.fade(track.volume(id) as number, 0, 420, id);
      this.fadeTimer = window.setTimeout(() => {
        if (!this.musicEnabled && track.playing(id)) {
          track.pause(id);
        }
        this.fadeTimer = null;
      }, 460);
    }
  }

  /**
   * Starts default-on music on the first user gesture if browser autoplay policy blocked initial playback.
   */
  public tryUnlockMusic(): void {
    if (!this.musicEnabled || this.musicSuppressed || this.pausedByVisibility) return;
    if (this.music && this.soundId !== null && this.music.playing(this.soundId)) return;
    this.setMusicEnabled(true);
  }

  public playChatPop(): void {
    if (!this.sfxEnabled || this.masterVolume <= 0.001) return;
    this.preloadChatPop();
    if (this.chatPop && this.chatPopLoaded) {
      const id = this.chatPop.play();
      this.chatPop.rate(0.95 + Math.random() * 0.12, id);
      this.chatPop.volume(AUDIO_MANIFEST.chatPop.baseVolume, id);
      return;
    }
    this.playChatPopFallback();
  }

  public dispose(): void {
    this.detachVisibilityListener();
    if (this.fadeTimer !== null) {
      window.clearTimeout(this.fadeTimer);
      this.fadeTimer = null;
    }
    if (this.music) {
      this.music.unload();
      this.music = null;
    }
    if (this.chatPop) {
      this.chatPop.unload();
      this.chatPop = null;
    }
    if (this.audioCtx) {
      void this.audioCtx.close().catch(() => {
        // Ignore close error
      });
      this.audioCtx = null;
    }
    this.chatPopLoaded = false;
    this.chatPopAttempted = false;
    this.musicSuppressed = false;
    this.pausedByVisibility = false;
    this.soundId = null;
    this.musicEnabled = false;
  }
}

export const audioManager = new AudioManager();
