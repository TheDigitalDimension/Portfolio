import { loadMultipleJSON } from '../core/data-loader.js';
import { createElement, query } from '../core/dom.js';
import { resolveRouteUrl } from '../core/helpers.js';

function sectionHeader(eyebrow, heading, description = '', alignment = '') {
  const header = createElement('header', { className: `section-header ${alignment}` });
  if (eyebrow) header.append(createElement('span', { className: 'eyebrow', text: eyebrow }));
  if (heading) header.append(createElement('h2', { className: 'section-title', text: heading }));
  if (description) header.append(createElement('p', { className: 'section-description', text: description }));
  return header;
}

function linkButton(label, href, variant = 'button-outline') {
  return createElement('a', { className: `button ${variant}`, attributes: { href: resolveRouteUrl(href) }, text: label });
}

function prepareReveal(element) {
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) element.classList.add('about-reveal');
}

export async function initializeAbout(appContext) {
  const main = query('#main-content[data-page="about"]');
  if (!main) return;

  const data = await loadMultipleJSON([
    'about.json', 'profile.json', 'mission-vision.json', 'core-values.json',
    'development-philosophy.json', 'skills.json', 'founder.json', 'journey.json', 'seo.json'
  ]);
  const about = data['about.json'];
  if (!about) {
    main.className = 'error-state';
    main.textContent = 'About page content could not be loaded.';
    return;
  }

  const profile = data['profile.json'] || {};
  const missionVision = data['mission-vision.json'] || {};
  const coreValues = data['core-values.json'] || {};
  const philosophy = data['development-philosophy.json'] || {};
  const skills = data['skills.json'] || {};
  const founderData = data['founder.json'] || {};
  const journey = data['journey.json'] || {};

  main.className = 'about-page';
  main.replaceChildren();

  if (about.visibility?.hero) {
    const hero = createElement('section', { className: 'about-hero section bg-cinematic', attributes: { 'aria-labelledby': 'about-hero-title' } });
    const inner = createElement('div', { className: 'about-hero-inner container' });
    const breadcrumb = createElement('nav', { className: 'breadcrumb', attributes: { 'aria-label': 'Breadcrumb' } });
    const list = createElement('ol');
    (about.hero.breadcrumb || []).forEach((item, index) => {
      const li = createElement('li');
      li.append(createElement('a', { attributes: { href: resolveRouteUrl(item.href) }, text: item.label }));
      if (index < about.hero.breadcrumb.length - 1) li.append(createElement('span', { text: '/', attributes: { 'aria-hidden': 'true' } }));
      list.append(li);
    });
    breadcrumb.append(list);

    const copy = createElement('div', { className: 'about-hero-copy' });
    copy.append(createElement('span', { className: 'eyebrow', text: about.hero.eyebrow }));
    copy.append(createElement('h1', { className: 'hero-heading', attributes: { id: 'about-hero-title' }, text: about.hero.heading }));
    copy.append(createElement('p', { className: 'lead', text: about.hero.description }));
    copy.append(linkButton(about.hero.primaryButton.label, about.hero.primaryButton.href, 'button-gradient'));

    const visual = createElement('div', { className: 'about-hero-visual', attributes: { 'aria-hidden': 'true' } });
    visual.append(createElement('div', { className: 'about-hero-orb' }));
    visual.append(createElement('div', { className: 'about-interface-panel panel-one' }));
    visual.append(createElement('div', { className: 'about-interface-panel panel-two' }));
    visual.append(createElement('div', { className: 'about-interface-mark', text: 'DD' }));

    inner.append(breadcrumb, copy, visual);
    hero.append(inner);
    main.append(hero);
  }

  if (about.visibility?.introduction) {
    const section = createElement('section', { className: 'about-section section' });
    const inner = createElement('div', { className: 'about-introduction container' });
    const copy = createElement('div', { className: 'about-introduction-copy' });
    copy.append(sectionHeader(about.introduction.eyebrow, about.introduction.heading));
    (about.introduction.paragraphs || []).forEach((paragraph) => copy.append(createElement('p', { className: 'lead', text: paragraph })));

    const visual = createElement('div', { className: 'agency-interface-visual', attributes: { 'aria-hidden': 'true' } });
    visual.append(createElement('div', { className: 'interface-window' }));
    visual.append(createElement('div', { className: 'interface-sidebar' }));
    visual.append(createElement('div', { className: 'interface-content' }));
    inner.append(copy, visual);
    prepareReveal(inner);
    section.append(inner);
    main.append(section);
  }

  if (about.visibility?.missionVision) {
    const section = createElement('section', { className: 'about-section section section-alternate' });
    const inner = createElement('div', { className: 'container' });
    inner.append(sectionHeader('Purpose & Direction', 'Where we are going and what guides us.', '', 'section-header-center'));
    const grid = createElement('div', { className: 'mission-vision-grid' });

    const missionCard = createElement('article', { className: 'mission-vision-card mission-card glass-surface' });
    missionCard.append(createElement('span', { className: 'mission-index', text: '01' }));
    missionCard.append(createElement('h3', { text: missionVision.mission?.title || 'Our Mission' }));
    missionCard.append(createElement('p', { text: missionVision.mission?.statement || profile.mission }));
    const visionCard = createElement('article', { className: 'mission-vision-card vision-card glass-surface' });
    visionCard.append(createElement('span', { className: 'mission-index', text: '02' }));
    visionCard.append(createElement('h3', { text: missionVision.vision?.title || 'Our Vision' }));
    visionCard.append(createElement('p', { text: missionVision.vision?.statement || profile.vision }));
    prepareReveal(missionCard);
    prepareReveal(visionCard);
    grid.append(missionCard, visionCard);
    inner.append(grid);
    section.append(inner);
    main.append(section);
  }

  if (about.visibility?.story) {
    const section = createElement('section', { className: 'about-section section' });
    const inner = createElement('div', { className: 'about-story container' });
    const copy = createElement('div', { className: 'about-story-copy' });
    copy.append(sectionHeader(about.story.eyebrow, about.story.heading));
    (about.story.paragraphs || []).forEach((paragraph) => copy.append(createElement('p', { text: paragraph })));

    const highlight = createElement('aside', { className: 'story-highlight glass-surface' });
    highlight.append(createElement('span', { className: 'story-mark', text: '“', attributes: { 'aria-hidden': 'true' } }));
    highlight.append(createElement('p', { text: about.story.highlight }));
    inner.append(copy, highlight);
    prepareReveal(inner);
    section.append(inner);
    main.append(section);
  }

  if (about.visibility?.coreValues) {
    const values = [...(profile.coreValues?.length ? profile.coreValues : coreValues.values || [])].sort((a, b) => (a.order || 0) - (b.order || 0));
    if (values.length) {
      const section = createElement('section', { className: 'about-section section section-alternate' });
      const inner = createElement('div', { className: 'container' });
      inner.append(sectionHeader('Core Values', 'Principles that guide every decision.', '', 'section-header-center'));
      const grid = createElement('div', { className: 'about-values-grid' });
      values.forEach((value, index) => {
        const card = createElement('article', { className: 'about-value-card glass-surface' });
        card.append(createElement('span', { className: 'value-number', text: String(index + 1).padStart(2, '0') }));
        card.append(createElement('h3', { text: value.title }));
        card.append(createElement('p', { text: value.description }));
        prepareReveal(card);
        grid.append(card);
      });
      inner.append(grid);
      section.append(inner);
      main.append(section);
    }
  }

  if (about.visibility?.philosophy) {
    const principles = [...(philosophy.principles || [])].sort((a, b) => (a.order || 0) - (b.order || 0));
    if (principles.length) {
      const section = createElement('section', { className: 'about-section section' });
      const inner = createElement('div', { className: 'container' });
      inner.append(sectionHeader(philosophy.eyebrow, philosophy.heading, '', 'section-header-left'));
      const list = createElement('div', { className: 'philosophy-list' });
      principles.forEach((principle, index) => {
        const item = createElement('article', { className: 'philosophy-item' });
        item.append(createElement('span', { className: 'philosophy-number', text: String(index + 1).padStart(2, '0') }));
        const copy = createElement('div');
        copy.append(createElement('h3', { text: principle.title }));
        copy.append(createElement('p', { text: principle.description }));
        item.append(copy);
        prepareReveal(item);
        list.append(item);
      });
      inner.append(list);
      section.append(inner);
      main.append(section);
    }
  }

  if (about.visibility?.technicalExpertise) {
    const activeSkills = [...(skills.skills || [])].filter((skill) => skill.active !== false).sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
    if (activeSkills.length) {
      const section = createElement('section', { className: 'about-section section section-alternate' });
      const inner = createElement('div', { className: 'container' });
      inner.append(sectionHeader('Technical Expertise', 'Modern tools for considered digital experiences.', '', 'section-header-center'));
      const groups = new Map();
      activeSkills.forEach((skill) => {
        if (!groups.has(skill.category)) groups.set(skill.category, []);
        groups.get(skill.category).push(skill);
      });
      const grid = createElement('div', { className: 'about-skills-grid' });
      groups.forEach((items, category) => {
        const group = createElement('article', { className: 'about-skill-card glass-surface' });
        group.append(createElement('h3', { text: category }));
        const list = createElement('ul');
        items.forEach((skill) => list.append(createElement('li', { text: skill.name })));
        group.append(list);
        prepareReveal(group);
        grid.append(group);
      });
      inner.append(grid);
      section.append(inner);
      main.append(section);
    }
  }

  if (about.visibility?.founder) {
    const founder = founderData.founder || profile.founder;
    if (founder?.name) {
      const section = createElement('section', { className: 'about-section section' });
      const inner = createElement('div', { className: 'founder-layout container' });
      const photo = createElement('div', { className: 'founder-photo' });
      if (founder.image) photo.append(createElement('img', { attributes: { src: founder.image, alt: founder.name, loading: 'lazy' } }));
      else photo.append(createElement('div', { className: 'founder-placeholder', text: 'Founder photograph', attributes: { 'aria-label': 'Founder photograph unavailable' } }));

      const copy = createElement('div', { className: 'founder-copy' });
      copy.append(sectionHeader('Founder', 'The Mind Behind The Digital Dimension.'));
      copy.append(createElement('h3', { text: founder.name }));
      if (founder.role) copy.append(createElement('p', { className: 'founder-role', text: founder.role }));
      if (founder.bio) copy.append(createElement('p', { className: 'lead', text: founder.bio }));
      if (founder.expertise?.length) {
        const expertise = createElement('ul', { className: 'founder-expertise' });
        founder.expertise.forEach((item) => expertise.append(createElement('li', { text: item })));
        copy.append(expertise);
      }
      inner.append(photo, copy);
      prepareReveal(inner);
      section.append(inner);
      main.append(section);
    }
  }

  if (about.visibility?.journey) {
    const entries = [...(journey.entries || [])].filter((entry) => entry.title && entry.description);
    if (entries.length) {
      const section = createElement('section', { className: 'about-section section section-alternate' });
      const inner = createElement('div', { className: 'container' });
      inner.append(sectionHeader('Development Journey', journey.heading || 'Growing Through Ideas, Learning Through Development.', '', 'section-header-center'));
      const timeline = createElement('ol', { className: 'about-timeline' });
      entries.forEach((entry, index) => {
        const item = createElement('li', { className: 'about-timeline-item' });
        item.append(createElement('span', { className: 'timeline-marker', text: String(index + 1).padStart(2, '0') }));
        const card = createElement('article', { className: 'timeline-card glass-surface' });
        if (entry.date) card.append(createElement('span', { className: 'eyebrow', text: entry.date }));
        card.append(createElement('h3', { text: entry.title }));
        card.append(createElement('p', { text: entry.description }));
        item.append(card);
        prepareReveal(item);
        timeline.append(item);
      });
      inner.append(timeline);
      section.append(inner);
      main.append(section);
    }
  }

  if (about.visibility?.cta) {
    const section = createElement('section', { className: 'about-section about-final-cta section bg-primary-ambient' });
    const inner = createElement('div', { className: 'about-final-cta-inner container glass-highlight' });
    inner.append(createElement('span', { className: 'eyebrow', text: about.cta.eyebrow }));
    inner.append(createElement('h2', { className: 'section-title', text: about.cta.heading }));
    inner.append(createElement('p', { className: 'section-description', text: about.cta.description }));
    const actions = createElement('div', { className: 'cta-actions' });
    actions.append(linkButton(about.cta.primaryButton.label, about.cta.primaryButton.href, 'button-gradient'));
    actions.append(linkButton(about.cta.secondaryButton.label, about.cta.secondaryButton.href, 'button-outline'));
    inner.append(actions);
    section.append(inner);
    main.append(section);
  }

  const seo = data['seo.json'];
  if (seo?.pages?.about) {
    document.title = seo.pages.about.title;
    const meta = query('meta[name="description"]');
    if (meta) meta.setAttribute('content', seo.pages.about.description);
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
    main.querySelectorAll('.about-reveal').forEach((element) => observer.observe(element));
  } else {
    main.querySelectorAll('.about-reveal').forEach((element) => element.classList.add('is-revealed'));
  }
}
