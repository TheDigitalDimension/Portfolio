import * as THREE from 'three';

export function createGeometricEnvironment(scene) {
  const group = new THREE.Group();

  const sphere = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.15, 2),
    new THREE.MeshPhysicalMaterial({ color: 0x17152c, metalness: 0.25, roughness: 0.28, transmission: 0.12, transparent: true, opacity: 0.92, wireframe: false })
  );
  sphere.position.set(-0.15, 0, 0);
  group.add(sphere);

  const wire = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.65, 1),
    new THREE.MeshBasicMaterial({ color: 0x7956ff, wireframe: true, transparent: true, opacity: 0.32 })
  );
  wire.rotation.set(0.25, 0.35, 0);
  group.add(wire);

  const ringMaterial = new THREE.MeshBasicMaterial({ color: 0x00bfff, wireframe: true, transparent: true, opacity: 0.38 });
  for (let index = 0; index < 3; index += 1) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.1 + index * 0.45, 0.012, 6, 96), ringMaterial.clone());
    ring.rotation.set(Math.PI * (0.42 + index * 0.08), index * 0.5, index * 0.18);
    ring.userData.floatOffset = index * 1.7;
    group.add(ring);
  }

  const nodeGeometry = new THREE.SphereGeometry(0.055, 12, 12);
  const nodeMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff });
  for (let index = 0; index < 12; index += 1) {
    const angle = (index / 12) * Math.PI * 2;
    const node = new THREE.Mesh(nodeGeometry, nodeMaterial);
    node.position.set(Math.cos(angle) * 2.55, Math.sin(angle) * 1.3, Math.sin(angle * 2) * 0.8);
    group.add(node);
  }

  scene.add(group);
  return group;
}

export function disposeObject(object) {
  object?.traverse((child) => {
    if (child.geometry) child.geometry.dispose();
    if (Array.isArray(child.material)) child.material.forEach((material) => material.dispose());
    else if (child.material) child.material.dispose();
  });
}
