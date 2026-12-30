/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BalloonsLayer } from './components/BalloonsLayer';
import { CursorGlow } from './components/CursorGlow';
import { SceneChrome } from './components/SceneChrome';
import { SkyCanvas } from './components/SkyCanvas';
import { OpeningScene } from './components/scenes/OpeningScene';
import { audioManager } from './utils/audioManager';
import { type SceneId, resolveInitialScene } from './utils/sceneFlow';

// Lazy-load non-opening scenes so the first screen ships with the smallest possible JS bundle
const loadOurStoryScene = () => import('./components/scenes/OurStoryScene');
const loadWishStarScene = () => import('./components/scenes/WishStarScene');
const loadProposalScene = () => import('./components/scenes/ProposalScene');
const loadFinalRevealScene = () => import('./components/scenes/FinalRevealScene');
const loadGoodbyeScene = () => import('./components/scenes/GoodbyeScene');

const OurStoryScene = lazy(() =>
  loadOurStoryScene().then((m) => ({ default: m.OurStoryScene }))
);
const WishStarScene = lazy(() =>
  loadWishStarScene().then((m) => ({ default: m.WishStarScene }))
);
const ProposalScene = lazy(() =>
  loadProposalScene().then((m) => ({ default: m.ProposalScene }))
);
const FinalRevealScene = lazy(() =>
  loadFinalRevealScene().then((m) => ({ default: m.FinalRevealScene }))
);
const GoodbyeScene = lazy(() =>
  loadGoodbyeScene().then((m) => ({ default: m.GoodbyeScene }))
);

const NEXT_SCENE_PREFETCH: Partial<Record<SceneId, () => Promise<unknown>>> = {
  opening: loadOurStoryScene,
  'our-story': loadWishStarScene,
  'wish-star': loadProposalScene,
  proposal: loadFinalRevealScene,
  finale: loadGoodbyeScene,
};

function scheduleIdleWork(callback: () => void, timeoutFallbackMs: number): () => void {
  if (typeof window === 'undefined') return () => {};
  const win = window as Window & {
    requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
    cancelIdleCallback?: (id: number) => void;
  };
  if (win.requestIdleCallback && win.cancelIdleCallback) {
    const id = win.requestIdleCallback(callback, { timeout: timeoutFallbackMs });
    return () => win.cancelIdleCallback?.(id);
  }
  const timerId = window.setTimeout(callback, timeoutFallbackMs);
  return () => window.clearTimeout(timerId);
}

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

  // Defer ambient canvas, cursor glow, and balloons a beat after first paint
  const [ambientReady, setAmbientReady] = useState<boolean>(false);

  // Background music is on by default (with first-gesture fallback if browser blocks autoplay)
  const [musicEnabled, setMusicEnabled] = useState<boolean>(true);
  const [proposalAnswer, setProposalAnswer] = useState<'yes' | 'needs-time' | null>(null);

  const [burstTrigger, setBurstTrigger] = useState<number>(0);
  const [grandSalvoTrigger, setGrandSalvoTrigger] = useState<number>(0);
  const [starBurstTrigger, setStarBurstTrigger] = useState<number>(0);
  const [proposalCelebrationTrigger, setProposalCelebrationTrigger] = useState<number>(0);
  const [clusterTrigger, setClusterTrigger] = useState<number>(0);
  const [isSweeping, setIsSweeping] = useState<boolean>(false);

  const sweepTimerRef = useRef<number | null>(null);
  const acceptTimerRef = useRef<number | null>(null);

  const clearPendingTimers = useCallback(() => {
    if (sweepTimerRef.current !== null) {
      window.clearTimeout(sweepTimerRef.current);
      sweepTimerRef.current = null;
    }
    if (acceptTimerRef.current !== null) {
      window.clearTimeout(acceptTimerRef.current);
      acceptTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return scheduleIdleWork(() => setAmbientReady(true), 80);
  }, []);

  useEffect(() => {
    const initial = resolveInitialScene(
      typeof window !== 'undefined' ? window.location.search : ''
    );
    audioManager.setMusicSuppressed(initial === 'goodbye');
    audioManager.setMusicEnabled(true);
    return () => {
      clearPendingTimers();
      audioManager.dispose();
    };
  }, [clearPendingTimers]);

  // If the browser blocked initial autoplay, start music on the very first user gesture
  useEffect(() => {
    if (!musicEnabled) return;
    const unlock = (event: Event) => {
      const target = event.target as Element | null;
      if (target?.closest('[data-music-toggle]')) return;
      audioManager.tryUnlockMusic();
    };
    window.addEventListener('pointerdown', unlock, { once: true, passive: true });
    window.addEventListener('keydown', unlock, { once: true, passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, [musicEnabled]);

  useEffect(() => {
    document.body.dataset.scene = scene;
    audioManager.setMusicSuppressed(scene === 'goodbye');
  }, [scene]);

  // Prefetch the next scene chunk once the current scene has settled
  useEffect(() => {
    const loader = NEXT_SCENE_PREFETCH[scene];
    if (!loader) return;
    let cancelIdle: (() => void) | null = null;
    const delayId = window.setTimeout(() => {
      cancelIdle = scheduleIdleWork(() => {
        void loader().catch(() => {
          // Ignore prefetch failure; React.lazy retries on navigation
        });
      }, 400);
    }, 350);

    return () => {
      window.clearTimeout(delayId);
      cancelIdle?.();
    };
  }, [scene]);

  const triggerSweep = useCallback(() => {
    if (reducedMotion) return;
    if (sweepTimerRef.current !== null) {
      window.clearTimeout(sweepTimerRef.current);
      sweepTimerRef.current = null;
    }
    setIsSweeping(true);
    sweepTimerRef.current = window.setTimeout(() => {
      setIsSweeping(false);
      sweepTimerRef.current = null;
    }, 950);
  }, [reducedMotion]);

  const handleToggleMusic = useCallback(() => {
    setMusicEnabled((prev) => {
      const next = !prev;
      audioManager.setMusicEnabled(next);
      return next;
    });
  }, []);

  // Scene 1 -> Scene 2 ("our-story")
  const handleEnterMagic = useCallback(() => {
    if (acceptTimerRef.current !== null) {
      window.clearTimeout(acceptTimerRef.current);
      acceptTimerRef.current = null;
    }
    setProposalAnswer(null);
    audioManager.tryUnlockMusic();
    audioManager.preloadChatPop();

    setScene('our-story');
    setBurstTrigger((prev) => prev + 1);
    triggerSweep();
  }, [triggerSweep]);

  const handleGrandFinale = useCallback(() => {
    setGrandSalvoTrigger((prev) => prev + 1);
    setClusterTrigger((prev) => prev + 1);
  }, []);

  const handleStarTap = useCallback(() => {
    setStarBurstTrigger((prev) => prev + 1);
  }, []);

  const handleGoToProposal = useCallback(() => {
    setScene('proposal');
    triggerSweep();
  }, [triggerSweep]);

  const handleAcceptProposal = useCallback(() => {
    setProposalAnswer('yes');
    setProposalCelebrationTrigger((prev) => prev + 1);
    triggerSweep();

    if (acceptTimerRef.current !== null) {
      window.clearTimeout(acceptTimerRef.current);
      acceptTimerRef.current = null;
    }
    acceptTimerRef.current = window.setTimeout(() => {
      acceptTimerRef.current = null;
      setScene('finale');
      setGrandSalvoTrigger((prev) => prev + 1);
      setClusterTrigger((prev) => prev + 1);
    }, reducedMotion ? 320 : 1450);
  }, [reducedMotion, triggerSweep]);

  const handleNeedsTime = useCallback(() => {
    setProposalAnswer('needs-time');
    if (acceptTimerRef.current !== null) {
      window.clearTimeout(acceptTimerRef.current);
      acceptTimerRef.current = null;
    }
  }, []);

  const handleContinueAfterNeedsTime = useCallback(() => {
    if (acceptTimerRef.current !== null) {
      window.clearTimeout(acceptTimerRef.current);
      acceptTimerRef.current = null;
    }
    setScene('finale');
    triggerSweep();
  }, [triggerSweep]);

  const handleGoToGoodbye = useCallback(() => {
    if (acceptTimerRef.current !== null) {
      window.clearTimeout(acceptTimerRef.current);
      acceptTimerRef.current = null;
    }
    audioManager.setMusicSuppressed(true);
    setScene('goodbye');
  }, []);

  const handleReplay = useCallback(() => {
    if (acceptTimerRef.current !== null) {
      window.clearTimeout(acceptTimerRef.current);
      acceptTimerRef.current = null;
    }
    setProposalAnswer(null);
    audioManager.setMusicSuppressed(false);
    setScene('opening');
    triggerSweep();
  }, [triggerSweep]);

  const handleSelectScene = useCallback(
    (target: SceneId) => {
      if (target === scene) return;
      if (acceptTimerRef.current !== null) {
        window.clearTimeout(acceptTimerRef.current);
        acceptTimerRef.current = null;
      }
      audioManager.setMusicSuppressed(target === 'goodbye');
      if (target === 'our-story') {
        audioManager.preloadChatPop();
      }
      setScene(target);
      if (target === 'finale') {
        setGrandSalvoTrigger((prev) => prev + 1);
        setClusterTrigger((prev) => prev + 1);
      }
    },
    [scene]
  );

  // Hide ambient floating balloons during calm/focused/quiet scenes
  const showFloatingBalloons =
    ambientReady &&
    scene !== 'opening' &&
    scene !== 'wish-star' &&
    scene !== 'proposal' &&
    scene !== 'goodbye';

  return (
    <div className="relative min-h-dvh w-full overflow-x-hidden bg-[#0D0408] text-[#FFF8F0]">
      {ambientReady && (
        <>
          <SkyCanvas
            mode={scene}
            burstTrigger={burstTrigger}
            grandSalvoTrigger={grandSalvoTrigger}
            starBurstTrigger={starBurstTrigger}
            proposalCelebrationTrigger={proposalCelebrationTrigger}
            launchRequest={null}
            reducedMotion={reducedMotion}
          />

          <CursorGlow reducedMotion={reducedMotion} />

          <BalloonsLayer
            active={showFloatingBalloons}
            releaseClusterTrigger={clusterTrigger}
            reducedMotion={reducedMotion}
          />
        </>
      )}

      {isSweeping && scene !== 'goodbye' && (
        <div
          aria-hidden="true"
          className="animate-light-sweep pointer-events-none fixed inset-0 z-20 bg-[radial-gradient(circle_at_center,rgba(255,196,84,0.22)_0%,rgba(244,151,169,0.08)_38%,transparent_72%)]"
        />
      )}

      <SceneChrome
        currentScene={scene}
        onSelectScene={handleSelectScene}
        musicEnabled={musicEnabled}
        onToggleMusic={handleToggleMusic}
      />

      <main className="pointer-events-none relative z-20 w-full">
        <AnimatePresence mode="wait">
          <motion.div
            key={scene}
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0 }}
            transition={{
              duration: reducedMotion ? 0 : scene === 'goodbye' ? 0.9 : 0.45,
              ease: [0.16, 1, 0.3, 1],
            }}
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

            {scene !== 'opening' && (
              <Suspense fallback={<div className="min-h-dvh w-full" aria-hidden="true" />}>
                {scene === 'our-story' && (
                  <div className="pointer-events-auto">
                    <OurStoryScene
                      onChatPop={() => audioManager.playChatPop()}
                      onNext={() => {
                        setScene('wish-star');
                        triggerSweep();
                      }}
                      reducedMotion={reducedMotion}
                    />
                  </div>
                )}

                {scene === 'wish-star' && (
                  <div className="pointer-events-auto">
                    <WishStarScene
                      onStarTap={handleStarTap}
                      onNext={handleGoToProposal}
                      reducedMotion={reducedMotion}
                    />
                  </div>
                )}

                {scene === 'proposal' && (
                  <div className="pointer-events-auto">
                    <ProposalScene
                      onAccept={handleAcceptProposal}
                      onNeedsTime={handleNeedsTime}
                      onContinueAfterNeedsTime={handleContinueAfterNeedsTime}
                      reducedMotion={reducedMotion}
                    />
                  </div>
                )}

                {scene === 'finale' && (
                  <FinalRevealScene
                    proposalAnswer={proposalAnswer}
                    onCelebrateAgain={handleGrandFinale}
                    onContinue={handleGoToGoodbye}
                    reducedMotion={reducedMotion}
                  />
                )}

                {scene === 'goodbye' && (
                  <div className="pointer-events-auto">
                    <GoodbyeScene
                      onReplay={handleReplay}
                      reducedMotion={reducedMotion}
                    />
                  </div>
                )}
              </Suspense>
            )}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
