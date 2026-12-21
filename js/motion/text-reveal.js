export function initializeTextReveal(config) {
  if (!config?.enabled || config.textReveal === false || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const selectors = '.hero-heading, .contact-hero h1, .pricing-hero h1, .creative-hero h1';
  document.querySelectorAll(selectors).forEach((heading) => {
    if (heading.dataset.textRevealInitialized) return;
    heading.dataset.textRevealInitialized = 'true';
    heading.classList.add('motion-text-reveal');
  });
}
