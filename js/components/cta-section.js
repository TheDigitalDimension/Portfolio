import { createElement } from '../core/dom.js';
import { resolveRouteUrl } from '../core/helpers.js';

export function createCTASection(options = {}) {
  const section = createElement('section', { className: `section cta-section ${options.backgroundClass || 'bg-primary-ambient'}` });
  const container = createElement('div', { className: `container cta-section-inner ${options.alignment === 'left' ? 'cta-left' : 'cta-center'}` });

  if (options.eyebrow) container.append(createElement('span', { className: 'eyebrow', text: options.eyebrow }));
  container.append(createElement('h2', { className: 'section-title', text: options.heading || 'Have an Idea? Let\'s Build Something Great.' }));
  container.append(createElement('p', { className: 'section-description', text: options.description || 'Whether you need a professional business website or a creative digital experience, let\'s turn your idea into something meaningful.' }));

  const actions = createElement('div', { className: 'cta-actions' });
  const primary = createElement('a', { className: 'button button-gradient', attributes: { href: resolveRouteUrl(options.primaryHref || '/contact/') } });
  primary.textContent = options.primaryLabel || 'Start Your Project';
  actions.append(primary);
  const secondary = createElement('a', { className: 'button button-outline', attributes: { href: resolveRouteUrl(options.secondaryHref || '/projects/') } });
  secondary.textContent = options.secondaryLabel || 'Explore Our Work';
  actions.append(secondary);
  container.append(actions);
  section.append(container);
  return section;
}
