import * as THREE from 'three';

export class RendererManager {
  constructor(container, options = {}) {
    this.container = container;
    this.renderer = new THREE.WebGLRenderer({ antialias: options.antialias !== false, alpha: true, powerPreference: 'high-performance' });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilToneMapping;
    this.renderer.toneMappingExposure = options.exposure ?? 1;
    this.renderer.setClearColor(0x080812, options.transparent === false ? 1 : 0);
    this.renderer.setPixelRatio(options.pixelRatio || 1);
    this.renderer.domElement.setAttribute('aria-hidden', 'true');
    container.appendChild(this.renderer.domElement);
  }

  resize(width, height) {
    this.renderer.setSize(width, height, false);
  }

  render(scene, camera) {
    this.renderer.render(scene, camera);
  }

  destroy() {
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
