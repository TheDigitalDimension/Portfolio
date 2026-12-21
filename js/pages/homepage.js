import { loadMultipleJSON } from '../core/data-loader.js';
import { createElement, query } from '../core/dom.js';
import { resolveRouteUrl } from '../core/helpers.js';

const logoIconUrl = new URL('../../assets/images/logo/icon.jpeg', import.meta.url).href;
const homeImages = {
  business: new URL('../../assets/images/general/business.jfif', import.meta.url).href,
  creative: new URL('../../assets/images/general/creative.jfif', import.meta.url).href,
  realEstate: new URL('../../assets/images/general/other.jfif', import.meta.url).href,
  website: new URL('../../assets/images/general/website.jfif', import.meta.url).href
};
const featuredProjectImages = {
  'Real Estate': homeImages.realEstate,
  'Business Website': homeImages.business,
  'Creative Website': homeImages.creative
};
const showcaseImages = {
  'Business websites': { src: homeImages.website, alt: 'Corporate website displayed on a desktop monitor' },
  'E-commerce': { src: homeImages.business, alt: 'Printing and branding e-commerce website' },
  'Corporate platforms': { src: homeImages.realEstate, alt: 'Responsive real estate website and mobile layout' },
  'Creative portfolios': { src: homeImages.creative, alt: 'Personalized wedding website displayed on a phone' },
  'Custom applications': { src: homeImages.website, alt: 'Digital product interface displayed on a desktop monitor' }
};

function createHeader(eyebrow, heading, description, centered = false) {
  const header = createElement('header', { className: `section-header ${centered ? 'section-header-center' : ''}` });
  if (eyebrow) header.append(createElement('span', { className: 'eyebrow', text: eyebrow }));
  header.append(createElement('h2', { className: 'section-title', text: heading }));
  if (description) header.append(createElement('p', { className: 'section-description', text: description }));
  return header;
}

function createLink(label, href, className) {
  return createElement('a', { className, attributes: { href: resolveRouteUrl(href) }, text: label });
}

function revealElement(element) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  element.classList.add('home-reveal');
}

export async function initializeHomepage(appContext) {
  const main = query('#main-content[data-page="home"]');
  if (!main) return;

  const data = await loadMultipleJSON(['homepage.json', 'profile.json', 'services.json', 'projects.json', 'process.json', 'skills.json', 'testimonials.json', 'creative-websites.json']);
  const home = data['homepage.json'];
  if (!home) {
    main.textContent = 'Homepage content could not be loaded.';
    return;
  }

  const profile = data['profile.json'] || {};
  const services = data['services.json'] || {};
  const projects = data['projects.json'] || {};
  const process = data['process.json'] || {};
  const skills = data['skills.json'] || {};
  const testimonials = data['testimonials.json'] || {};
  const creative = data['creative-websites.json'] || {};

  main.className = 'homepage';
  main.replaceChildren();

  if (home.visibility?.hero) {
    const hero = createElement('section', { className: 'home-hero section bg-cinematic', attributes: { 'aria-labelledby': 'home-hero-title' } });
    const inner = createElement('div', { className: 'home-hero-inner container' });
    const copy = createElement('div', { className: 'home-hero-copy' });
    copy.append(createElement('p', { className: 'eyebrow', text: home.hero.eyebrow }));
    copy.append(createElement('h1', { className: 'hero-heading home-hero-title', attributes: { id: 'home-hero-title' }, text: home.hero.headline }));
    copy.append(createElement('p', { className: 'lead home-hero-description', text: home.hero.description }));

    const actions = createElement('div', { className: 'home-hero-actions' });
    actions.append(createLink(home.hero.primaryButton.label, home.hero.primaryButton.href, 'button button-gradient'));
    actions.append(createLink(home.hero.secondaryButton.label, home.hero.secondaryButton.href, 'button button-outline'));
    copy.append(actions);

    const scene = createElement('div', { className: 'home-hero-scene three-preview three-fallback', attributes: { id: 'digital-dimensions-scene', 'aria-label': 'Abstract digital dimensions visualization' } });
    const artwork = createElement('div', { className: 'hero-artwork' });
    artwork.append(createElement('span', { className: 'hero-art-orbit hero-art-orbit-one', attributes: { 'aria-hidden': 'true' } }));
    artwork.append(createElement('span', { className: 'hero-art-orbit hero-art-orbit-two', attributes: { 'aria-hidden': 'true' } }));

    const logoCard = createElement('div', { className: 'hero-artwork-logo' });
    logoCard.append(createElement('img', {
      attributes: {
        src: logoIconUrl,
        alt: 'The Digital Dimension logo',
        width: '1024',
        height: '1024',
        fetchpriority: 'high'
      }
    }));
    artwork.append(logoCard);

    const designBadge = createElement('div', { className: 'hero-artwork-badge hero-artwork-badge-design' });
    designBadge.append(createElement('span', { className: 'hero-artwork-dot', attributes: { 'aria-hidden': 'true' } }));
    designBadge.append(createElement('span', { text: 'Design that stands out' }));
    artwork.append(designBadge);

    const buildBadge = createElement('div', { className: 'hero-artwork-badge hero-artwork-badge-build' });
    buildBadge.append(createElement('span', { className: 'hero-artwork-symbol', text: '</>', attributes: { 'aria-hidden': 'true' } }));
    buildBadge.append(createElement('span', { text: "Made for what's next" }));
    artwork.append(buildBadge);

    const artworkCaption = createElement('p', { className: 'hero-artwork-caption', text: 'CREATIVE THINKING  ·  DIGITAL CRAFT' });
    artwork.append(artworkCaption);
    scene.append(artwork);

    inner.append(copy, scene);
    hero.append(inner);

    const indicator = createElement('a', { className: 'scroll-indicator', attributes: { href: '#who-we-are', 'aria-label': 'Scroll to agency introduction' } });
    indicator.append(createElement('span', { attributes: { 'aria-hidden': 'true' } }));
    hero.append(indicator);
    main.append(hero);

    import('../three/index.js').then(({ createScene }) => {
      createScene({ id: home.hero.sceneId || 'digital-dimensions', container: scene }).catch(() => {
        scene.dataset.sceneStatus = 'fallback';
      });
    }).catch(() => {
      scene.dataset.sceneStatus = 'fallback';
    });
  }

  if (home.visibility?.introduction) {
    const section = createElement('section', { className: 'home-section section', attributes: { id: 'who-we-are' } });
    const inner = createElement('div', { className: 'home-introduction container' });
    const copy = createElement('div', { className: 'home-introduction-copy' });
    copy.append(createElement('span', { className: 'eyebrow', text: home.introduction.eyebrow }));
    copy.append(createElement('h2', { className: 'section-title', text: home.introduction.heading }));
    copy.append(createElement('p', { className: 'lead', text: home.introduction.description || profile.agencyDescription }));
    copy.append(createLink(home.introduction.link.label, home.introduction.link.href, 'button button-text'));

    const visual = createElement('div', { className: 'introduction-visual' });
    visual.append(createElement('div', { className: 'introduction-orbit orbit-one', attributes: { 'aria-hidden': 'true' } }));
    visual.append(createElement('div', { className: 'introduction-orbit orbit-two', attributes: { 'aria-hidden': 'true' } }));
    visual.append(createElement('div', { className: 'introduction-mark', text: 'DD', attributes: { 'aria-hidden': 'true' } }));
    inner.append(copy, visual);
    section.append(inner);
    main.append(section);
  }

  if (home.visibility?.services) {
    const activeServices = (services.services || []).filter((service) => service.active !== false);
    if (activeServices.length) {
      const section = createElement('section', { className: 'home-section section section-alternate' });
      const inner = createElement('div', { className: 'container' });
      inner.append(createHeader('Our Services', 'One team across design, development and digital growth.', 'Purpose-built capabilities for modern websites and digital products.', true));
      const grid = createElement('div', { className: 'home-services-grid' });

      activeServices.forEach((service, index) => {
        const card = createElement('article', { className: 'home-service-card glass-surface' });
        card.append(createElement('span', { className: 'service-index', text: String(index + 1).padStart(2, '0') }));
        card.append(createElement('h3', { text: service.title }));
        card.append(createElement('p', { text: service.description }));
        if (service.features?.length) {
          const tags = createElement('ul', { className: 'capability-tags', attributes: { 'aria-label': 'Key capabilities' } });
          service.features.slice(0, 3).forEach((feature) => tags.append(createElement('li', { text: feature })));
          if (service.features.length > 3) {
            tags.append(createElement('li', { className: 'capability-more', text: `+${service.features.length - 3} more` }));
          }
          card.append(tags);
        }
        card.append(createLink('Explore Service', '/services/', 'button button-text'));
        revealElement(card);
        grid.append(card);
      });

      inner.append(grid);
      section.append(inner);
      main.append(section);
    }
  }

  if (home.visibility?.projects) {
    const featured = (projects.projects || []).filter((project) => project.featured && project.active !== false);
    if (featured.length) {
      const section = createElement('section', { className: 'home-section section' });
      const inner = createElement('div', { className: 'container' });
      inner.append(createHeader('Featured Work', 'Selected projects and digital products.', 'A view of work with purpose, clarity and strong execution.'));
      const grid = createElement('div', { className: 'home-project-grid' });

      featured.slice(0, 4).forEach((project, index) => {
        const card = createElement('article', { className: `home-project-card ${index === 0 ? 'home-project-featured' : ''}` });
        const projectTitle = project.title || project.name || 'Featured Project';
        const previewImage = project.image || featuredProjectImages[project.category];
        if (previewImage) {
          const image = createElement('img', { attributes: { src: previewImage, alt: `${projectTitle} project preview`, loading: 'lazy', decoding: 'async' } });
          card.append(image);
        } else {
          card.append(createElement('div', { className: 'project-placeholder', text: project.category || 'Project Preview' }));
        }
        const copy = createElement('div', { className: 'home-project-copy' });
        copy.append(createElement('p', { className: 'eyebrow', text: project.category }));
        copy.append(createElement('h3', { text: projectTitle }));
        copy.append(createElement('p', { text: project.description }));
        copy.append(createLink('View Project', `/projects/detail/?project=${encodeURIComponent(project.slug)}`, 'button button-text'));
        card.append(copy);
        revealElement(card);
        grid.append(card);
      });

      inner.append(grid);
      const footer = createElement('div', { className: 'home-section-action' });
      footer.append(createLink('Explore All Projects', '/projects/', 'button button-outline'));
      inner.append(footer);
      section.append(inner);
      main.append(section);
    }
  }

  if (home.visibility?.whyChooseUs) {
    const section = createElement('section', { className: 'home-section section section-alternate' });
    const inner = createElement('div', { className: 'home-why container' });
    const copy = createElement('div', { className: 'home-why-copy' });
    copy.append(createHeader(home.whyChooseUs.eyebrow, home.whyChooseUs.heading, home.whyChooseUs.description));
    const grid = createElement('div', { className: 'home-why-grid' });
    home.whyChooseUs.items.forEach((item, index) => {
      const card = createElement('article', { className: 'home-why-card' });
      card.append(createElement('span', { className: 'why-number', text: String(index + 1).padStart(2, '0') }));
      card.append(createElement('h3', { text: item.title }));
      card.append(createElement('p', { text: item.description }));
      revealElement(card);
      grid.append(card);
    });
    copy.append(grid);

    const visual = createElement('div', { className: 'home-why-visual', attributes: { 'aria-hidden': 'true' } });
    visual.append(createElement('div', { className: 'why-grid-pattern' }));
    visual.append(createElement('div', { className: 'why-core', text: 'DD' }));
    inner.append(copy, visual);
    section.append(inner);
    main.append(section);
  }

  if (home.visibility?.process) {
    const steps = (process.steps || []).filter((step) => step.active !== false).sort((a, b) => (a.order || 0) - (b.order || 0));
    if (steps.length) {
      const section = createElement('section', { className: 'home-section section' });
      const inner = createElement('div', { className: 'container' });
      inner.append(createHeader('Our Process', 'From initial idea to a considered digital product.', 'A clear path with visible decisions and purposeful iterations.', true));
      const timeline = createElement('ol', { className: 'home-process-timeline' });
      steps.forEach((step, index) => {
        const item = createElement('li', { className: 'home-process-step' });
        item.append(createElement('span', { className: 'process-number', text: String(index + 1).padStart(2, '0') }));
        item.append(createElement('h3', { text: step.title }));
        item.append(createElement('p', { text: step.description }));
        revealElement(item);
        timeline.append(item);
      });
      inner.append(timeline);
      section.append(inner);
      main.append(section);
    }
  }

  if (home.visibility?.skills) {
    const activeSkills = (skills.skills || []).filter((skill) => skill.active !== false).sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
    if (activeSkills.length) {
      const section = createElement('section', { className: 'home-section section section-alternate' });
      const inner = createElement('div', { className: 'container' });
      inner.append(createHeader('Technology & Expertise', 'A practical, modern technical toolkit.', 'Tools selected for maintainability, performance and the needs of each project.', true));
      const groups = new Map();
      activeSkills.forEach((skill) => {
        if (!groups.has(skill.category)) groups.set(skill.category, []);
        groups.get(skill.category).push(skill);
      });
      const grid = createElement('div', { className: 'home-skills-grid' });
      groups.forEach((items, category) => {
        const group = createElement('article', { className: 'home-skill-group glass-surface' });
        group.append(createElement('h3', { text: category }));
        const list = createElement('ul', { className: 'home-skill-list' });
        items.forEach((skill) => list.append(createElement('li', { text: skill.name })));
        group.append(list);
        revealElement(group);
        grid.append(group);
      });
      const layout = createElement('div', { className: 'home-skills-layout' });
      const visual = createElement('div', { className: 'home-skills-visual' });
      visual.append(createElement('img', {
        attributes: {
          src: homeImages.website,
          alt: 'Corporate website design displayed on a desktop monitor',
          loading: 'lazy',
          decoding: 'async'
        }
      }));
      const visualCopy = createElement('div', { className: 'home-skills-visual-copy' });
      visualCopy.append(createElement('span', { className: 'eyebrow', text: 'Design to deployment' }));
      visualCopy.append(createElement('h3', { text: 'A practical toolkit for digital products.' }));
      const visualTags = createElement('ul', { className: 'home-skills-visual-tags', attributes: { 'aria-label': 'Featured technologies' } });
      ['HTML5', 'CSS3', 'JavaScript', 'Three.js'].forEach((technology) => {
        visualTags.append(createElement('li', { text: technology }));
      });
      visualCopy.append(visualTags);
      visual.append(visualCopy);
      layout.append(visual, grid);
      inner.append(layout);
      section.append(inner);
      main.append(section);
    }
  }

  if (home.visibility?.creativeShowcase) {
    const section = createElement('section', { className: 'home-section home-creative section bg-grid-fade' });
    const inner = createElement('div', { className: 'container' });
    inner.append(createHeader(home.creativeShowcase.eyebrow, home.creativeShowcase.heading, home.creativeShowcase.description));
    const categories = home.creativeShowcase.categories.length ? home.creativeShowcase.categories : (creative.categories || []).map((item) => item.title);
    const showcase = createElement('div', { className: 'creative-showcase-grid' });
    categories.forEach((category, index) => {
      const item = createElement('article', { className: `creative-showcase-item creative-showcase-item-${index + 1}` });
      const visual = showcaseImages[category];
      if (visual) {
        item.append(createElement('img', {
          attributes: {
            src: visual.src,
            alt: visual.alt,
            loading: 'lazy',
            decoding: 'async'
          }
        }));
      }
      item.append(createElement('span', { className: 'creative-number', text: String(index + 1).padStart(2, '0') }));
      item.append(createElement('h3', { text: category }));
      revealElement(item);
      showcase.append(item);
    });
    inner.append(showcase);
    section.append(inner);
    main.append(section);
  }

  if (home.visibility?.testimonials) {
    const activeTestimonials = (testimonials.testimonials || []).filter((item) => item.active !== false || item.displayStatus === 'active');
    if (activeTestimonials.length) {
      const section = createElement('section', { className: 'home-section section section-alternate' });
      const inner = createElement('div', { className: 'container' });
      inner.append(createHeader('Testimonials', 'What clients have shared.', '', true));
      const carousel = createElement('div', { className: 'testimonial-carousel' });
      activeTestimonials.forEach((item, index) => {
        const card = createElement('article', { className: `testimonial-card ${index === 0 ? 'is-active' : ''}`, attributes: { role: 'group', 'aria-label': `Testimonial ${index + 1} of ${activeTestimonials.length}` } });
        card.append(createElement('blockquote', { text: item.feedback }));
        card.append(createElement('p', { className: 'testimonial-author', text: [item.customerName, item.customerRole, item.company].filter(Boolean).join(' · ') }));
        carousel.append(card);
      });
      if (activeTestimonials.length > 1) {
        const controls = createElement('div', { className: 'testimonial-controls' });
        let current = 0;
        const cards = Array.from(carousel.children);
        const previous = createElement('button', { className: 'button button-icon button-outline', attributes: { type: 'button', 'aria-label': 'Previous testimonial' }, text: 'Prev' });
        const next = createElement('button', { className: 'button button-icon button-outline', attributes: { type: 'button', 'aria-label': 'Next testimonial' }, text: 'Next' });
        const show = (index) => {
          cards.forEach((card, cardIndex) => card.classList.toggle('is-active', cardIndex === index));
        };
        previous.addEventListener('click', () => { current = (current - 1 + cards.length) % cards.length; show(current); });
        next.addEventListener('click', () => { current = (current + 1) % cards.length; show(current); });
        controls.append(previous, next);
        carousel.append(controls);
      }
      inner.append(carousel);
      section.append(inner);
      main.append(section);
    }
  }

  if (home.visibility?.cta) {
    const section = createElement('section', { className: 'home-section home-final-cta section bg-primary-ambient' });
    const inner = createElement('div', { className: 'home-final-cta-inner container glass-highlight' });
    inner.append(createElement('span', { className: 'eyebrow', text: home.cta.eyebrow }));
    inner.append(createElement('h2', { className: 'section-title', text: home.cta.heading }));
    inner.append(createElement('p', { className: 'section-description', text: home.cta.description }));
    const actions = createElement('div', { className: 'cta-actions' });
    actions.append(createLink(home.cta.primaryButton.label, home.cta.primaryButton.href, 'button button-gradient'));
    actions.append(createLink(home.cta.secondaryButton.label, home.cta.secondaryButton.href, 'button button-outline'));
    inner.append(actions);
    section.append(inner);
    main.append(section);
  }

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reducedMotion && 'IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    main.querySelectorAll('.home-reveal').forEach((element) => revealObserver.observe(element));
  } else {
    main.querySelectorAll('.home-reveal').forEach((element) => element.classList.add('is-revealed'));
  }

  const seo = data['seo.json'] || appContext.data['seo.json'];
  if (seo?.pages?.home) {
    document.title = seo.pages.home.title;
    const descriptionMeta = query('meta[name="description"]');
    if (descriptionMeta) descriptionMeta.setAttribute('content', seo.pages.home.description);

    const metadata = [
      ['property', 'og:title', seo.pages.home.title],
      ['property', 'og:description', seo.pages.home.description],
      ['property', 'og:type', seo.openGraph?.type || 'website'],
      ['name', 'twitter:title', seo.pages.home.title],
      ['name', 'twitter:description', seo.pages.home.description]
    ];

    metadata.forEach(([attribute, name, content]) => {
      let meta = query(`meta[${attribute}="${name}"]`);
      if (!meta) {
        meta = createElement('meta', { attributes: { [attribute]: name, content } });
        document.head.append(meta);
      } else {
        meta.setAttribute('content', content);
      }
    });
  }
}
