import { loadJSON } from '../core/data-loader.js';
import { SceneManager } from './scene-manager.js';

const activeScenes = new Map();

export async function createScene(options = {}) {
  if (!options.id) throw new Error('A 3D scene id is required.');

  const sceneData = await loadJSON('three-scenes.json').catch(() => ({ scenes: [] }));
  const configured = sceneData.scenes?.find((scene) => scene.id === options.id) || {};
  const config = {
    ...configured,
    ...options.config,
    id: options.id,
    enabled: options.enabled ?? configured.enabled
  };

  let container = options.container;
  if (typeof container === 'string') container = document.querySelector(container);
  if (!container && config.container) {
    container = typeof config.container === 'string' ? document.querySelector(config.container) : config.container;
  }
  if (!container) throw new Error(`No container found for 3D scene: ${options.id}`);

  container.classList.add('three-loading');
  const scene = new SceneManager(container, config);

  try {
    await scene.initialize();
  } catch (error) {
    container.classList.remove('three-loading');
    container.classList.add('three-fallback');
    container.dataset.sceneStatus = 'fallback';
    console.error(error);
  } finally {
    container.classList.remove('three-loading');
  }

  activeScenes.set(options.id, scene);
  return scene;
}

export function destroyScene(id) {
  const scene = activeScenes.get(id);
  scene?.destroy();
  activeScenes.delete(id);
}

export function destroyAllScenes() {
  for (const scene of activeScenes.values()) scene.destroy();
  activeScenes.clear();
}

export function getActiveSceneCount() {
  return activeScenes.size;
}
