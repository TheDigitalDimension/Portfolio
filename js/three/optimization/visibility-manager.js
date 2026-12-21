export class VisibilityManager {
  constructor(element, onVisible, onHidden) {
    this.element = element;
    this.onVisible = onVisible;
    this.onHidden = onHidden;
    this.visible = false;
    this.observer = new IntersectionObserver((entries) => {
      const entry = entries[0];
      this.visible = entry.isIntersecting;
      if (this.visible) this.onVisible?.();
      else this.onHidden?.();
    }, { rootMargin: '150px 0px', threshold: 0.01 });
  }

  start() { this.observer.observe(this.element); }
  destroy() { this.observer.disconnect(); }
}
