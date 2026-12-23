import { loadJSON } from '../core/data-loader.js';
import { createElement, query } from '../core/dom.js';
import { resolveRouteUrl } from '../core/helpers.js';

function formatPrice(packageData, defaultCurrency) {
  if (packageData.price != null) {
    const currency = packageData.currency || defaultCurrency || 'PKR';
    try {
      return new Intl.NumberFormat('en-PK', { style: 'currency', currency, maximumFractionDigits: 0 }).format(packageData.price);
    } catch {
      return `${currency} ${packageData.price}`;
    }
  }
  return packageData.priceLabel || 'Contact for Pricing';
}

function reveal(element) {
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) element.classList.add('pricing-reveal');
}

function createHeader(eyebrow, heading, description = '', centered = false) {
  const header = createElement('header', { className: `section-header ${centered ? 'section-header-center' : ''}` });
  if (eyebrow) header.append(createElement('span', { className: 'eyebrow', text: eyebrow }));
  header.append(createElement('h2', { className: 'section-title', text: heading }));
  if (description) header.append(createElement('p', { className: 'section-description', text: description }));
  return header;
}

function createLink(label, href, variant = 'button-outline') {
  return createElement('a', { className: `button ${variant}`, attributes: { href: resolveRouteUrl(href) }, text: label });
}

function createPackageCard(packageData, category, currency) {
  const card = createElement('article', { className: `pricing-card-item glass-surface ${packageData.recommended ? 'is-recommended' : ''}` });
  if (packageData.recommended) card.append(createElement('span', { className: 'pricing-recommended', text: 'Recommended' }));
  card.append(createElement('p', { className: 'eyebrow', text: category === 'business' ? 'Business Website' : 'Creative Website' }));
  card.append(createElement('h3', { text: packageData.name }));
  card.append(createElement('p', { className: 'pricing-description', text: packageData.description }));
  card.append(createElement('p', { className: 'pricing-price', text: formatPrice(packageData, currency) }));

  if (packageData.pages?.label) card.append(createElement('p', { className: 'pricing-pages', text: packageData.pages.label }));

  if (packageData.suitableFor?.length) {
    const suitable = createElement('p', { className: 'pricing-suitable', text: `Suitable for: ${packageData.suitableFor.join(', ')}` });
    card.append(suitable);
  }

  if (packageData.features?.length) {
    const list = createElement('ul', { className: 'pricing-feature-list' });
    packageData.features.forEach((feature) => list.append(createElement('li', { text: feature })));
    card.append(list);
  }

  if (packageData.delivery?.label) {
    const delivery = createElement('div', { className: 'pricing-delivery' });
    delivery.append(createElement('span', { className: 'pricing-delivery-label', text: 'Delivery expectation' }));
    delivery.append(createElement('strong', { text: packageData.delivery.label }));
    card.append(delivery);
  }

  if (packageData.support) card.append(createElement('p', { className: 'pricing-support', text: packageData.support }));

  const params = new URLSearchParams({ service: category === 'business' ? 'business-website' : 'creative-website', package: packageData.slug });
  card.append(createLink('Choose Package', `/contact/?${params.toString()}`, 'button-gradient'));
  reveal(card);
  return card;
}

function safeText(value) {
  return value == null ? '' : String(value);
}

export async function initializePricing(appContext) {
  const main = query('#main-content[data-page="pricing"]');
  if (!main) return;

  let pricingData;
  try {
    pricingData = await loadJSON('pricing.json');
  } catch (error) {
    main.className = 'error-state';
    const text = createElement('p', { text: 'Pricing information is temporarily unavailable.' });
    const contact = createLink('Request Custom Quote', '/contact/?service=custom-website&quote=custom', 'button-gradient');
    main.replaceChildren(text, contact);
    console.error(error);
    return;
  }

  if (!pricingData || (!pricingData.businessWebsites && !pricingData.creativeWebsites)) {
    main.className = 'error-state';
    main.replaceChildren(createElement('p', { text: 'Pricing information is unavailable.' }));
    return;
  }

  main.className = 'pricing-page';
  main.replaceChildren();

  const hero = createElement('section', { className: 'pricing-hero section bg-cinematic', attributes: { 'aria-labelledby': 'pricing-hero-title' } });
  const heroInner = createElement('div', { className: 'pricing-hero-inner container' });
  const copy = createElement('div', { className: 'pricing-hero-copy' });
  copy.append(createElement('span', { className: 'eyebrow', text: 'Website Development Packages' }));
  copy.append(createElement('h1', { className: 'hero-heading', attributes: { id: 'pricing-hero-title' }, text: 'Transparent Pricing. Powerful Digital Experiences.' }));
  copy.append(createElement('p', { className: 'lead', text: 'Flexible website development packages for businesses and individuals. Choose a suitable package or request a custom quotation based on your project requirements.' }));
  const actions = createElement('div', { className: 'pricing-hero-actions' });
  actions.append(createElement('a', { className: 'button button-gradient', attributes: { href: '#business-pricing' }, text: 'Explore Packages' }));
  actions.append(createLink('Request Custom Quote', '/contact/?service=custom-website&quote=custom', 'button-outline'));
  copy.append(actions);
  copy.append(createElement('p', { className: 'caption', text: 'Packages can be customized according to scope, features and project requirements.' }));

  const visual = createElement('div', { className: 'pricing-hero-visual', attributes: { 'aria-hidden': 'true' } });
  const previewDetails = [
    { label: 'Business', detail: 'Built for growing teams' },
    { label: 'Creative', detail: 'Made for meaningful moments' },
    { label: 'Custom', detail: 'Tailored to your goals' }
  ];
  previewDetails.forEach(({ label, detail }, index) => {
    const card = createElement('div', { className: `pricing-preview-card preview-${index + 1}` });
    card.append(createElement('span', { className: 'pricing-preview-index', text: String(index + 1).padStart(2, '0') }));
    card.append(createElement('strong', { text: label }));
    card.append(createElement('span', { className: 'pricing-preview-detail', text: detail }));
    visual.append(card);
  });
  heroInner.append(copy, visual);
  hero.append(heroInner);
  main.append(hero);

  const categoryNav = createElement('nav', { className: 'pricing-category-nav', attributes: { 'aria-label': 'Pricing categories' } });
  const categoryInner = createElement('div', { className: 'container pricing-category-inner' });
  const businessTab = createElement('a', { className: 'pricing-category-tab is-active', attributes: { href: '#business-pricing', 'aria-current': 'true' }, text: 'Business Websites' });
  const creativeTab = createElement('a', { className: 'pricing-category-tab', attributes: { href: '#creative-pricing' }, text: 'Creative Websites' });
  const setActive = (active, inactive) => {
    active.classList.add('is-active');
    active.setAttribute('aria-current', 'true');
    inactive.classList.remove('is-active');
    inactive.removeAttribute('aria-current');
  };
  businessTab.addEventListener('click', () => setActive(businessTab, creativeTab));
  creativeTab.addEventListener('click', () => setActive(creativeTab, businessTab));
  categoryInner.append(businessTab, creativeTab);
  categoryNav.append(categoryInner);
  main.append(categoryNav);

  const business = pricingData.businessWebsites;
  if (business) {
    const section = createElement('section', { className: 'pricing-section section', attributes: { id: 'business-pricing' } });
    const inner = createElement('div', { className: 'container' });
    inner.append(createHeader('Business Website Pricing', business.title, business.description, true));
    const grid = createElement('div', { className: 'pricing-card-grid business-pricing-grid' });
    (business.packages || []).filter((item) => item.active !== false).sort((a, b) => (a.order || 0) - (b.order || 0)).forEach((item) => grid.append(createPackageCard(item, 'business', pricingData.currency)));
    inner.append(grid);
    section.append(inner);
    main.append(section);
  }

  const creative = pricingData.creativeWebsites;
  if (creative) {
    const section = createElement('section', { className: 'pricing-section section section-alternate', attributes: { id: 'creative-pricing' } });
    const inner = createElement('div', { className: 'container' });
    inner.append(createHeader('Creative Website Pricing', creative.title, creative.description, true));
    const grid = createElement('div', { className: 'pricing-card-grid creative-pricing-grid' });
    (creative.packages || []).filter((item) => item.active !== false).sort((a, b) => (a.order || 0) - (b.order || 0)).forEach((item) => grid.append(createPackageCard(item, 'creative', pricingData.currency)));
    inner.append(grid);
    section.append(inner);
    main.append(section);
  }

  if (pricingData.addons?.length) {
    const section = createElement('section', { className: 'pricing-section section' });
    const inner = createElement('div', { className: 'container' });
    inner.append(createHeader('Optional Add-ons', 'Need Something Extra? Customize Your Package.', 'Additional services can be configured and quoted according to the selected project requirements.', true));
    const grid = createElement('div', { className: 'pricing-addon-grid' });
    pricingData.addons.filter((item) => item.available !== false).sort((a, b) => (a.order || 0) - (b.order || 0)).forEach((item) => {
      const card = createElement('article', { className: 'pricing-addon-card glass-surface' });
      card.append(createElement('p', { className: 'eyebrow', text: item.applicableCategory === 'creative' ? 'Creative Website' : 'Business Website' }));
      card.append(createElement('h3', { text: item.name }));
      card.append(createElement('p', { text: item.description }));
      card.append(createElement('p', { className: 'pricing-addon-price', text: item.price != null ? `${item.currency || pricingData.currency} ${item.price}` : 'Contact for Pricing' }));
      reveal(card);
      grid.append(card);
    });
    inner.append(grid);
    section.append(inner);
    main.append(section);
  }

  if (pricingData.comparison?.enabled) {
    const section = createElement('section', { className: 'pricing-section section section-alternate' });
    const inner = createElement('div', { className: 'container' });
    inner.append(createHeader('Package Comparison', 'Compare Package Differences.', '', true));

    const businessPackages = (business?.packages || []).filter((item) => item.active !== false);
    if (businessPackages.length) {
      inner.append(createElement('h3', { className: 'pricing-comparison-heading', text: 'Business Websites' }));
      const table = createElement('div', { className: 'pricing-comparison', attributes: { role: 'table', 'aria-label': 'Business package comparison' } });
      const header = createElement('div', { className: 'pricing-comparison-row pricing-comparison-header', attributes: { role: 'row' } });
      header.append(createElement('div', { text: 'Feature', attributes: { role: 'columnheader' } }));
      businessPackages.forEach((item) => header.append(createElement('div', { text: item.name, attributes: { role: 'columnheader' } })));
      table.append(header);
      (pricingData.comparison.business || []).forEach((feature) => {
        const row = createElement('div', { className: 'pricing-comparison-row', attributes: { role: 'row' } });
        row.append(createElement('div', { text: feature, attributes: { role: 'rowheader' } }));
        businessPackages.forEach((item) => {
          const included = item.features?.some((featureName) => featureName.toLowerCase().includes(feature.toLowerCase().split(' ')[0]));
          row.append(createElement('div', { className: included ? 'is-included' : 'is-custom', text: included ? 'Included' : 'Quote', attributes: { role: 'cell' } }));
        });
        table.append(row);
      });
      inner.append(table);
    }

    const creativePackages = (creative?.packages || []).filter((item) => item.active !== false);
    if (creativePackages.length) {
      inner.append(createElement('h3', { className: 'pricing-comparison-heading', text: 'Creative Websites' }));
      const table = createElement('div', { className: 'pricing-comparison creative-comparison', attributes: { role: 'table', 'aria-label': 'Creative package comparison' } });
      const header = createElement('div', { className: 'pricing-comparison-row pricing-comparison-header', attributes: { role: 'row' } });
      header.append(createElement('div', { text: 'Feature', attributes: { role: 'columnheader' } }));
      creativePackages.forEach((item) => header.append(createElement('div', { text: item.name, attributes: { role: 'columnheader' } })));
      table.append(header);
      (pricingData.comparison.creative || []).forEach((feature) => {
        const row = createElement('div', { className: 'pricing-comparison-row', attributes: { role: 'row' } });
        row.append(createElement('div', { text: feature, attributes: { role: 'rowheader' } }));
        creativePackages.forEach((item) => {
          const included = item.features?.some((featureName) => featureName.toLowerCase().includes(feature.toLowerCase().split(' ')[0]));
          row.append(createElement('div', { className: included ? 'is-included' : 'is-custom', text: included ? 'Included' : 'Quote', attributes: { role: 'cell' } }));
        });
        table.append(row);
      });
      inner.append(table);
    }
    section.append(inner);
    main.append(section);
  }

  if (pricingData.faqs?.length) {
    const section = createElement('section', { className: 'pricing-section section' });
    const inner = createElement('div', { className: 'pricing-faq container' });
    inner.append(createHeader('Pricing FAQs', 'Common questions before you start.', '', true));
    const accordion = createElement('div', { className: 'faq-accordion' });
    [...pricingData.faqs].sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0)).forEach((faq, index) => {
      const item = createElement('article', { className: 'faq-item' });
      const button = createElement('button', { className: 'faq-question', attributes: { type: 'button', 'aria-expanded': 'false', 'aria-controls': `pricing-faq-${index}` } });
      button.append(createElement('span', { text: faq.question }));
      button.append(createElement('span', { className: 'faq-icon', text: '+', attributes: { 'aria-hidden': 'true' } }));
      const answer = createElement('div', { className: 'faq-answer', attributes: { id: `pricing-faq-${index}`, hidden: '' } });
      answer.append(createElement('p', { text: faq.answer }));
      button.addEventListener('click', () => {
        const open = button.getAttribute('aria-expanded') === 'true';
        accordion.querySelectorAll('.faq-question').forEach((other) => {
          other.setAttribute('aria-expanded', 'false');
          other.querySelector('.faq-icon').textContent = '+';
          const otherAnswer = query('#' + other.getAttribute('aria-controls'));
          if (otherAnswer) otherAnswer.hidden = true;
        });
        if (!open) {
          button.setAttribute('aria-expanded', 'true');
          button.querySelector('.faq-icon').textContent = '−';
          answer.hidden = false;
        }
      });
      item.append(button, answer);
      accordion.append(item);
    });
    inner.append(accordion);
    section.append(inner);
    main.append(section);
  }

  const cta = createElement('section', { className: 'pricing-section pricing-final-cta section bg-primary-ambient' });
  const ctaInner = createElement('div', { className: 'pricing-final-cta-inner container glass-highlight' });
  ctaInner.append(createElement('span', { className: 'eyebrow', text: 'Custom Quotation' }));
  ctaInner.append(createElement('h2', { className: 'section-title', text: 'Your Project Deserves the Right Solution.' }));
  ctaInner.append(createElement('p', { className: 'section-description', text: 'Every business and creative project has different requirements. Request a customized quotation if you do not find a suitable package.' }));
  const ctaActions = createElement('div', { className: 'cta-actions' });
  ctaActions.append(createLink('Request Custom Quote', '/contact/?service=custom-website&quote=custom', 'button-gradient'));
  ctaActions.append(createLink('Discuss Your Project', '/contact/?service=custom-website&quote=custom', 'button-outline'));
  ctaInner.append(ctaActions);
  cta.append(ctaInner);
  main.append(cta);

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries, revealObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    main.querySelectorAll('.pricing-reveal').forEach((element) => observer.observe(element));
  } else {
    main.querySelectorAll('.pricing-reveal').forEach((element) => element.classList.add('is-revealed'));
  }

  const seo = appContext.data['seo.json'];
  if (seo?.pages?.pricing) {
    document.title = seo.pages.pricing.title;
    const descriptionMeta = query('meta[name="description"]');
    if (descriptionMeta) descriptionMeta.setAttribute('content', seo.pages.pricing.description);
  }
}
