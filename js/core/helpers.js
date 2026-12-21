export function debounce(callback, delay = 200) {
  let timeoutId;
  return (...args) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => callback(...args), delay);
  };
}

export function throttle(callback, limit = 200) {
  let waiting = false;
  return (...args) => {
    if (waiting) return;
    callback(...args);
    waiting = true;
    setTimeout(() => { waiting = false; }, limit);
  };
}

export function slugify(value) {
  return String(value || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function formatNumber(value, locale = 'en-US', options) {
  const number = Number(value);
  if (!Number.isFinite(number)) return '0';
  return new Intl.NumberFormat(locale, options).format(number);
}

export function safeUrl(value, fallback = '/') {
  if (!value) return fallback;
  try {
    const url = new URL(value, document.baseURI);
    return ['http:', 'https:', 'mailto:', 'tel:'].includes(url.protocol) ? url.href : fallback;
  } catch {
    return fallback;
  }
}

export function isElementVisible(element) {
  if (!element) return false;
  const style = getComputedStyle(element);
  const rect = element.getBoundingClientRect();
  return style.display !== 'none' && style.visibility !== 'hidden' && rect.width > 0 && rect.height > 0;
}

export function resolveRouteUrl(pathname) {
  if (!pathname) return './';
  if (/^https?:|^mailto:|^tel:|^#/i.test(pathname)) return pathname;

  const [targetPath, queryString] = pathname.split('?');
  const current = location.pathname.replace(/\/[^/]*\.html$/i, '/').replace(/\/+/g, '/');
  const currentSegments = current === '/' ? [] : current.split('/').filter(Boolean);
  const target = targetPath === '/' ? '' : targetPath.replace(/^\/+|\/+$/g, '');

  const prefix = currentSegments.map(() => '..').join('/') || '.';
  const resolved = target ? `${prefix}/${target}/`.replace(/^\.\//, '') : `${prefix}/`.replace(/\.$/, './');
  return queryString ? `${resolved}?${queryString}` : resolved;
}

export function isMobileViewport(width = 768) {
  return window.matchMedia(`(max-width: ${width - 1}px)`).matches;
}
