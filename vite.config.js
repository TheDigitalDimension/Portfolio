import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import { projectPagesPlugin } from './vite.project-pages.js';
import { productionSeoPlugin } from './vite.production-seo.js';

const rootDirectory = fileURLToPath(new URL('.', import.meta.url));

export default defineConfig({
  appType: 'mpa',
  plugins: [projectPagesPlugin(rootDirectory), productionSeoPlugin(rootDirectory)],
  base: './',
  build: {
    rollupOptions: {
      input: {
        home: resolve(rootDirectory, 'index.html'),
        about: resolve(rootDirectory, 'about/index.html'),
        services: resolve(rootDirectory, 'services/index.html'),
        projects: resolve(rootDirectory, 'projects/index.html'),
        projectDetail: resolve(rootDirectory, 'projects/detail/index.html'),
        creativeWebsites: resolve(rootDirectory, 'creative-websites/index.html'),
        pricing: resolve(rootDirectory, 'pricing/index.html'),
        contact: resolve(rootDirectory, 'contact/index.html'),
        designSystem: resolve(rootDirectory, 'design-system/index.html')
      }
    }
  }
});
