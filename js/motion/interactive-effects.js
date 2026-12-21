import { canUsePointerMotion } from './motion-core.js';

export function initializeInteractiveEffects(config) {
  if (!config?.enabled) return;
  const pointerMotion = canUsePointerMotion();

  if (pointerMotion && config.cardTilt !== false) {
    document.querySelectorAll('.card, .glass-surface, .project-card-item, .pricing-card-item, .creative-theme-card').forEach((card) => {
      if (card.dataset.tiltInitialized) return;
      card.dataset.tiltInitialized = 'true';
      card.addEventListener('pointermove', (event) => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-y * 2).toFixed(2)}deg) rotateY(${(x * 2).toFixed(2)}deg) translateY(-3px)`;
      }, { passive: true });
      card.addEventListener('pointerleave', () => { card.style.transform = ''; });
    });
  }

  if (pointerMotion && config.magneticButtons !== false) {
    document.querySelectorAll('.header-cta, .button-gradient, .pricing-final-cta .button-gradient, .creative-final-cta .button-gradient').forEach((button) => {
      if (button.dataset.magneticInitialized) return;
      button.dataset.magneticInitialized = 'true';
      button.addEventListener('pointermove', (event) => {
        const rect = button.getBoundingClientRect();
        const x = (event.clientX - (rect.left + rect.width / 2)) * 0.08;
        const y = (event.clientY - (rect.top + rect.height / 2)) * 0.08;
        button.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px)`;
      }, { passive: true });
      button.addEventListener('pointerleave', () => { button.style.transform = ''; });
    });
  }
}
