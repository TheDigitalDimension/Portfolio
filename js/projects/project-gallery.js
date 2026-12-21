export function normalizeGallery(project) {
  if (!project.gallery) return [];
  if (Array.isArray(project.gallery)) {
    return project.gallery.map((src, index) => typeof src === 'string'
      ? { src, alt: `${project.name} preview ${index + 1}`, caption: '', type: 'additional', order: index }
      : { ...src, alt: src.alt || `${project.name} preview ${index + 1}`, order: src.order ?? index });
  }

  return ['desktop', 'mobile', 'additional'].flatMap((type) =>
    (project.gallery[type] || []).map((item, index) => ({
      src: typeof item === 'string' ? item : item.src,
      alt: typeof item === 'string' ? `${project.name} ${type} preview ${index + 1}` : item.alt || `${project.name} preview ${index + 1}`,
      caption: typeof item === 'string' ? '' : item.caption || '',
      type,
      order: typeof item === 'string' ? index : item.order ?? index
    }))
  ).filter((item) => item.src).sort((a, b) => a.order - b.order);
}
