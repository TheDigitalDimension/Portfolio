export function applyProjectSeo(project) {
  if (!project) return;
  const title = project.seo?.title || `${project.name} | Projects | The Digital Dimension`;
  const description = project.seo?.description || project.shortDescription || project.description;
  document.title = title;

  const setMeta = (attribute, name, content) => {
    if (!content) return;
    let meta = document.querySelector(`meta[${attribute}="${name}"]`);
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute(attribute, name);
      document.head.append(meta);
    }
    meta.setAttribute('content', content);
  };

  setMeta('name', 'description', description);
  setMeta('property', 'og:title', title);
  setMeta('property', 'og:description', description);
  setMeta('property', 'og:type', 'article');
  setMeta('property', 'og:image', project.hero?.src || project.mainImage || project.thumbnail);
  setMeta('name', 'twitter:title', title);
  setMeta('name', 'twitter:description', description);
}
