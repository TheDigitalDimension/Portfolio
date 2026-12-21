import * as THREE from 'three';
import { RendererManager } from './core/renderer-manager.js';
import { CameraManager } from './core/camera-manager.js';
import { LightingManager } from './core/lighting-manager.js';
import { ResizeManager } from './core/resize-manager.js';
import { VisibilityManager } from './optimization/visibility-manager.js';
import { getDeviceCapabilities, getProfileSettings } from './optimization/device-capabilities.js';
import { createAbstractEnvironment } from './scenes/abstract-environment.js';
import { ModelLoader } from './loaders/model-loader.js';
import { disposeObject } from './effects/geometric-effects.js';
import { ScrollInteractions } from './animation/scroll-interactions.js';

export class SceneManager {
  constructor(container, config = {}) {
    if (!container) throw new Error('A Three.js scene container is required.');
    this.container = container;
    this.config = config;
    this.scene = new THREE.Scene();
    this.running = false;
    this.visible = true;
    this.frame = 0;
    this.capabilities = getDeviceCapabilities();
  }

  async initialize() {
    if (this.initialized) return this;
    if (!this.capabilities.webglSupported) {
      this.container.classList.add('three-fallback');
      throw new Error('WebGL is unavailable; using CSS fallback.');
    }

    if (this.config.enabled === false) {
      this.container.classList.add('three-fallback');
      return this;
    }

    const profile = this.capabilities.profile;
    const profileSettings = getProfileSettings(profile);
    const pixelRatio = Math.min(
      this.config.performance?.maxPixelRatio || profileSettings.maxPixelRatio,
      profileSettings.maxPixelRatio,
      this.capabilities.pixelRatio
    );

    this.renderer = new RendererManager(this.container, { pixelRatio, antialias: profileSettings.antialias, transparent: true });
    this.camera = new CameraManager(this.container, this.config.camera);
    this.lighting = new LightingManager(this.scene, this.config.lighting);

    const particleCount = Math.round((this.config.particles?.count || 100) * profileSettings.particles);

    if (this.config.id === 'developer-workspace' && this.config.model) {
      try {
        const gltf = await new ModelLoader().load(this.config.model);
        this.model = gltf.scene;
        this.model.scale.setScalar(this.config.modelScale || 1);
        this.model.position.set(...(this.config.modelPosition || [0, -1, 0]));
        this.model.rotation.set(...(this.config.modelRotation || [0, 0, 0]));
        this.scene.add(this.model);
        if (gltf.animations?.length) {
          this.animationMixer = new THREE.AnimationMixer(this.model);
          gltf.animations.forEach((clip) => this.animationMixer.clipAction(clip).play());
        }
      } catch (error) {
        this.container.dataset.sceneStatus = 'model-fallback';
        throw error;
      }
    }

    this.environment = createAbstractEnvironment(this.scene, { ...this.config, particleCount });

    const rect = this.container.getBoundingClientRect();
    this.camera.resize(rect.width, rect.height);
    this.renderer.resize(rect.width, rect.height);

    this.resizeManager = new ResizeManager(this.container, (width, height) => {
      this.camera.resize(width, height);
      this.renderer.resize(width, height);
    });
    this.resizeManager.start();

    this.visibilityManager = new VisibilityManager(this.container, () => this.resume(), () => this.pause());
    this.visibilityManager.start();

    if (this.config.scroll?.enabled !== false && !this.capabilities.reducedMotion) {
      this.scrollInteractions = new ScrollInteractions(this.container, (progress) => {
        this.environment.root.rotation.z = progress * 0.12;
      }, true);
      this.scrollInteractions.start();
    }

    if (!this.capabilities.coarsePointer && !this.capabilities.reducedMotion && this.config.mouse?.enabled !== false) {
      this.pointerHandler = (event) => {
        const rect = this.container.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        const y = -(((event.clientY - rect.top) / rect.height) * 2 - 1);
        this.camera.setPointer(x, y);
      };
      this.container.addEventListener('pointermove', this.pointerHandler, { passive: true });
      this.container.addEventListener('pointerleave', () => this.camera.setPointer(0, 0), { passive: true });
    }

    this.initialized = true;
    this.container.classList.remove('three-fallback');
    this.start();
    return this;
  }

  start() {
    if (!this.initialized || this.running) return;
    if (this.capabilities.reducedMotion || this.capabilities.profile === 'low') {
      this.running = true;
      this.camera?.update(0, false);
      this.environment.update(performance.now());
      this.renderer.render(this.scene, this.camera.camera);
      return;
    }
    this.running = true;
    this.loop = (time) => {
      if (!this.running) return;
      if (!this.capabilities.reducedMotion) {
        this.camera.update(this.config.mouse?.strength || 0.06, this.config.camera?.enableMouseMovement !== false);
        this.environment.update(time);
        this.animationMixer?.update(1 / 60);
      }
      this.renderer.render(this.scene, this.camera.camera);
      this.frame = requestAnimationFrame(this.loop);
    };
    this.frame = requestAnimationFrame(this.loop);
  }

  pause() {
    this.running = false;
    if (this.frame) cancelAnimationFrame(this.frame);
  }

  resume() {
    if (!this.initialized) return;
    this.start();
  }

  destroy() {
    this.pause();
    this.visibilityManager?.destroy();
    this.resizeManager?.destroy();
    this.scrollInteractions?.destroy();
    if (this.pointerHandler) this.container.removeEventListener('pointermove', this.pointerHandler);
    this.animationMixer?.stopAllAction();
    if (this.model) disposeObject(this.model);
    this.environment?.destroy();
    this.lighting?.destroy();
    this.renderer?.destroy();
    this.initialized = false;
  }
}
