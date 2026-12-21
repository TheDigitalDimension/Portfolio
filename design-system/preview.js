import { createScene } from '../js/three/index.js';

const preview = document.querySelector('#digital-dimensions-scene');
if (preview) {
  createScene({ id: 'digital-dimensions', container: preview }).catch((error) => {
    preview.dataset.sceneStatus = 'fallback';
    console.error(error);
  });
}
