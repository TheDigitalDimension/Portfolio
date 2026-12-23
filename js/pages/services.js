import { loadMultipleJSON } from '../core/data-loader.js';
import { createElement, query } from '../core/dom.js';
import { resolveRouteUrl } from '../core/helpers.js';

function createHeader(eyebrow, heading, description = '', centered = false) {
  const header = createElement('header', { className: `section-header ${centered ? 'section-header-center' : ''}` });
  if (eyebrow) header.append(createElement('span', { className: 'eyebrow', text: eyebrow }));
  if (heading) header.append(createElement('h2', { className: 'section-title', text: heading }));
  if (description) header.append(createElement('p', { className: 'section-description', text: description }));
  return header;
}

function createLink(label, href, className = 'button button-outline') {
  return createElement('a', { className, attributes: { href: resolveRouteUrl(href) }, text: label });
}

function reveal(element) {
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) element.classList.add('services-reveal');
}

function formatPricing(pricing) {
  if (!pricing?.visible) return null;
  if (pricing.amount != null) {
    const amount = new Intl.NumberFormat('en-US', { style: 'currency', currency: pricing.currency || 'USD', maximumFractionDigits: 0 }).format(pricing.amount);
    return pricing.type === 'starting-from' ? `Starting from ${amount}` : amount;
  }
  return 'Request a Custom Quote';
}

function createServiceVisual(service, index) {
  const visual = createElement('div', {
    className: `primary-service-visual service-visual-${index + 1}`,
    attributes: { 'aria-hidden': 'true' }
  });

  if (service.image) {
    visual.append(createElement('img', { attributes: { src: service.image, alt: '', loading: 'lazy' } }));
    return visual;
  }

  const labels = [
    { type: 'website', eyebrow: 'WEB DESIGN', title: 'A stronger online presence', note: 'Designed around your business' },
    { type: 'creative', eyebrow: 'CREATIVE EXPERIENCE', title: 'A day to remember', note: 'Made personal, made memorable' },
    { type: 'software', eyebrow: 'BUSINESS SOFTWARE', title: 'Your work, in sync', note: 'One place for every workflow' },
    { type: 'mobile', eyebrow: 'MOBILE APP', title: 'Your business on the move', note: 'Everything within reach' },
    { type: 'maintenance', eyebrow: 'SITE HEALTH', title: 'Looking good from here', note: 'Your website, cared for' }
  ];
  const art = labels[index % labels.length];
  const frame = createElement('div', { className: `service-artwork service-artwork-${art.type}` });
  const toolbar = createElement('div', { className: 'service-art-toolbar' });
  const dots = createElement('span', { className: 'service-art-dots', text: '•••' });
  toolbar.append(dots, createElement('span', { className: 'service-art-label', text: art.eyebrow }));

  const canvas = createElement('div', { className: 'service-art-canvas' });
  const composition = createElement('div', { className: 'service-art-composition' });
  composition.append(createElement('span', { className: 'service-art-kicker', text: service.category }));
  composition.append(createElement('strong', { className: 'service-art-title', text: art.title }));

  if (art.type === 'website') {
    const preview = createElement('div', { className: 'art-website-preview' });
    preview.append(createElement('span', { className: 'art-website-brand', text: 'YOUR BRAND' }));
    preview.append(createElement('span', { className: 'art-website-heading' }));
    preview.append(createElement('span', { className: 'art-website-copy' }));
    preview.append(createElement('span', { className: 'art-website-button' }));
    preview.append(createElement('span', { className: 'art-website-image' }));
    composition.append(preview);
  } else if (art.type === 'creative') {
    const invitation = createElement('div', { className: 'art-invitation' });
    invitation.append(createElement('span', { className: 'art-invitation-spark', text: '✦' }));
    invitation.append(createElement('span', { className: 'art-invitation-ring' }));
    invitation.append(createElement('span', { className: 'art-invitation-caption', text: 'YOU’RE INVITED' }));
    invitation.append(createElement('span', { className: 'art-invitation-date', text: 'A SPECIAL DAY' }));
    composition.append(invitation);
  } else if (art.type === 'software') {
    const dashboard = createElement('div', { className: 'art-dashboard' });
    dashboard.append(createElement('span', { className: 'art-dashboard-stat' }));
    dashboard.append(createElement('span', { className: 'art-dashboard-chart' }));
    dashboard.append(createElement('span', { className: 'art-dashboard-row' }));
    dashboard.append(createElement('span', { className: 'art-dashboard-row' }));
    composition.append(dashboard);
  } else if (art.type === 'mobile') {
    const phone = createElement('div', { className: 'art-phone' });
    phone.append(createElement('span', { className: 'art-phone-notch' }));
    phone.append(createElement('span', { className: 'art-phone-greeting', text: 'Good morning' }));
    phone.append(createElement('span', { className: 'art-phone-card' }));
    phone.append(createElement('span', { className: 'art-phone-row' }));
    phone.append(createElement('span', { className: 'art-phone-row' }));
    composition.append(phone);
  } else {
    const health = createElement('div', { className: 'art-health' });
    health.append(createElement('span', { className: 'art-health-indicator' }));
    health.append(createElement('span', { className: 'art-health-status', text: 'All systems healthy' }));
    health.append(createElement('span', { className: 'art-health-chart' }));
    health.append(createElement('span', { className: 'art-health-metric', text: 'Performance optimized' }));
    composition.append(health);
  }

  const badge = createElement('div', { className: 'service-art-badge' });
  badge.append(createElement('span', { className: 'service-art-badge-mark', attributes: { 'aria-hidden': 'true' } }));
  badge.append(createElement('span', { text: art.note }));
  frame.append(toolbar, canvas);
  canvas.append(composition, badge);
  visual.append(frame);
  return visual;
}

export async function initializeServices(appContext) {
  const main = query('#main-content[data-page="services"]');
  if (!main) return;

  const data = await loadMultipleJSON(['services-page.json', 'services.json', 'faqs.json', 'seo.json']);
  const page = data['services-page.json'];
  if (!page) {
    main.className = 'error-state';
    main.textContent = 'Services content could not be loaded.';
    return;
  }

  const services = (data['services.json']?.services || []).filter((item) => item.active !== false).sort((a, b) => (a.order || 0) - (b.order || 0));
  const faqs = (data['faqs.json']?.faqs || []).filter((item) => item.displayOrder !== null).sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));

  main.className = 'services-page';
  main.replaceChildren();

  if (page.visibility?.hero) {
    const hero = createElement('section', { className: 'services-hero section bg-cinematic', attributes: { 'aria-labelledby': 'services-hero-title' } });
    const inner = createElement('div', { className: 'services-hero-inner container' });

    const breadcrumb = createElement('nav', { className: 'breadcrumb', attributes: { 'aria-label': 'Breadcrumb' } });
    const list = createElement('ol');
    (page.hero.breadcrumb || []).forEach((item, index) => {
      const li = createElement('li');
      li.append(createElement('a', { attributes: { href: resolveRouteUrl(item.href) }, text: item.label }));
      if (index < page.hero.breadcrumb.length - 1) li.append(createElement('span', { text: '/', attributes: { 'aria-hidden': 'true' } }));
      list.append(li);
    });
    breadcrumb.append(list);

    const copy = createElement('div', { className: 'services-hero-copy' });
    copy.append(createElement('span', { className: 'eyebrow', text: page.hero.eyebrow }));
    copy.append(createElement('h1', { className: 'hero-heading', attributes: { id: 'services-hero-title' }, text: page.hero.heading }));
    copy.append(createElement('p', { className: 'lead', text: page.hero.description }));
    const actions = createElement('div', { className: 'services-hero-actions' });
    actions.append(createLink(page.hero.primaryButton.label, page.hero.primaryButton.href, 'button button-gradient'));
    actions.append(createLink(page.hero.secondaryButton.label, page.hero.secondaryButton.href, 'button button-outline'));
    copy.append(actions);

    const visual = createElement('div', { className: 'services-hero-visual', attributes: { 'aria-hidden': 'true' } });
    const screen = createElement('div', { className: 'services-interface' });
    screen.append(createElement('span', { className: 'interface-dots', text: 'DD' }));
    screen.append(createElement('div', { className: 'interface-preview-grid' }));
    const heroBadge = createElement('div', { className: 'interface-floating-card' });
    heroBadge.append(createElement('span', { className: 'interface-floating-mark', attributes: { 'aria-hidden': 'true' } }));
    heroBadge.append(createElement('span', { text: 'Built with purpose' }));
    const heroMetric = createElement('div', { className: 'interface-floating-metric' });
    heroMetric.append(createElement('span', { text: 'One digital partner' }));
    heroMetric.append(createElement('strong', { text: 'From idea to launch' }));
    visual.append(screen);
    visual.append(heroBadge, heroMetric);

    inner.append(breadcrumb, copy, visual);
    hero.append(inner);
    main.append(hero);
  }

  if (page.visibility?.introduction) {
    const section = createElement('section', { className: 'services-section section' });
    const inner = createElement('div', { className: 'services-introduction container' });
    const copy = createElement('div');
    copy.append(createHeader(page.introduction.eyebrow, page.introduction.heading, page.introduction.description));
    const highlights = createElement('ul', { className: 'service-introduction-highlights' });
    (page.introduction.highlights || []).forEach((highlight) => highlights.append(createElement('li', { text: highlight })));
    copy.append(highlights);

    const visual = createElement('div', { className: 'services-introduction-visual', attributes: { 'aria-hidden': 'true' } });
    visual.append(createElement('div', { className: 'dimension-ring ring-one' }));
    visual.append(createElement('div', { className: 'dimension-ring ring-two' }));
    visual.append(createElement('div', { className: 'dimension-core', text: 'DD' }));
    visual.append(createElement('span', { className: 'dimension-label dimension-label-design', text: 'DESIGN' }));
    visual.append(createElement('span', { className: 'dimension-label dimension-label-build', text: 'BUILD' }));
    visual.append(createElement('span', { className: 'dimension-label dimension-label-support', text: 'SUPPORT' }));
    inner.append(copy, visual);
    reveal(inner);
    section.append(inner);
    main.append(section);
  }

  if (page.visibility?.services && services.length) {
    const section = createElement('section', { className: 'services-section section section-alternate', attributes: { id: 'main-services' } });
    const inner = createElement('div', { className: 'container' });
    inner.append(createHeader('Our Services', 'Focused solutions for every stage of your digital presence.', '', true));

    services.forEach((service, index) => {
      const article = createElement('article', { className: `primary-service primary-service-${index + 1}` });

      const copy = createElement('div', { className: 'primary-service-copy' });
      copy.append(createElement('span', { className: 'service-order', text: String(index + 1).padStart(2, '0') }));
      copy.append(createElement('p', { className: 'eyebrow', text: service.category }));
      copy.append(createElement('h2', { className: 'section-title', text: service.title }));
      copy.append(createElement('p', { className: 'lead', text: service.description }));

      if (service.includedServices?.length) {
        copy.append(createElement('h3', { className: 'service-list-heading', text: 'Services Included' }));
        const included = createElement('ul', { className: 'service-list service-included-list' });
        service.includedServices.forEach((item) => included.append(createElement('li', { text: item })));
        copy.append(included);
      }

      const details = createElement('div', { className: 'service-detail-grid' });
      if (service.features?.length) {
        const featureColumn = createElement('div');
        featureColumn.append(createElement('h3', { className: 'service-list-heading', text: 'Key Features' }));
        const features = createElement('ul', { className: 'service-list' });
        service.features.forEach((item) => features.append(createElement('li', { text: item })));
        featureColumn.append(features);
        details.append(featureColumn);
      }
      if (service.benefits?.length) {
        const benefitColumn = createElement('div');
        benefitColumn.append(createElement('h3', { className: 'service-list-heading', text: 'Business Benefits' }));
        const benefits = createElement('ul', { className: 'service-list benefit-list' });
        service.benefits.forEach((item) => benefits.append(createElement('li', { text: item })));
        benefitColumn.append(benefits);
        details.append(benefitColumn);
      }
      copy.append(details);

      const pricingLabel = formatPricing(service.pricing);
      if (pricingLabel) {
        copy.append(createElement('p', { className: 'service-pricing', text: pricingLabel }));
        if (service.pricing?.note) copy.append(createElement('p', { className: 'caption', text: service.pricing.note }));
      }

      const cta = createElement('div', { className: 'primary-service-cta' });
      cta.append(createLink(service.cta?.label || 'Request a Custom Quote', service.cta?.url || '/contact/', 'button button-gradient'));
      copy.append(cta);

      const visual = createServiceVisual(service, index);

      article.append(copy, visual);
      reveal(article);
      inner.append(article);
    });

    section.append(inner);
    main.append(section);
  }

  if (page.visibility?.process) {
    const section = createElement('section', { className: 'services-section section' });
    const inner = createElement('div', { className: 'container' });
    inner.append(createHeader(page.process.eyebrow, page.process.heading, '', true));
    const timeline = createElement('ol', { className: 'services-process-timeline' });
    (page.process.steps || []).sort((a, b) => (a.order || 0) - (b.order || 0)).forEach((step, index) => {
      const item = createElement('li', { className: 'services-process-step' });
      item.append(createElement('span', { className: 'process-number', text: String(index + 1).padStart(2, '0') }));
      item.append(createElement('h3', { text: step.title }));
      item.append(createElement('p', { text: step.description }));
      reveal(item);
      timeline.append(item);
    });
    inner.append(timeline);
    section.append(inner);
    main.append(section);
  }

  if (page.visibility?.strengths) {
    const section = createElement('section', { className: 'services-section section section-alternate' });
    const inner = createElement('div', { className: 'container' });
    inner.append(createHeader(page.strengths.eyebrow, page.strengths.heading, '', true));
    const grid = createElement('div', { className: 'services-strength-grid' });
    (page.strengths.items || []).forEach((item, index) => {
      const card = createElement('article', { className: 'services-strength-card glass-surface' });
      card.append(createElement('span', { className: 'value-number', text: String(index + 1).padStart(2, '0') }));
      card.append(createElement('h3', { text: item.title }));
      card.append(createElement('p', { text: item.description }));
      reveal(card);
      grid.append(card);
    });
    inner.append(grid);
    section.append(inner);
    main.append(section);
  }

  if (page.visibility?.faqs && faqs.length) {
    const section = createElement('section', { className: 'services-section section' });
    const inner = createElement('div', { className: 'services-faqs container' });
    inner.append(createHeader('Frequently Asked Questions', 'Answers before you start.', '', true));
    const accordion = createElement('div', { className: 'faq-accordion' });

    faqs.forEach((faq, index) => {
      const item = createElement('article', { className: 'faq-item' });
      const button = createElement('button', { className: 'faq-question', attributes: { type: 'button', 'aria-expanded': 'false', 'aria-controls': `faq-answer-${index}` } });
      button.append(createElement('span', { text: faq.question }));
      button.append(createElement('span', { className: 'faq-icon', text: '+', attributes: { 'aria-hidden': 'true' } }));
      const answer = createElement('div', { className: 'faq-answer', attributes: { id: `faq-answer-${index}`, hidden: '' } });
      answer.append(createElement('p', { text: faq.answer }));

      button.addEventListener('click', () => {
        const isOpen = button.getAttribute('aria-expanded') === 'true';
        accordion.querySelectorAll('.faq-question').forEach((otherButton) => {
          otherButton.setAttribute('aria-expanded', 'false');
          otherButton.querySelector('.faq-icon').textContent = '+';
          const otherAnswer = query('#' + otherButton.getAttribute('aria-controls'));
          if (otherAnswer) otherAnswer.hidden = true;
        });
        if (!isOpen) {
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

  if (page.visibility?.cta) {
    const section = createElement('section', { className: 'services-section services-final-cta section bg-primary-ambient' });
    const inner = createElement('div', { className: 'services-final-cta-inner container glass-highlight' });
    inner.append(createElement('span', { className: 'eyebrow', text: page.cta.eyebrow }));
    inner.append(createElement('h2', { className: 'section-title', text: page.cta.heading }));
    inner.append(createElement('p', { className: 'section-description', text: page.cta.description }));
    const actions = createElement('div', { className: 'cta-actions' });
    actions.append(createLink(page.cta.primaryButton.label, page.cta.primaryButton.href, 'button button-gradient'));
    actions.append(createLink(page.cta.secondaryButton.label, page.cta.secondaryButton.href, 'button button-outline'));
    inner.append(actions);
    section.append(inner);
    main.append(section);
  }

  const seo = data['seo.json'];
  if (seo?.pages?.services) {
    document.title = seo.pages.services.title;
    const meta = query('meta[name="description"]');
    if (meta) meta.setAttribute('content', seo.pages.services.description);
  }

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries, revealObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    main.querySelectorAll('.services-reveal').forEach((element) => observer.observe(element));
  } else {
    main.querySelectorAll('.services-reveal').forEach((element) => element.classList.add('is-revealed'));
  }
}
