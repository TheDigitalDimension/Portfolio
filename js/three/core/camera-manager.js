import * as THREE from 'three';

export class CameraManager {
  constructor(container, config = {}) {
    this.container = container;
    this.target = new THREE.Vector3(...(config.target || [0, 0, 0]));
    this.camera = new THREE.PerspectiveCamera(config.fov || 38, 1, 0.1, 100);
    this.defaultPosition = new THREE.Vector3(...(config.position || [0, 0.5, 8]));
    this.camera.position.copy(this.defaultPosition);
    this.camera.lookAt(this.target);
    this.pointer = new THREE.Vector2();
  }

  resize(width, height) {
    this.camera.aspect = width / Math.max(height, 1);
    this.camera.updateProjectionMatrix();
  }

  setPointer(normalizedX, normalizedY) {
    this.pointer.set(normalizedX, normalizedY);
  }

  update(strength = 0.06, enabled = true) {
    if (!enabled) return;
    this.camera.position.x += (this.defaultPosition.x + this.pointer.x * strength - this.camera.position.x) * 0.035;
    this.camera.position.y += (this.defaultPosition.y + this.pointer.y * strength - this.camera.position.y) * 0.035;
    this.camera.lookAt(this.target);
  }
}
