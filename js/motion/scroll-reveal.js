export function initializeScrollReveal(config) {
  if (!config?.enabled || config.scrollReveal === false) {
    document.querySelectorAll('[data-reveal], [class*="-reveal"]').forEach((element) => element.classList.add('is-revealed'));
    return;
  }

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const elements = Array.from(document.querySelectorAll('[data-reveal], [class*="-reveal"]')).filter((element) => !element.classList.contains('is-revealed'));
  if (reduced || !('IntersectionObserver' in window)) {
    elements.forEach((element) => element.classList.add('is-revealed'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const delay = Number(entry.target.dataset.revealDelay || 0);
      if (delay) entry.target.style.transitionDelay = `${delay}ms`;
      entry.target.classList.add('is-revealed');
      observer.unobserve(entry.target);
    });
  }, { threshold: config.revealThreshold || 0.15, rootMargin: '0px 0px -8% 0px' });

  elements.forEach((element) => observer.observe(element));
}
