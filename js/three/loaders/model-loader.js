import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const cache = new Map();

export class ModelLoader {
  constructor() {
    this.loader = new GLTFLoader();
  }

  async load(path, onProgress) {
    if (!path) throw new Error('No model path was configured.');
    if (cache.has(path)) return cache.get(path);

    const promise = new Promise((resolve, reject) => {
      this.loader.load(path, (gltf) => resolve(gltf), onProgress, (error) => reject(new Error(`Failed to load model: ${path}`)));
    });
    cache.set(path, promise);

    try {
      return await promise;
    } catch (error) {
      cache.delete(path);
      throw error;
    }
  }
}
