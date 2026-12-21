export function getProjectSlug(pathname = location.pathname, search = location.search) {
  const templateMatch = pathname.match(/^\/projects\/detail\/\/?$/);
  if (templateMatch) {
    return new URLSearchParams(search).get('project');
  }

  const segments = pathname.replace(/^\/+|\/+$/g, '').split('/');
  if (segments[0] === 'projects' && segments.length >= 2 && segments[1] !== 'detail') {
    return decodeURIComponent(segments[1]);
  }
  return null;
}
