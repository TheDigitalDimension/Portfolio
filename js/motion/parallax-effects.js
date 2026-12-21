import { canUsePointerMotion } from './motion-core.js';

export function initializeParallax(config) {
  if (!config?.enabled || config.imageParallax === false || !canUsePointerMotion()) return;
  const elements = Array.from(document.querySelectorAll('.home-hero-scene, .project-detail-hero-visual, .creative-hero-visual, .projects-hero-visual'));
  if (!elements.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => entry.target.dataset.parallaxVisible = entry.isIntersecting ? 'true' : 'false');
  }, { rootMargin: '100px 0px' });

  elements.forEach((element) => {
    observer.observe(element);
    element.addEventListener('pointermove', (event) => {
      if (element.dataset.parallaxVisible !== 'true') return;
      const rect = element.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width - 0.5) * 8;
      const y = ((event.clientY - rect.top) / rect.height - 0.5) * 8;
      element.style.setProperty('--motion-parallax-x', `${x}px`);
      element.style.setProperty('--motion-parallax-y', `${y}px`);
    }, { passive: true });
    element.addEventListener('pointerleave', () => {
      element.style.setProperty('--motion-parallax-x', '0px');
      element.style.setProperty('--motion-parallax-y', '0px');
    });
  });
}
