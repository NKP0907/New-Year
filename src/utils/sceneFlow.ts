export const SCENE_IDS = [
  'opening',
  'our-story',
  'wish-star',
  'proposal',
  'finale',
  'goodbye',
] as const;

export type SceneId = (typeof SCENE_IDS)[number];

export interface SceneMeta {
  id: SceneId;
  label: string;
  shortNumber: string;
}

export const SCENE_METADATA: readonly SceneMeta[] = [
  { id: 'opening', label: 'Opening', shortNumber: '01' },
  { id: 'our-story', label: 'Our Story', shortNumber: '02' },
  { id: 'wish-star', label: 'Make a Wish', shortNumber: '03' },
  { id: 'proposal', label: 'One Question', shortNumber: '04' },
  { id: 'finale', label: 'Hello 2027', shortNumber: '05' },
  { id: 'goodbye', label: 'Goodbye', shortNumber: '06' },
] as const;

export function getSceneIndex(id: SceneId): number {
  return SCENE_IDS.indexOf(id);
}

export function getNextScene(id: SceneId): SceneId | null {
  const idx = getSceneIndex(id);
  if (idx < 0 || idx >= SCENE_IDS.length - 1) return null;
  return SCENE_IDS[idx + 1];
}

export function getPreviousScene(id: SceneId): SceneId | null {
  const idx = getSceneIndex(id);
  if (idx <= 0) return null;
  return SCENE_IDS[idx - 1];
}

export function getSceneProgressRatio(id: SceneId): number {
  const idx = getSceneIndex(id);
  if (idx < 0) return 0;
  return (idx + 1) / SCENE_IDS.length;
}

/**
 * Resolves initial scene from URL query params (?autostart=1 or ?scene=1..6 or named id).
 */
export function resolveInitialScene(search: string): SceneId {
  const params = new URLSearchParams(search);
  const explicitScene = params.get('scene');
  if (explicitScene) {
    const parsed = Number.parseInt(explicitScene, 10);
    if (Number.isInteger(parsed) && parsed >= 1 && parsed <= SCENE_IDS.length) {
      return SCENE_IDS[parsed - 1];
    }
    if ((SCENE_IDS as readonly string[]).includes(explicitScene)) {
      return explicitScene as SceneId;
    }
  }
  if (params.get('autostart') === '1') {
    return 'our-story';
  }
  return 'opening';
}
