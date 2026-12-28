import { useEffect, useRef, useState } from 'react';
import {
  Maximize2,
  Minimize2,
  Music,
  SlidersHorizontal,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { AudioStatusSnapshot } from '../utils/audioManager';
import {
  SCENE_METADATA,
  type SceneId,
  getSceneIndex,
  getSceneProgressRatio,
} from '../utils/sceneFlow';

interface SceneChromeProps {
  currentScene: SceneId;
  onSelectScene: (scene: SceneId) => void;
  musicEnabled: boolean;
  onToggleMusic: () => void;
  sfxEnabled: boolean;
  onToggleSfx: () => void;
  masterVolume: number;
  onMasterVolumeChange: (val: number) => void;
  musicVolume: number;
  onMusicVolumeChange: (val: number) => void;
  audioStatus: AudioStatusSnapshot;
}

export function SceneChrome({
  currentScene,
  onSelectScene,
  musicEnabled,
  onToggleMusic,
  sfxEnabled,
  onToggleSfx,
  masterVolume,
  onMasterVolumeChange,
  musicVolume,
  onMusicVolumeChange,
  audioStatus,
}: SceneChromeProps) {
  const [audioOpen, setAudioOpen] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [canFullscreen, setCanFullscreen] = useState<boolean>(false);
  const popoverRef = useRef<HTMLDivElement | null>(null);

  const index = getSceneIndex(currentScene);
  const currentMeta = SCENE_METADATA[index] ?? SCENE_METADATA[0];
  const progressPct = Math.round(getSceneProgressRatio(currentScene) * 100);
  const anySoundOn = musicEnabled || sfxEnabled;

  useEffect(() => {
    setCanFullscreen(Boolean(document.documentElement.requestFullscreen));
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  useEffect(() => {
    if (!audioOpen) return;
    const onOutside = (event: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
        setAudioOpen(false);
      }
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setAudioOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onKey);
    };
  }, [audioOpen]);

  const handleToggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore fullscreen rejection in restricted iframes
    }
  };

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-30">
        <div className="h-[2px] w-full bg-white/[0.06]">
          <div
            className="h-full bg-gradient-to-r from-[#FFD700]/75 via-[#FFD700] to-[#E8A4B3]/85 transition-all duration-700 ease-out"
            style={{ width: `${progressPct}%` }}
            aria-hidden="true"
          />
        </div>

        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-8">
          <div className="num-lining flex items-center gap-2 text-xs tracking-[0.14em] text-[#B8B8C5]">
            <span className="text-[#F3D98B]">{currentMeta.shortNumber}</span>
            <span aria-hidden="true" className="text-white/25">
              /
            </span>
            <span>05</span>
            {currentScene !== 'opening' && (
              <>
                <span aria-hidden="true" className="hidden text-white/25 sm:inline">
                  ·
                </span>
                <span className="hidden sm:inline">{currentMeta.label}</span>
              </>
            )}
          </div>

          <div className="pointer-events-auto relative flex items-center gap-2" ref={popoverRef}>
            <button
              type="button"
              onClick={() => setAudioOpen((prev) => !prev)}
              aria-expanded={audioOpen}
              aria-label="Open audio controls"
              className="subtle-glass inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-full px-3.5 py-1.5 text-xs tracking-[0.04em] text-[#E8E8F0] transition-colors hover:border-[#FFD700]/45 hover:text-white whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD700]/65"
            >
              {anySoundOn ? (
                <Volume2 className="h-3.5 w-3.5 text-[#FFD700]" aria-hidden="true" />
              ) : (
                <VolumeX className="h-3.5 w-3.5 text-[#B8B8C5]" aria-hidden="true" />
              )}
              <span>{anySoundOn ? 'Audio' : 'Muted'}</span>
            </button>

            {canFullscreen && (
              <button
                type="button"
                onClick={() => void handleToggleFullscreen()}
                aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
                className="subtle-glass inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[#B8B8C5] transition-colors hover:border-[#FFD700]/45 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD700]/65"
              >
                {isFullscreen ? (
                  <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
            )}

            {audioOpen && (
              <div
                role="dialog"
                aria-label="Audio controls"
                className="subtle-glass absolute right-0 top-12 w-68 rounded-2xl border border-[#FFD700]/22 p-4 shadow-[0_24px_64px_rgba(0,0,0,0.82)]"
              >
                {/* Master Volume */}
                <div>
                  <div className="flex items-center justify-between text-xs text-white">
                    <label
                      htmlFor="master-volume-slider"
                      className="inline-flex items-center gap-1.5 font-medium"
                    >
                      <SlidersHorizontal className="h-3.5 w-3.5 text-[#FFD700]" aria-hidden="true" />
                      Master Volume
                    </label>
                    <span className="num-lining text-[11px] text-[#B8B8C5]">
                      {Math.round(masterVolume * 100)}%
                    </span>
                  </div>
                  <input
                    id="master-volume-slider"
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={masterVolume}
                    onChange={(e) => onMasterVolumeChange(Number(e.target.value))}
                    className="gold-slider mt-1.5 w-full cursor-pointer"
                  />
                </div>

                {/* Background Music toggle + Music volume */}
                <div className="mt-4 border-t border-white/10 pt-3.5">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-white">
                      <Music className="h-3.5 w-3.5 text-[#FFD700]" aria-hidden="true" />
                      Background Music
                    </span>
                    <button
                      type="button"
                      onClick={onToggleMusic}
                      aria-pressed={musicEnabled}
                      className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD700]/60 ${
                        musicEnabled
                          ? 'border border-[#FFD700]/45 bg-[#FFD700]/20 text-[#FFD700]'
                          : 'border border-white/10 bg-white/[0.06] text-[#B8B8C5] hover:text-white'
                      }`}
                    >
                      {musicEnabled ? 'On' : 'Off'}
                    </button>
                  </div>

                  <div className="mt-2.5">
                    <div className="flex items-center justify-between text-[11px] text-[#B8B8C5]">
                      <label htmlFor="music-volume-slider">Music Volume</label>
                      <span className="num-lining">{Math.round(musicVolume * 100)}%</span>
                    </div>
                    <input
                      id="music-volume-slider"
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={musicVolume}
                      onChange={(e) => onMusicVolumeChange(Number(e.target.value))}
                      className="gold-slider mt-1.5 w-full cursor-pointer"
                    />
                  </div>
                </div>

                {/* Sound Effects toggle */}
                <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3.5">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-white">
                    <Sparkles className="h-3.5 w-3.5 text-[#E8A4B3]" aria-hidden="true" />
                    Sound Effects
                  </span>
                  <button
                    type="button"
                    onClick={onToggleSfx}
                    aria-pressed={sfxEnabled}
                    className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD700]/60 ${
                      sfxEnabled
                        ? 'border border-[#FFD700]/45 bg-[#FFD700]/20 text-[#FFD700]'
                        : 'border border-white/10 bg-white/[0.06] text-[#B8B8C5] hover:text-white'
                    }`}
                  >
                    {sfxEnabled ? 'On' : 'Off'}
                  </button>
                </div>

                {/* Honest status indicator when real audio files aren't added yet */}
                {audioStatus.initialized && audioStatus.missingAssets.length > 0 && (
                  <p className="mt-3.5 border-t border-white/10 pt-2.5 text-[10.5px] leading-[1.45] text-[#B8B8C5]/85">
                    Add licensed recordings to <code className="text-[#F3D98B]">/public/audio/</code>{' '}
                    ({audioStatus.loadedCount}/{audioStatus.totalAssets} loaded).
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      <nav
        aria-label="Experience progress"
        className="pointer-events-none fixed inset-x-0 bottom-5 z-30 flex justify-center sm:bottom-7"
      >
        <ol className="pointer-events-auto flex items-center gap-2 rounded-full bg-[#050505]/58 px-4 py-2 backdrop-blur-md">
          {SCENE_METADATA.map((meta) => {
            const isActive = meta.id === currentScene;
            return (
              <li key={meta.id} className="flex items-center">
                <button
                  type="button"
                  onClick={() => onSelectScene(meta.id)}
                  aria-current={isActive ? 'step' : undefined}
                  aria-label={`Go to step ${meta.shortNumber}: ${meta.label}`}
                  className="group flex h-5 w-5 cursor-pointer items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD700]/70"
                >
                  <span
                    className={`block rounded-full transition-all duration-300 ${
                      isActive
                        ? 'h-1.5 w-5 bg-[#FFD700] shadow-[0_0_10px_rgba(255,215,0,0.85)]'
                        : 'h-1.5 w-1.5 bg-white/30 group-hover:bg-white/75'
                    }`}
                  />
                </button>
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}
