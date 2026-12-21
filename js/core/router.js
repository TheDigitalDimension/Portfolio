export const routes = Object.freeze({
  '/': { key: 'home', label: 'Home' },
  '/about/': { key: 'about', label: 'About' },
  '/services/': { key: 'services', label: 'Services' },
  '/projects/': { key: 'projects', label: 'Projects' },
  '/projects/detail/': { key: 'project-detail', label: 'Project Detail', dynamic: true },
  '/creative-websites/': { key: 'creative-websites', label: 'Creative Websites' },
  '/pricing/': { key: 'pricing', label: 'Pricing' },
  '/contact/': { key: 'contact', label: 'Contact' }
});

export function normalizePath(pathname) {
  let path = pathname.replace(/index\.html$/i, '').replace(/\/+/g, '/');
  if (!path.startsWith('/')) path = `/${path}`;
  if (path !== '/' && !path.endsWith('/')) path += '/';
  return path;
}

export function getCurrentPath() {
  const fromMain = document.querySelector('[data-page]')?.dataset.page;
  const mainElement = document.querySelector('main[data-page]');
  if (mainElement) {
    const route = routes[`/${mainElement.dataset.page === 'home' ? '' : `${mainElement.dataset.page.replace('project-detail', 'projects/detail')}/`}`];
    if (route) return normalizePath(location.pathname);
  }
  return normalizePath(location.pathname);
}

export function matchRoute(pathname) {
  const path = normalizePath(pathname);
  if (routes[path]) return routes[path];

  const detailMatch = /^\/projects\/detail\/(.+)\/?.*$/.exec(path) || /^\/projects\/([^/]+)\/?.*$/.exec(path);
  if (detailMatch) return { ...routes['/projects/detail/'], slug: detailMatch[1] };
  return null;
}

export function getProjectSlug(search = location.search) {
  return new URLSearchParams(search).get('project');
}
