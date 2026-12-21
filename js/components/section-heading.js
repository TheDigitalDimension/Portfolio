import { createElement } from '../core/dom.js';

export function createSectionHeading(options = {}) {
  const alignment = ['left', 'center', 'split'].includes(options.alignment) ? options.alignment : 'left';
  const heading = createElement('header', { className: `section-header section-header-${alignment}` });

  if (options.eyebrow) heading.append(createElement('span', { className: 'eyebrow', text: options.eyebrow }));
  if (options.heading) {
    const title = createElement('h2', { className: 'section-title' + (options.gradient ? ' text-gradient' : ''), text: options.heading });
    heading.append(title);
  }
  if (options.description) heading.append(createElement('p', { className: 'section-description', text: options.description }));
  if (options.cta?.label && options.cta?.href) {
    heading.append(createElement('a', { className: 'button button-outline section-cta', attributes: { href: options.cta.href } , text: options.cta.label }));
  }
  return heading;
}
