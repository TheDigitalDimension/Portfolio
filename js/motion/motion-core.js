import { loadJSON } from '../core/data-loader.js';

export async function loadMotionConfig() {
  try {
    const animations = await loadJSON('animations.json');
    return {
      enabled: true,
      smoothScrolling: true,
      scrollReveal: true,
      textReveal: true,
      customCursor: false,
      magneticButtons: true,
      imageParallax: true,
      cardTilt: true,
      animatedGradients: true,
      pageTransitions: false,
      reducedMotionSupport: true,
      defaultDuration: 600,
      revealThreshold: 0.15,
      ...(animations?.motionSystem || {})
    };
  } catch {
    return { enabled: false };
  }
}

export function canUsePointerMotion() {
  return !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    && window.matchMedia('(pointer: fine)').matches
    && window.matchMedia('(hover: hover)').matches;
}
