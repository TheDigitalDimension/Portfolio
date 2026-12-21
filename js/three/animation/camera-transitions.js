import * as THREE from 'three';

export class CameraTransitions {
  constructor(cameraManager) {
    this.cameraManager = cameraManager;
    this.frame = 0;
  }

  moveTo(position, target, duration = 800, easing = 'easeOut') {
    cancelAnimationFrame(this.frame);
    const camera = this.cameraManager.camera;
    const startPosition = camera.position.clone();
    const startTarget = this.cameraManager.target.clone();
    const endPosition = new THREE.Vector3(...position);
    const endTarget = target ? new THREE.Vector3(...target) : startTarget.clone();
    const started = performance.now();

    const ease = (value) => easing === 'linear' ? value : 1 - Math.pow(1 - value, 3);
    const update = (now) => {
      const progress = Math.min((now - started) / duration, 1);
      const value = ease(progress);
      camera.position.lerpVectors(startPosition, endPosition, value);
      this.cameraManager.target.lerpVectors(startTarget, endTarget, value);
      camera.lookAt(this.cameraManager.target);
      if (progress < 1) this.frame = requestAnimationFrame(update);
    };
    this.frame = requestAnimationFrame(update);
  }

  cancel() {
    cancelAnimationFrame(this.frame);
  }
}
