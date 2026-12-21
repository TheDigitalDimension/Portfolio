import * as THREE from 'three';
import { ParticleSystem } from '../effects/particle-system.js';
import { createGeometricEnvironment, disposeObject } from '../effects/geometric-effects.js';

export function createAbstractEnvironment(scene, config = {}) {
  const root = createGeometricEnvironment(scene);
  const particlesEnabled = config.particles?.enabled !== false;
  const particles = particlesEnabled ? new ParticleSystem(scene, config.particleCount || 100) : null;

  const update = (time) => {
    root.rotation.y = time * 0.00008;
    root.rotation.x = Math.sin(time * 0.00018) * 0.08;
    root.children.forEach((child) => {
      if (child.userData.floatOffset !== undefined) {
        child.rotation.z += 0.001;
        child.position.y = Math.sin(time * 0.00045 + child.userData.floatOffset) * 0.08;
      }
    });
    particles?.update(time);
  };

  const destroy = () => {
    scene.remove(root);
    disposeObject(root);
    particles?.destroy();
  };

  return { root, update, destroy };
}
