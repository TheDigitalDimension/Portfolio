export function initializePageTransitions(config) {
  if (!config?.enabled || config.pageTransitions !== true) return;
  if (!('startViewTransition' in document)) return;

  document.addEventListener('click', (event) => {
    const link = event.target.closest('a');
    if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (link.target === '_blank' || link.hasAttribute('download') || link.origin !== location.origin) return;
    if (link.getAttribute('href')?.startsWith('#')) return;

    event.preventEvent?.();
    event.preventDefault();
    const destination = link.href;
    document.startViewTransition(() => {
      location.href = destination;
    });
  });
}
