import { config } from './core/config.js';
import { loadMultipleJSON } from './core/data-loader.js';
import { installGlobalErrorHandling, renderErrorState, reportError } from './core/error-handler.js';
import { query } from './core/dom.js';
import { matchRoute } from './core/router.js';
import { initializeHeader } from './components/header.js';
import { initializeFooter } from './components/footer.js';
import { initializeWhatsAppButton } from './components/whatsapp-button.js';
import { initializeBackToTop } from './components/back-to-top.js';
import { initializeScrollProgress } from './components/scroll-progress.js';
import { hidePageLoader, showPageLoader } from './components/page-loader.js';
import { initializeMotionSystem } from './motion/motion-index.js';
import { initializeSeo } from './seo/seo-index.js';

const appContext = {
  config,
  route: null,
  data: {}
};

async function initialize() {
  const loader = showPageLoader();
  installGlobalErrorHandling();
  const main = query('#main-content');
  if (!main) return;

  appContext.route = matchRoute(location.pathname);
  main.className = 'loading-state';
  main.textContent = 'Loading...';

  const requiredFiles = ['site.json', 'navigation.json', 'seo.json'];
  const data = await loadMultipleJSON(requiredFiles);
  const missing = requiredFiles.filter((fileName) => !data[fileName]);

  if (missing.length) {
    renderErrorState(main, 'Some essential content could not be loaded.');
    missing.forEach((fileName) => reportError(new Error(`Missing required data: ${fileName}`), 'Initialization'));
    hidePageLoader(loader);
    return;
  }

  appContext.data = data;
  initializeScrollProgress();
  initializeBackToTop(600);
  await Promise.allSettled([
    initializeHeader(appContext),
    initializeFooter(appContext),
    initializeWhatsAppButton()
  ]);
  main.className = 'container';
  main.removeAttribute('aria-busy');

  if (main.dataset.page === 'home') {
    const { initializeHomepage } = await import('./pages/homepage.js');
    await initializeHomepage(appContext);
  } else if (main.dataset.page === 'about') {
    const { initializeAbout } = await import('./pages/about.js');
    await initializeAbout(appContext);
  } else if (main.dataset.page === 'services') {
    const { initializeServices } = await import('./pages/services.js');
    await initializeServices(appContext);
  } else if (main.dataset.page === 'projects') {
    const { initializeProjects } = await import('./pages/projects.js');
    await initializeProjects(appContext);
  } else if (main.dataset.page === 'project-detail') {
    const { initializeProjectDetail } = await import('./pages/project-detail.js');
    await initializeProjectDetail(appContext);
  } else if (main.dataset.page === 'creative-websites') {
    const { initializeCreativeWebsites } = await import('./pages/creative-websites.js');
    await initializeCreativeWebsites(appContext);
  } else if (main.dataset.page === 'pricing') {
    const { initializePricing } = await import('./pages/pricing.js');
    await initializePricing(appContext);
  } else if (main.dataset.page === 'contact') {
    const [{ applyCreativeInquiryParams }, { initializeContact }] = await Promise.all([
      import('./pages/creative-websites.js'),
      import('./pages/contact.js')
    ]);
    applyCreativeInquiryParams(main);
    await initializeContact(appContext);
  }

  await initializeSeo(appContext.route?.key);
  await initializeMotionSystem();
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
    const revealSelector = '[class*="-reveal"]';
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll(revealSelector).forEach((element) => revealObserver.observe(element));
  } else {
    document.querySelectorAll('[class*="-reveal"]').forEach((element) => element.classList.add('is-revealed'));
  }

  hidePageLoader(loader);
  document.documentElement.lang = data['site.json'].defaultLanguage || 'en';
  document.title = data['seo.json'].pages?.[appContext.route?.key]?.title || data['seo.json'].defaultTitle || config.brandName;
}

initialize().catch((error) => {
  hidePageLoader(query('.page-loader'));
  const main = query('#main-content');
  renderErrorState(main);
  reportError(error, 'Initialization');
});

export { appContext };
