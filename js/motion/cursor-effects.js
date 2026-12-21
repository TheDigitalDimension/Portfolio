import { canUsePointerMotion } from './motion-core.js';

export function initializeCursor(config) {
  if (!config?.enabled || config.customCursor !== true || !canUsePointerMotion()) return;

  const cursor = document.createElement('div');
  cursor.className = 'motion-cursor';
  cursor.setAttribute('aria-hidden', 'true');
  const ring = document.createElement('div');
  ring.className = 'motion-cursor-ring';
  cursor.append(ring);
  document.body.append(cursor);

  let x = -100;
  let y = -100;
  let targetX = -100;
  let targetY = -100;

  const update = () => {
    x += (targetX - x) * 0.18;
    y += (targetY - y) * 0.18;
    cursor.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    requestAnimationFrame(update);
  };

  document.addEventListener('pointermove', (event) => {
    cursor.classList.add('is-visible');
    targetX = event.clientX;
    targetY = event.clientY;
  }, { passive: true });

  document.querySelectorAll('a, button, [role="button"], .project-card-item, .creative-theme-card').forEach((element) => {
    element.addEventListener('pointerenter', () => cursor.classList.add('is-active'));
    element.addEventListener('pointerleave', () => cursor.classList.remove('is-active'));
  });
  requestAnimationFrame(update);
}
