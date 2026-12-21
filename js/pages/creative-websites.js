import { loadMultipleJSON } from '../core/data-loader.js';
import { createElement, query } from '../core/dom.js';
import { resolveRouteUrl } from '../core/helpers.js';

function reveal(element) {
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) element.classList.add('creative-reveal');
}

function safeDemoUrl(url) {
  if (!url) return null;
  try {
    const parsed = new URL(url, location.origin);
    return ['http:', 'https:'].includes(parsed.protocol) ? parsed.href : null;
  } catch {
    return null;
  }
}

function linkButton(label, href, variant = 'button-outline') {
  return createElement('a', { className: `button ${variant}`, attributes: { href: resolveRouteUrl(href) }, text: label });
}

function createHeader(eyebrow, heading, description = '', centered = false) {
  const header = createElement('header', { className: `section-header ${centered ? 'section-header-center' : ''}` });
  if (eyebrow) header.append(createElement('span', { className: 'eyebrow', text: eyebrow }));
  header.append(createElement('h2', { className: 'section-title', text: heading }));
  if (description) header.append(createElement('p', { className: 'section-description', text: description }));
  return header;
}

function openThemePreview(theme, category) {
  const previousFocus = document.activeElement;
  const modal = createElement('div', { className: 'theme-preview-modal', attributes: { role: 'dialog', 'aria-modal': 'true', 'aria-label': `${theme.name} theme preview` } });
  const panel = createElement('div', { className: 'theme-preview-panel' });
  const close = createElement('button', { className: 'theme-preview-close', attributes: { type: 'button', 'aria-label': 'Close theme preview' }, text: 'Close' });
  const preview = createElement('div', { className: 'theme-preview-art' });
  preview.append(createElement('span', { text: theme.name }));
  preview.append(createElement('div', { className: 'theme-preview-palette' }));

  const palette = preview.querySelector('.theme-preview-palette');
  (theme.colors || []).forEach((color) => {
    palette.append(createElement('span', { attributes: { style: `background:${color}` } }));
  });

  const copy = createElement('div', { className: 'theme-preview-copy' });
  copy.append(createElement('p', { className: 'eyebrow', text: category?.title || theme.category }));
  copy.append(createElement('h2', { text: theme.name }));
  copy.append(createElement('p', { text: theme.description }));
  copy.append(createElement('p', { className: 'theme-design-style', text: theme.designStyle }));

  if (theme.features?.length) {
    const list = createElement('ul', { className: 'theme-feature-list' });
    theme.features.forEach((feature) => list.append(createElement('li', { text: feature })));
    copy.append(list);
  }

  const actions = createElement('div', { className: 'cta-actions' });
  const params = new URLSearchParams({ service: 'creative-websites', theme: theme.slug });
  actions.append(linkButton('Select This Theme', `/contact/?${params.toString()}`, 'button-gradient'));
  const demoUrl = safeDemoUrl(theme.demoUrl);
  if (demoUrl) actions.append(createElement('a', { className: 'button button-outline', attributes: { href: demoUrl, target: '_blank', rel: 'noopener noreferrer' }, text: 'Preview Website' }));
  copy.append(actions);

  panel.append(close, preview, copy);
  modal.append(panel);
  document.body.append(modal);
  document.body.classList.add('has-theme-preview');

  const closePreview = () => {
    modal.remove();
    document.body.classList.remove('has-theme-preview');
    if (previousFocus) previousFocus.focus();
  };

  close.addEventListener('click', closePreview);
  modal.addEventListener('click', (event) => { if (event.target === modal) closePreview(); });
  const handleKey = (event) => {
    if (event.key === 'Escape') {
      closePreview();
      document.removeEventListener('keydown', handleKey);
    }
  };
  document.addEventListener('keydown', handleKey);
  close.focus();
}

export async function initializeCreativeWebsites(appContext) {
  const main = query('#main-content[data-page="creative-websites"]');
  if (!main) return;

  const data = await loadMultipleJSON([
    'creative-services.json',
    'creative-websites.json',
    'creative-showcases.json',
    'creative-themes.json',
    'creative-packages.json',
    'creative-features.json',
    'seo.json'
  ]);

  const page = data['creative-services.json'];
  const categoriesData = data['creative-websites.json'];
  const showcasesData = data['creative-showcases.json'];
  const themesData = data['creative-themes.json'];
  const packagesData = data['creative-packages.json'];
  const featuresData = data['creative-features.json'];

  if (!page) {
    main.className = 'error-state';
    main.textContent = 'Creative website content could not be loaded.';
    return;
  }

  main.className = 'creative-page';
  main.replaceChildren();

  const hero = createElement('section', { className: 'creative-hero section bg-cinematic', attributes: { 'aria-labelledby': 'creative-hero-title' } });
  const heroInner = createElement('div', { className: 'creative-hero-inner container' });
  const heroCopy = createElement('div', { className: 'creative-hero-copy' });
  heroCopy.append(createElement('span', { className: 'eyebrow', text: page.hero.eyebrow }));
  heroCopy.append(createElement('h1', { className: 'hero-heading', attributes: { id: 'creative-hero-title' }, text: page.hero.heading }));
  heroCopy.append(createElement('p', { className: 'lead', text: page.hero.description }));
  const heroActions = createElement('div', { className: 'creative-hero-actions' });
  heroActions.append(linkButton(page.hero.primaryButton.label, page.hero.primaryButton.href, 'button-gradient'));
  heroActions.append(linkButton(page.hero.secondaryButton.label, page.hero.secondaryButton.href, 'button-outline'));
  heroCopy.append(heroActions);

  const visual = createElement('div', { className: 'creative-hero-visual', attributes: { 'aria-hidden': 'true' } });
  const categories = (categoriesData?.categories || []).filter((item) => item.active !== false);
  categories.forEach((category, index) => {
    const card = createElement('div', { className: `creative-floating-preview preview-${index + 1}` });
    card.append(createElement('span', { text: category.title }));
    card.append(createElement('div', { className: 'floating-preview-screen' }));
    visual.append(card);
  });
  heroInner.append(heroCopy, visual);
  hero.append(heroInner);
  main.append(hero);

  const introduction = createElement('section', { className: 'creative-section section' });
  const introductionInner = createElement('div', { className: 'creative-introduction container' });
  introductionInner.append(createHeader(page.introduction.eyebrow, page.introduction.heading, page.introduction.description));
  const highlights = createElement('ul', { className: 'creative-introduction-highlights' });
  (page.introduction.highlights || []).forEach((highlight) => highlights.append(createElement('li', { text: highlight })));
  introductionInner.append(highlights);
  reveal(introductionInner);
  introduction.append(introductionInner);
  main.append(introduction);

  const showcases = (showcasesData?.showcases || []).filter((item) => item.status !== 'inactive').sort((a, b) => (a.order || 0) - (b.order || 0));
  const showcaseSection = createElement('section', { className: 'creative-section section section-alternate', attributes: { id: 'creative-showcases' } });
  const showcaseInner = createElement('div', { className: 'container' });
  showcaseInner.append(createHeader('Interactive Examples', 'Personalized experiences for meaningful occasions.', '', true));
  const showcaseGrid = createElement('div', { className: 'creative-showcase-grid' });

  categories.forEach((category) => {
    const matching = showcases.filter((item) => item.category === category.slug);
    const section = createElement('section', { className: `creative-category-section creative-category-${category.slug}` });
    section.append(createHeader(category.title, category.title === 'Wedding Websites' ? 'Make Your Wedding Invitation Truly Special.' : category.title === 'Birthday Websites' ? "Make Someone's Birthday Unforgettable." : 'Celebrate Your Journey Together.', category.description));

    if (!matching.length) {
      const empty = createElement('div', { className: 'creative-empty-state' });
      empty.append(createElement('p', { text: `We are preparing examples for ${category.title}.` }));
      empty.append(linkButton('Discuss Your Idea', `/contact/?service=${encodeURIComponent(category.slug)}`, 'button-outline'));
      section.append(empty);
    } else {
      const grid = createElement('div', { className: 'creative-category-grid' });
      matching.forEach((item) => {
        const card = createElement('article', { className: 'creative-showcase-card glass-surface' });
        const preview = createElement('div', { className: 'creative-showcase-preview' });
        preview.append(createElement('span', { className: 'creative-preview-label', text: item.status || 'Preview' }));
        preview.append(createElement('div', { className: 'creative-preview-window' }));
        card.append(preview);
        card.append(createElement('h3', { text: item.title }));
        card.append(createElement('p', { text: item.description }));
        if (item.features?.length) {
          const list = createElement('ul', { className: 'creative-feature-list' });
          item.features.forEach((feature) => list.append(createElement('li', { text: feature })));
          card.append(list);
        }
        const demoUrl = safeDemoUrl(item.demoUrl);
        if (demoUrl) card.append(createElement('a', { className: 'button button-text', attributes: { href: demoUrl, target: '_blank', rel: 'noopener noreferrer' }, text: 'Preview Website' }));
        else card.append(linkButton('Preview Concept', `/contact/?service=${encodeURIComponent(category.slug)}&theme=${encodeURIComponent(item.themeId || '')}`, 'button-text'));
        reveal(card);
        grid.append(card);
      });
      section.append(grid);
    }

    showcaseGrid.append(section);
  });
  showcaseInner.append(showcaseGrid);
  showcaseSection.append(showcaseInner);
  main.append(showcaseSection);

  const personalization = createElement('section', { className: 'creative-section section' });
  const personalizationInner = createElement('div', { className: 'container' });
  personalizationInner.append(createHeader('Personalization', 'Your story, your style, your website.', 'Every creative website can be customized according to your occasion and preferences.', true));
  const featureGrid = createElement('div', { className: 'creative-personalization-grid' });
  (featuresData?.features || []).filter((item) => item.active !== false).sort((a, b) => (a.order || 0) - (b.order || 0)).forEach((item) => {
    const card = createElement('article', { className: 'creative-personalization-card glass-surface' });
    card.append(createElement('h3', { text: item.title }));
    card.append(createElement('p', { text: item.description }));
    reveal(card);
    featureGrid.append(card);
  });
  personalizationInner.append(featureGrid);
  personalization.append(personalizationInner);
  main.append(personalization);

  const themeSection = createElement('section', { className: 'creative-section section section-alternate' });
  const themeInner = createElement('div', { className: 'container' });
  themeInner.append(createHeader('Theme Gallery', 'Choose a visual direction for your experience.', '', true));

  const themeToolbar = createElement('div', { className: 'creative-theme-toolbar', attributes: { role: 'group', 'aria-label': 'Filter themes by category' } });
  const themeGrid = createElement('div', { className: 'creative-theme-grid' });
  const themes = (themesData?.themes || []).filter((item) => item.available !== false).sort((a, b) => (a.order || 0) - (b.order || 0));

  const filterNames = ['all', ...categories.map((item) => item.slug)];
  filterNames.forEach((categorySlug) => {
    const category = categories.find((item) => item.slug === categorySlug);
    const label = categorySlug === 'all' ? 'All Themes' : category?.title || categorySlug;
    const button = createElement('button', { className: `creative-theme-filter ${categorySlug === 'all' ? 'is-active' : ''}`, attributes: { type: 'button', 'aria-pressed': categorySlug === 'all' ? 'true' : 'false' }, text: label });
    button.addEventListener('click', () => {
      themeToolbar.querySelectorAll('.creative-theme-filter').forEach((item) => {
        const active = item === button;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      themeGrid.replaceChildren();
      themes.filter((theme) => categorySlug === 'all' || theme.category === categorySlug).forEach((theme) => themeGrid.append(createThemeCard(theme, category)));
    });
    themeToolbar.append(button);
  });

  function createThemeCard(theme, category) {
    const card = createElement('article', { className: `creative-theme-card glass-surface ${theme.featured ? 'is-featured' : ''}` });
    const preview = createElement('div', { className: 'creative-theme-preview' });
    (theme.colors || []).slice(0, 3).forEach((color) => preview.append(createElement('span', { attributes: { style: `background:${color}` } })));
    card.append(preview);
    card.append(createElement('p', { className: 'eyebrow', text: category?.title || theme.category }));
    card.append(createElement('h3', { text: theme.name }));
    card.append(createElement('p', { text: theme.description }));
    const actions = createElement('div', { className: 'creative-theme-actions' });
    const previewButton = createElement('button', { className: 'button button-outline', attributes: { type: 'button' }, text: 'Preview Theme' });
    previewButton.addEventListener('click', () => openThemePreview(theme, categories.find((item) => item.slug === theme.category)));
    const params = new URLSearchParams({ service: 'creative-websites', theme: theme.slug });
    actions.append(previewButton, linkButton('Select Theme', `/contact/?${params.toString()}`, 'button-text'));
    card.append(actions);
    reveal(card);
    return card;
  }

  themes.forEach((theme) => themeGrid.append(createThemeCard(theme, categories.find((item) => item.slug === theme.category))));
  themeInner.append(themeToolbar, themeGrid);
  themeSection.append(themeInner);
  main.append(themeSection);

  const packageSection = createElement('section', { className: 'creative-section section' });
  const packageInner = createElement('div', { className: 'container' });
  packageInner.append(createHeader('Creative Website Packages', 'Choose the level of personalization you need.', 'Final pricing is configured after project requirements are understood.', true));
  const packageGrid = createElement('div', { className: 'creative-package-grid' });
  (packagesData?.packages || []).filter((item) => item.active !== false).sort((a, b) => (a.order || 0) - (b.order || 0)).forEach((item) => {
    const card = createElement('article', { className: `creative-package-card glass-surface ${item.recommended ? 'is-recommended' : ''}` });
    if (item.recommended) card.append(createElement('span', { className: 'package-recommended', text: 'Recommended' }));
    card.append(createElement('p', { className: 'eyebrow', text: item.suitableFor }));
    card.append(createElement('h3', { text: item.name }));
    card.append(createElement('p', { text: item.description }));
    card.append(createElement('p', { className: 'creative-package-price', text: item.priceLabel || 'Starting from — Contact for pricing' }));
    const list = createElement('ul', { className: 'creative-package-features' });
    (item.features || []).forEach((feature) => list.append(createElement('li', { text: feature })));
    card.append(list);
    const params = new URLSearchParams({ service: 'creative-websites', package: item.slug });
    card.append(linkButton('Choose Package', `/contact/?${params.toString()}`, item.recommended ? 'button-gradient' : 'button-outline'));
    reveal(card);
    packageGrid.append(card);
  });
  packageInner.append(packageGrid);
  packageSection.append(packageInner);
  main.append(packageSection);

  const ctaSection = createElement('section', { className: 'creative-section creative-final-cta section bg-primary-ambient' });
  const ctaInner = createElement('div', { className: 'creative-final-cta-inner container glass-highlight' });
  ctaInner.append(createElement('span', { className: 'eyebrow', text: page.cta.eyebrow }));
  ctaInner.append(createElement('h2', { className: 'section-title', text: page.cta.heading }));
  ctaInner.append(createElement('p', { className: 'section-description', text: page.cta.description }));
  const ctaActions = createElement('div', { className: 'cta-actions' });
  ctaActions.append(linkButton(page.cta.primaryButton.label, page.cta.primaryButton.href, 'button-gradient'));
  ctaActions.append(linkButton(page.cta.secondaryButton.label, page.cta.secondaryButton.href, 'button-outline'));
  ctaInner.append(ctaActions);
  ctaSection.append(ctaInner);
  main.append(ctaSection);

  const seo = data['seo.json'];
  if (seo?.pages?.['creative-websites']) {
    document.title = seo.pages['creative-websites'].title;
    const description = query('meta[name="description"]');
    if (description) description.setAttribute('content', seo.pages['creative-websites'].description);
  }

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries, revealObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    main.querySelectorAll('.creative-reveal').forEach((element) => observer.observe(element));
  } else {
    main.querySelectorAll('.creative-reveal').forEach((element) => element.classList.add('is-revealed'));
  }
}

export function applyCreativeInquiryParams(main) {
  const params = new URLSearchParams(location.search);
  const values = {
    service: params.get('service'),
    theme: params.get('theme'),
    package: params.get('package'),
    quote: params.get('quote'),
    project: params.get('project')
  };

  Object.entries(values).forEach(([key, value]) => {
    if (value) main.dataset[`inquiry${key.charAt(0).toUpperCase()}${key.slice(1)}`] = value;
  });

  document.dispatchEvent(new CustomEvent('creative-inquiry-change', { detail: values }));
}
