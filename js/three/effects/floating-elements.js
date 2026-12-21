import * as THREE from 'three';

export function createFloatingPanel(scene, options = {}) {
  const width = options.width || 1.2;
  const height = options.height || 0.72;
  const geometry = new THREE.BoxGeometry(width, height, 0.035);
  const material = new THREE.MeshPhysicalMaterial({
    color: options.color || 0x17152c,
    transparent: true,
    opacity: options.opacity ?? 0.78,
    roughness: 0.35,
    metalness: 0.12
  });
  const panel = new THREE.Mesh(geometry, material);
  panel.position.set(...(options.position || [0, 0, 0]));
  panel.rotation.set(...(options.rotation || [0, 0, 0]));
  panel.userData.floatOffset = options.floatOffset || 0;
  scene.add(panel);

  const edge = new THREE.LineSegments(
    new THREE.EdgesGeometry(geometry),
    new THREE.LineBasicMaterial({ color: options.edgeColor || 0x7956ff, transparent: true, opacity: 0.48 })
  );
  panel.add(edge);

  return panel;
}
