export class ResizeManager {
  constructor(container, callback) {
    this.container = container;
    this.callback = callback;
    this.observer = new ResizeObserver((entries) => {
      const rect = entries[0].contentRect;
      callback(Math.max(rect.width, 1), Math.max(rect.height, 1));
    });
  }

  start() { this.observer.observe(this.container); }
  destroy() { this.observer.disconnect(); }
}
