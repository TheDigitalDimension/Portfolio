export class AnimationManager {
  constructor() {
    this.transitions = new Set();
  }

  tween({ object, property, from, to, duration = 600, easing = 'easeOut', onComplete }) {
    const easingFunctions = {
      easeOut: (value) => 1 - Math.pow(1 - value, 3),
      easeInOut: (value) => value < 0.5 ? 4 * value * value * value : 1 - Math.pow(-2 * value + 2, 3) / 2,
      linear: (value) => value
    };
    const started = performance.now();
    let cancelled = false;

    const transition = () => {
      if (cancelled) return;
      const elapsed = performance.now() - started;
      const progress = Math.min(elapsed / duration, 1);
      const eased = (easingFunctions[easing] || easingFunctions.easeOut)(progress);
      object[property].set(from.x + (to.x - from.x) * eased, from.y + (to.y - from.y) * eased, from.z + (to.z - from.z) * eased);
      if (progress < 1) requestAnimationFrame(transition);
      else onComplete?.();
    };

    const controller = { cancel: () => { cancelled = true; this.transitions.delete(controller); } };
    this.transitions.add(controller);
    requestAnimationFrame(transition);
    return controller;
  }

  destroy() {
    this.transitions.forEach((controller) => controller.cancel());
  }
}
