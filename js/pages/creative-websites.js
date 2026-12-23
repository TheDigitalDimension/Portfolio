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

function createCreativeArtwork(categorySlug) {
  const artwork = createElement('div', {
    className: `creative-occasion-artwork creative-artwork-${categorySlug}`,
    attributes: { 'aria-hidden': 'true' }
  });
  const copy = createElement('div', { className: 'occasion-art-copy' });

  if (categorySlug === 'wedding') {
    copy.append(createElement('span', { text: 'A MOMENT TO REMEMBER' }));
    copy.append(createElement('strong', { text: 'Save the date' }));
    copy.append(createElement('i', { className: 'occasion-art-rule' }));
    artwork.append(createElement('span', { className: 'occasion-art-ring' }));
    artwork.append(createElement('span', { className: 'occasion-art-spark', text: '✦' }));
  } else if (categorySlug === 'birthday') {
    copy.append(createElement('span', { text: 'A LITTLE SURPRISE' }));
    copy.append(createElement('strong', { text: 'Make a wish' }));
    const cake = createElement('div', { className: 'occasion-art-cake' });
    cake.append(createElement('span', { className: 'occasion-cake-candle' }));
    cake.append(createElement('span', { className: 'occasion-cake-tier cake-tier-top' }));
    cake.append(createElement('span', { className: 'occasion-cake-tier cake-tier-bottom' }));
    artwork.append(createElement('span', { className: 'occasion-art-balloon balloon-one' }));
    artwork.append(createElement('span', { className: 'occasion-art-balloon balloon-two' }));
    artwork.append(cake);
  } else if (categorySlug === 'anniversary') {
    copy.append(createElement('span', { text: 'MILESTONES & MEMORIES' }));
    copy.append(createElement('strong', { text: 'Our story' }));
    const memories = createElement('div', { className: 'occasion-art-memories' });
    for (let index = 0; index < 3; index += 1) memories.append(createElement('span'));
    artwork.append(memories);
    artwork.append(createElement('span', { className: 'occasion-art-timeline' }));
  } else {
    copy.append(createElement('span', { text: 'MADE FOR YOUR MOMENT' }));
    copy.append(createElement('strong', { text: 'Your story, beautifully told' }));
  }

  artwork.append(copy);
  return artwork;
}

export async function initializeCreativeWebsites(appContext) {
  const main = query('#main-content[data-page="creative-websites"]');
  if (!main) return;

  const data = await loadMultipleJSON([
    'creative-services.json',
    'creative-websites.json',
    'creative-showcases.json',
    'creative-packages.json',
    'creative-features.json',
    'seo.json'
  ]);

  const page = data['creative-services.json'];
  const categoriesData = data['creative-websites.json'];
  const showcasesData = data['creative-showcases.json'];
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
    const screen = createElement('div', { className: `floating-preview-screen screen-${category.slug}` });
    screen.append(createCreativeArtwork(category.slug));
    card.append(screen);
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
  const showcaseGrid = createElement('div', { className: 'creative-showcase-project-grid' });

  categories.forEach((category) => {
    const matching = showcases.filter((item) => item.category === category.slug);
    if (!matching.length) {
      const empty = createElement('div', { className: 'creative-empty-state' });
      empty.append(createElement('p', { text: `We are preparing examples for ${category.title}.` }));
      empty.append(linkButton('Discuss Your Idea', `/contact/?service=${encodeURIComponent(category.slug)}`, 'button-outline'));
      showcaseGrid.append(empty);
    } else {
      matching.forEach((item) => {
        const card = createElement('article', { className: `creative-showcase-card creative-showcase-${category.slug} glass-surface` });
        const preview = createElement('div', { className: `creative-showcase-preview creative-preview-${category.slug}` });
        preview.append(createElement('span', { className: 'creative-preview-label', text: item.status || 'Preview' }));
        const previewWindow = createElement('div', { className: 'creative-preview-window' });
        previewWindow.append(createCreativeArtwork(category.slug));
        preview.append(previewWindow);
        card.append(preview);
        card.append(createElement('p', { className: 'eyebrow creative-showcase-category', text: category.title }));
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
        showcaseGrid.append(card);
      });
    }
  });
  showcaseInner.append(showcaseGrid);
  showcaseSection.append(showcaseInner);
  main.append(showcaseSection);

  const personalization = createElement('section', { className: 'creative-section section' });
  const personalizationInner = createElement('div', { className: 'creative-personalization-layout container' });
  const personalizationCopy = createElement('div', { className: 'creative-personalization-copy' });
  personalizationCopy.append(createHeader('Personalization', 'Your story, your style, your website.', 'Every creative website can be customized around your occasion, your memories, and the details that matter most.'));
  const featureGrid = createElement('div', { className: 'creative-personalization-grid' });
  (featuresData?.features || []).filter((item) => item.active !== false).sort((a, b) => (a.order || 0) - (b.order || 0)).forEach((item, index) => {
    const card = createElement('article', { className: 'creative-personalization-card glass-surface' });
    const cardHeader = createElement('div', { className: 'creative-personalization-card-header' });
    cardHeader.append(createElement('span', { className: 'personalization-number', text: String(index + 1).padStart(2, '0') }));
    cardHeader.append(createElement('span', { className: `personalization-icon personalization-icon-${item.category || 'content'}`, attributes: { 'aria-hidden': 'true' } }));
    card.append(cardHeader);
    card.append(createElement('h3', { text: item.title }));
    card.append(createElement('p', { text: item.description }));
    reveal(card);
    featureGrid.append(card);
  });
  personalizationInner.append(personalizationCopy, featureGrid);
  personalization.append(personalizationInner);
  main.append(personalization);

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
