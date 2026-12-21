export function setStructuredData(id, data) {
  if (!data) return;
  let script = document.querySelector(`script[data-seo-id="${id}"]`);
  if (!script) {
    script = document.createElement('script');
    script.type = 'application/ld+json';
    script.dataset.seoId = id;
    document.head.append(script);
  }
  script.textContent = JSON.stringify(data);
}

export function removeStructuredData(id) {
  document.querySelector(`script[data-seo-id="${id}"]`)?.remove();
}
