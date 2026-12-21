import { createElement, query } from '../core/dom.js';

export function showPageLoader() {
  if (query('.page-loader')) return query('.page-loader');
  const loader = createElement('div', { className: 'page-loader', attributes: { role: 'status', 'aria-label': 'Loading page' } });
  loader.append(createElement('span', { className: 'page-loader-mark', text: 'DD' }));
  loader.append(createElement('span', { className: 'page-loader-line', attributes: { 'aria-hidden': 'true' } }));
  document.body.append(loader);
  return loader;
}

export function hidePageLoader(loader) {
  if (!loader) return;
  loader.classList.add('is-hidden');
  window.setTimeout(() => loader.remove(), 400);
}
