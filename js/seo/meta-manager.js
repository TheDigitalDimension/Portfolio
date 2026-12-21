export function setMeta(attribute, name, content) {
  if (!content) return;
  let element = document.querySelector(`meta[${attribute}="${name}"]`);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, name);
    document.head.append(element);
  }
  element.setAttribute('content', content);
}

export function setCanonical(url) {
  if (!url) return;
  let canonical = document.querySelector('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    document.head.append(canonical);
  }
  canonical.setAttribute('href', url);
}

export function applyPageSeo(seo, pageKey, projectSeo = null) {
  const page = projectSeo || seo?.pages?.[pageKey] || {};
  const title = page.title || seo?.defaultTitle;
  const description = page.description || seo?.defaultDescription;
  if (title) document.title = title;
  setMeta('name', 'description', description);
  setMeta('property', 'og:title', title);
  setMeta('property', 'og:description', description);
  setMeta('property', 'og:type', page.type || seo?.openGraph?.type || 'website');
  setMeta('property', 'og:site_name', seo?.openGraph?.siteName);
  setMeta('property', 'og:image', page.image || seo?.openGraph?.image);
  setMeta('name', 'twitter:card', seo?.twitter?.card || 'summary_large_image');
  setMeta('name', 'twitter:title', title);
  setMeta('name', 'twitter:description', description);
  setMeta('name', 'twitter:image', page.image || seo?.twitter?.image);
}
