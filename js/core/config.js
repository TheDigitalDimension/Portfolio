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
  try {
    return new URL(path.replace(/^\//, ''), document.baseURI).href;
  } catch {
    return path;
  }
}
