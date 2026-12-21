import { loadMotionConfig } from './motion-core.js';
import { initializeScrollReveal } from './scroll-reveal.js';
import { initializeTextReveal } from './text-reveal.js';
import { initializeInteractiveEffects } from './interactive-effects.js';
import { initializeCursor } from './cursor-effects.js';
import { initializeParallax } from './parallax-effects.js';
import { initializePageTransitions } from './page-transitions.js';

export async function initializeMotionSystem() {
  const config = await loadMotionConfig();
  if (!config.enabled) return config;

  initializeTextReveal(config);
  initializeScrollReveal(config);
  initializeInteractiveEffects(config);
  initializeCursor(config);
  initializeParallax(config);
  initializePageTransitions(config);

  if (config.smoothScrolling && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.documentElement.style.scrollBehavior = 'smooth';
  }
  if (config.animatedGradients) document.documentElement.classList.add('motion-gradients');
  return config;
}
