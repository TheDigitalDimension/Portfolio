export function getDeviceCapabilities() {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hardwareConcurrency = navigator.hardwareConcurrency || 4;
  const memory = navigator.deviceMemory || 4;
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  const coarsePointer = window.matchMedia('(pointer: coarse)').matches;
  const smallViewport = window.innerWidth < 768;

  let profile = 'high';
  if (coarsePointer || smallViewport || hardwareConcurrency <= 4 || memory <= 4) profile = 'balanced';
  if (hardwareConcurrency <= 2 || memory <= 2 || smallViewport && pixelRatio > 1.5) profile = 'low';
  if (reducedMotion) profile = 'low';
  if (smallViewport && profile === 'high') profile = 'balanced';

  return { profile, reducedMotion, coarsePointer, pixelRatio, hardwareConcurrency, memory, webglSupported: supportsWebGL() };
}

export function supportsWebGL() {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

export function getProfileSettings(profile) {
  return {
    high: { maxPixelRatio: 1.75, particles: 1, antialias: true },
    balanced: { maxPixelRatio: 1.25, particles: 0.6, antialias: true },
    low: { maxPixelRatio: 1, particles: 0.20, antialias: false }
  }[profile] || { maxPixelRatio: 1, particles: 0.25, antialias: false };
}
