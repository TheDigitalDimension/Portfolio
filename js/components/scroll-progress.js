import { createElement, query } from '../core/dom.js';

export function initializeScrollProgress() {
  if (query('.scroll-progress')) return;
  const progress = createElement('div', { className: 'scroll-progress', attributes: { 'aria-hidden': 'true' } });
  const bar = createElement('div', { className: 'scroll-progress-bar' });
  progress.append(bar);
  document.body.prepend(progress);

  let frame = 0;
  const update = () => {
    frame = 0;
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const value = scrollable > 0 ? Math.min(100, Math.max(0, (window.scrollY / scrollable) * 100)) : 0;
    bar.style.transform = `scaleX(${value / 100})`;
  };
  const onScroll = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();
}
