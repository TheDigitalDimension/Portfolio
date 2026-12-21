export function createThreeDebug(sceneData) {
  if (!import.meta.env?.DEV) return null;
  return {
    logStatus(message, data = {}) {
      console.info(`[Three.js] ${message}`, data);
    },
    activeSceneCount: sceneData?.activeSceneCount || 0
  };
}
