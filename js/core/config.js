import { resolveAssetUrl } from './helpers.js';

const logoAssetUrl = new URL('../../assets/images/logo/icon.jpeg', import.meta.url).href;

export const config = Object.freeze({
  brandName: 'The Digital Dimension',
  defaultLanguage: 'en',
  assetPaths: {
    images: '/assets/images/',
    icons: '/assets/icons/',
    models: '/assets/models/',
    videos: '/assets/videos/',
    fonts: '/assets/fonts/'
  },
  dataDirectory: 'data',
  environment: 'static',
  loadingTimeout: 10000
});

export function getAssetUrl(path) {
  if (!path) return '';
  return resolveAssetUrl(path);
}

export function getLogoUrl(path) {
  if (!path || path === 'assets/images/logo/icon.jpeg') return logoAssetUrl;
  return getAssetUrl(path);
}
