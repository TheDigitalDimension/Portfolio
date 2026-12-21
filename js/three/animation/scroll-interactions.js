export class ScrollInteractions {
  constructor(container, callback, enabled = true) {
    this.container = container;
    this.callback = callback;
    this.enabled = enabled;
    this.frame = 0;
  }

  start() {
    if (!this.enabled) return;
    this.handler = () => {
      if (this.frame) return;
      this.frame = requestAnimationFrame(() => {
        const rect = this.container.getBoundingClientRect();
        const viewportHeight = window.innerHeight || 1;
        const progress = Math.min(1, Math.max(0, 1 - (rect.top + rect.height) / (viewportHeight + rect.height)));
        this.callback(progress);
        this.frame = 0;
      });
    };
    window.addEventListener('scroll', this.handler, { passive: true });
  }

  destroy() {
    if (this.handler) window.removeEventListener('scroll', this.handler);
    if (this.frame) cancelAnimationFrame(this.frame);
  }
}
