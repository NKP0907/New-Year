import { useEffect, useState } from 'react';
import {
  Maximize2,
  Minimize2,
  Volume2,
  VolumeX,
} from 'lucide-react';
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
}

export function SceneChrome({
  currentScene,
  onSelectScene,
  musicEnabled,
  onToggleMusic,
}: SceneChromeProps) {
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [canFullscreen, setCanFullscreen] = useState<boolean>(false);

  const index = getSceneIndex(currentScene);
  const currentMeta = SCENE_METADATA[index] ?? SCENE_METADATA[0];
  const progressPct = Math.round(getSceneProgressRatio(currentScene) * 100);

  useEffect(() => {
    setCanFullscreen(Boolean(document.documentElement.requestFullscreen));
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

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
            className="h-full bg-gradient-to-r from-[#FFD700]/75 via-[#FFD700] to-[#F497A9]/85 transition-all duration-700 ease-out"
            style={{ width: `${progressPct}%` }}
            aria-hidden="true"
          />
        </div>

        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-8">
          <div className="num-lining flex items-center gap-2 text-xs tracking-[0.14em] text-[#D8BEB8]">
            <span className="text-[#FFD98A]">{currentMeta.shortNumber}</span>
            <span aria-hidden="true" className="text-[#FFF3DA]/30">
              /
            </span>
            <span>{String(SCENE_METADATA.length).padStart(2, '0')}</span>
            {currentScene !== 'opening' && (
              <>
                <span aria-hidden="true" className="hidden text-[#FFF3DA]/30 sm:inline">
                  ·
                </span>
                <span className="hidden sm:inline">{currentMeta.label}</span>
              </>
            )}
          </div>

          {/* Right controls: One-click round Music toggle (pages 1-5) + Fullscreen */}
          <div className="pointer-events-auto relative flex items-center gap-2">
            {currentScene !== 'goodbye' && (
              <button
                type="button"
                data-music-toggle="true"
                onClick={onToggleMusic}
                aria-pressed={musicEnabled}
                aria-label={musicEnabled ? 'Mute music' : 'Play music'}
                className={`subtle-glass inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD700]/75 ${
                  musicEnabled
                    ? 'border-[#FFD700]/55 text-[#FFD700] shadow-[0_0_16px_rgba(255,200,80,0.25)]'
                    : 'text-[#D8BEB8] hover:border-[#FFD700]/45 hover:text-white'
                }`}
              >
                {musicEnabled ? (
                  <Volume2 className="h-4 w-4" fill="currentColor" fillOpacity={0.22} aria-hidden="true" />
                ) : (
                  <VolumeX className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            )}

            {canFullscreen && (
              <button
                type="button"
                onClick={() => void handleToggleFullscreen()}
                aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
                className="subtle-glass inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[#D8BEB8] transition-colors hover:border-[#FFD700]/45 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD700]/65"
              >
                {isFullscreen ? (
                  <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
            )}
          </div>
        </div>
      </header>

      <nav
        aria-label="Experience progress"
        className="pointer-events-none fixed inset-x-0 bottom-5 z-30 flex justify-center sm:bottom-7"
      >
        <ol className="pointer-events-auto flex items-center gap-2 rounded-full border border-[#FFD700]/14 bg-[#14050A]/72 px-4 py-2 backdrop-blur-md">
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
