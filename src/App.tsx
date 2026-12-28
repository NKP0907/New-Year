/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BalloonsLayer } from './components/BalloonsLayer';
import { CursorGlow } from './components/CursorGlow';
import { SceneChrome } from './components/SceneChrome';
import { SkyCanvas, type FireworkLaunchRequest } from './components/SkyCanvas';
import { BalloonWishScene } from './components/scenes/BalloonWishScene';
import { FinalRevealScene } from './components/scenes/FinalRevealScene';
import { FireworksScene } from './components/scenes/FireworksScene';
import { OpeningScene } from './components/scenes/OpeningScene';
import { WishStarScene } from './components/scenes/WishStarScene';
import { audioManager, type AudioStatusSnapshot } from './utils/audioManager';
import type { FireworkPattern } from './utils/fireworksMath';
import { type SceneId, resolveInitialScene } from './utils/sceneFlow';

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handler = (event: MediaQueryListEvent) => setReduced(event.matches);
    mql.addEventListener('change', handler);
    return () => mql.removeEventListener('change', handler);
  }, []);

  return reduced;
}

export default function App() {
  const reducedMotion = usePrefersReducedMotion();
  const [scene, setScene] = useState<SceneId>(() =>
    resolveInitialScene(typeof window !== 'undefined' ? window.location.search : '')
  );

  // Audio strictly muted until explicit user interaction
  const [musicEnabled, setMusicEnabled] = useState<boolean>(false);
  const [sfxEnabled, setSfxEnabled] = useState<boolean>(false);
  const [masterVolume, setMasterVolume] = useState<number>(0.85);
  const [musicVolume, setMusicVolume] = useState<number>(0.55);
  const [audioStatus, setAudioStatus] = useState<AudioStatusSnapshot>(() =>
    audioManager.getSnapshot()
  );

  const [burstTrigger, setBurstTrigger] = useState<number>(0);
  const [grandSalvoTrigger, setGrandSalvoTrigger] = useState<number>(0);
  const [starBurstTrigger, setStarBurstTrigger] = useState<number>(0);
  const [clusterTrigger, setClusterTrigger] = useState<number>(0);
  const [launchRequest, setLaunchRequest] = useState<FireworkLaunchRequest | null>(null);
  const launchIdRef = useRef<number>(1);
  const [isSweeping, setIsSweeping] = useState<boolean>(false);

  useEffect(() => {
    const unsubscribe = audioManager.subscribe(setAudioStatus);
    return () => {
      unsubscribe();
      audioManager.dispose();
    };
  }, []);

  useEffect(() => {
    document.body.dataset.scene = scene;
  }, [scene]);

  const triggerSweep = useCallback(() => {
    if (reducedMotion) return;
    setIsSweeping(true);
    window.setTimeout(() => setIsSweeping(false), 950);
  }, [reducedMotion]);

  const handleToggleMusic = useCallback(() => {
    setMusicEnabled((prev) => {
      const next = !prev;
      audioManager.setMusicEnabled(next);
      return next;
    });
  }, []);

  const handleToggleSfx = useCallback(() => {
    setSfxEnabled((prev) => {
      const next = !prev;
      audioManager.setSfxEnabled(next);
      if (next) audioManager.playSparkle();
      return next;
    });
  }, []);

  const handleMasterVolumeChange = useCallback((val: number) => {
    setMasterVolume(val);
    audioManager.setMasterVolume(val);
  }, []);

  const handleMusicVolumeChange = useCallback((val: number) => {
    setMusicVolume(val);
    audioManager.setMusicVolume(val);
  }, []);

  const handleFireworkLaunch = useCallback(() => {
    audioManager.playFireworkLaunch();
  }, []);

  const handleFireworkExplode = useCallback((pattern: FireworkPattern) => {
    audioManager.playFireworkBurst(pattern);
  }, []);

  const handleFireworkCrackle = useCallback(() => {
    audioManager.playFireworkCrackle();
  }, []);

  // Scene 1 -> Scene 2 (activates Howler audio, balloons & intro firework)
  const handleEnterMagic = useCallback(() => {
    audioManager.setMasterVolume(masterVolume);
    audioManager.setMusicVolume(musicVolume);
    setMusicEnabled(true);
    setSfxEnabled(true);
    audioManager.setMusicEnabled(true);
    audioManager.setSfxEnabled(true);
    audioManager.playCelebration();

    setScene('balloons');
    setBurstTrigger((prev) => prev + 1);
    setClusterTrigger((prev) => prev + 1);
    triggerSweep();
  }, [masterVolume, musicVolume, triggerSweep]);

  const handleLaunchAt = useCallback(
    (xRatio: number, yRatio: number, pattern?: FireworkPattern) => {
      setLaunchRequest({
        id: launchIdRef.current++,
        xRatio,
        yRatio,
        pattern,
      });
    },
    []
  );

  const handleGrandFinale = useCallback(() => {
    audioManager.playFinaleSalvo();
    setGrandSalvoTrigger((prev) => prev + 1);
    setClusterTrigger((prev) => prev + 1);
  }, []);

  const handleStarTap = useCallback(() => {
    audioManager.playSparkle();
    setStarBurstTrigger((prev) => prev + 1);
  }, []);

  const handleGoToFinale = useCallback(() => {
    audioManager.playCelebration();
    setScene('finale');
    setGrandSalvoTrigger((prev) => prev + 1);
    setClusterTrigger((prev) => prev + 1);
    triggerSweep();
  }, [triggerSweep]);

  const handleReplay = useCallback(() => {
    audioManager.playSparkle();
    setScene('opening');
    triggerSweep();
  }, [triggerSweep]);

  const handleSelectScene = useCallback(
    (target: SceneId) => {
      if (target === scene) return;
      audioManager.playSparkle();
      setScene(target);
      if (target === 'finale') {
        setGrandSalvoTrigger((prev) => prev + 1);
      } else if (target === 'balloons') {
        setClusterTrigger((prev) => prev + 1);
      }
    },
    [scene]
  );

  const showFloatingBalloons = scene !== 'opening' && scene !== 'wish-star';

  return (
    <div className="relative min-h-dvh w-full overflow-x-hidden bg-[#040406] text-white">
      <SkyCanvas
        mode={scene}
        burstTrigger={burstTrigger}
        grandSalvoTrigger={grandSalvoTrigger}
        starBurstTrigger={starBurstTrigger}
        launchRequest={launchRequest}
        reducedMotion={reducedMotion}
        onFireworkLaunch={handleFireworkLaunch}
        onFireworkExplode={handleFireworkExplode}
        onFireworkCrackle={handleFireworkCrackle}
      />

      <CursorGlow reducedMotion={reducedMotion} />

      <BalloonsLayer
        active={showFloatingBalloons}
        releaseClusterTrigger={clusterTrigger}
        reducedMotion={reducedMotion}
        onBalloonPop={() => audioManager.playBalloonPop()}
      />

      {isSweeping && (
        <div
          aria-hidden="true"
          className="animate-light-sweep pointer-events-none fixed inset-0 z-20 bg-[radial-gradient(circle_at_center,rgba(255,215,0,0.2)_0%,rgba(232,164,179,0.05)_36%,transparent_72%)]"
        />
      )}

      <SceneChrome
        currentScene={scene}
        onSelectScene={handleSelectScene}
        musicEnabled={musicEnabled}
        onToggleMusic={handleToggleMusic}
        sfxEnabled={sfxEnabled}
        onToggleSfx={handleToggleSfx}
        masterVolume={masterVolume}
        onMasterVolumeChange={handleMasterVolumeChange}
        musicVolume={musicVolume}
        onMusicVolumeChange={handleMusicVolumeChange}
        audioStatus={audioStatus}
      />

      <main className="pointer-events-none relative z-20 w-full">
        <AnimatePresence mode="wait">
          <motion.div
            key={scene}
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="w-full"
          >
            {scene === 'opening' && (
              <div className="pointer-events-auto">
                <OpeningScene
                  onEnter={handleEnterMagic}
                  reducedMotion={reducedMotion}
                />
              </div>
            )}

            {scene === 'balloons' && (
              <BalloonWishScene
                onNext={() => {
                  audioManager.playSparkle();
                  setScene('fireworks');
                  setBurstTrigger((prev) => prev + 1);
                  triggerSweep();
                }}
                onInflateCue={() => audioManager.playBalloonInflate()}
                onReleaseBalloon={() => {
                  audioManager.playSparkle();
                  setClusterTrigger((prev) => prev + 1);
                  setBurstTrigger((prev) => prev + 1);
                }}
                reducedMotion={reducedMotion}
              />
            )}

            {scene === 'fireworks' && (
              <FireworksScene
                onLaunchAt={handleLaunchAt}
                onGrandFinale={handleGrandFinale}
                onNext={() => {
                  audioManager.playSparkle();
                  setScene('wish-star');
                  triggerSweep();
                }}
              />
            )}

            {scene === 'wish-star' && (
              <div className="pointer-events-auto">
                <WishStarScene
                  onStarTap={handleStarTap}
                  onNext={handleGoToFinale}
                  reducedMotion={reducedMotion}
                />
              </div>
            )}

            {scene === 'finale' && (
              <FinalRevealScene
                onCelebrateAgain={handleGrandFinale}
                onReplay={handleReplay}
                reducedMotion={reducedMotion}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
