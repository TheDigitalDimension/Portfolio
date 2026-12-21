import * as THREE from 'three';

export class LightingManager {
  constructor(scene, config = {}) {
    this.scene = scene;
    this.lights = [];

    const ambient = new THREE.AmbientLight(0xffffff, config.ambientIntensity ?? 0.55);
    const hemisphere = new THREE.HemisphereLight(0x7956ff, 0x080812, config.hemisphereIntensity ?? 0.4);
    this.lights.push(ambient, hemisphere);

    if (config.purpleAccent !== false) {
      const purple = new THREE.PointLight(0x7956ff, 18, 18);
      purple.position.set(-4, 3, 4);
      this.lights.push(purple);
    }
    if (config.blueAccent !== false) {
      const blue = new THREE.PointLight(0x00bfff, 16, 18);
      blue.position.set(4, -1, 5);
      this.lights.push(blue);
    }

    this.lights.forEach((light) => scene.add(light));
  }

  destroy() {
    this.lights.forEach((light) => this.scene.remove(light));
  }
}
