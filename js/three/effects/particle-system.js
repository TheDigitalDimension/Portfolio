import * as THREE from 'three';

export class ParticleSystem {
  constructor(scene, count = 100) {
    this.scene = scene;
    this.count = count;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const purple = new THREE.Color(0x7956ff);
    const blue = new THREE.Color(0x00bfff);

    for (let index = 0; index < count; index += 1) {
      const offset = index * 3;
      positions[offset] = (Math.random() - 0.5) * 12;
      positions[offset + 1] = (Math.random() - 0.5) * 8;
      positions[offset + 2] = (Math.random() - 0.5) * 8;
      const color = index % 3 === 0 ? blue : purple;
      colors[offset] = color.r;
      colors[offset + 1] = color.g;
      colors[offset + 2] = color.b;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const material = new THREE.PointsMaterial({ size: 0.035, vertexColors: true, transparent: true, opacity: 0.72, sizeAttenuation: true });
    this.points = new THREE.Points(geometry, material);
    scene.add(this.points);
  }

  update(time) {
    if (!this.points) return;
    this.points.rotation.y = time * 0.00004;
    this.points.position.y = Math.sin(time * 0.00025) * 0.12;
  }

  destroy() {
    this.scene.remove(this.points);
    this.points.geometry.dispose();
    this.points.material.dispose();
  }
}
