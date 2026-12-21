import { createElement } from '../core/dom.js';
import { safeUrl } from '../core/helpers.js';

export function createSocialLinks(links = [], variant = 'footer') {
  const list = createElement('div', { className: `social-links social-links-${variant}` });

  for (const item of links.filter((link) => link.active !== false && link.url)) {
    const anchor = createElement('a', {
      className: 'social-link',
      attributes: {
        href: safeUrl(item.url, '#'),
        'aria-label': item.displayName || item.platform,
        title: item.displayName || item.platform,
        target: '_blank',
        rel: 'noopener noreferrer'
      }
    });
    anchor.textContent = item.displayName || item.platform;
    list.append(anchor);
  }

  return list.childElementCount ? list : null;
}
