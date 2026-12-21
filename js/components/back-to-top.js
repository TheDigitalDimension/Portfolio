import { createElement, query } from '../core/dom.js';
import { throttle } from '../core/helpers.js';

export function initializeBackToTop(threshold = 600) {
  if (query('.back-to-top')) return;
  const button = createElement('button', { className: 'back-to-top floating-control', attributes: { type: 'button', 'aria-label': 'Back to top' } });
  button.textContent = 'Up';

  const update = throttle(() => button.classList.toggle('is-visible', window.scrollY > threshold), 100);
  button.addEventListener('click', () => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }));
  window.addEventListener('scroll', update, { passive: true });
  document.body.append(button);
  update();
}
