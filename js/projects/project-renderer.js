import { createElement, query } from '../core/dom.js';
import { resolveRouteUrl } from '../core/helpers.js';
import { createLightbox } from '../pages/projects.js';
import { createProjectCard } from '../pages/projects.js';
import { getRelatedProjects } from './project-related.js';
import { normalizeGallery } from './project-gallery.js';

function safeLink(url) {
  if (!url) return null;
  try {
    const parsed = new URL(url, location.origin);
    return ['http:', 'https:'].includes(parsed.protocol) ? parsed.href : null;
  } catch {
    return null;
  }
}

function addReveal(element) {
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) element.classList.add('detail-reveal');
}

export function renderProjectNotFound(main) {
  main.className = 'project-detail-page';
  main.replaceChildren();
  const section = createElement('section', { className: 'project-detail-empty section' });
  const inner = createElement('div', { className: 'container' });
  inner.append(createElement('h1', { text: 'Project Not Found' }));
  inner.append(createElement('p', { text: 'The project you are looking for may have been moved or is no longer available.' }));
  const actions = createElement('div', { className: 'cta-actions' });
  actions.append(createElement('a', { className: 'button button-outline', attributes: { href: resolveRouteUrl('/projects/') }, text: 'Back to Projects' }));
  actions.append(createElement('a', { className: 'button button-gradient', attributes: { href: resolveRouteUrl('/') }, text: 'Homepage' }));
  inner.append(actions);
  section.append(inner);
  main.append(section);
}

export function renderProjectDetail(main, projectData, project) {
  main.className = 'project-detail-page';
  main.replaceChildren();

  const hero = createElement('section', { className: 'project-detail-hero section bg-cinematic', attributes: { 'aria-labelledby': 'project-detail-title' } });
  const heroInner = createElement('div', { className: 'project-detail-hero-inner container' });
  const heroCopy = createElement('div', { className: 'project-detail-hero-copy' });
  heroCopy.append(createElement('a', { className: 'eyebrow', attributes: { href: resolveRouteUrl('/projects/') }, text: 'Back to Projects' }));
  heroCopy.append(createElement('h1', { className: 'hero-heading', attributes: { id: 'project-detail-title' }, text: project.name }));
  heroCopy.append(createElement('p', { className: 'lead', text: project.shortDescription || project.description }));
  const meta = createElement('div', { className: 'project-detail-hero-meta' });
  if (project.category) meta.append(createElement('span', { text: project.category }));
  if (project.projectType) meta.append(createElement('span', { text: project.projectType }));
  if (project.status) meta.append(createElement('span', { text: project.status }));
  heroCopy.append(meta);

  const liveDemo = safeLink(project.links?.liveDemo);
  if (liveDemo) {
    const actions = createElement('div', { className: 'cta-actions' });
    actions.append(createElement('a', { className: 'button button-gradient', attributes: { href: liveDemo, target: '_blank', rel: 'noopener noreferrer' }, text: 'View Live Website' }));
    heroCopy.append(actions);
  }

  const heroVisual = createElement('div', { className: 'project-detail-visual project-detail-hero-visual' });
  const heroSrc = project.hero?.src || project.mainImage || project.thumbnail;
  if (heroSrc) {
    heroVisual.append(createElement('img', { attributes: { src: heroSrc, alt: project.hero?.alt || `${project.name} project preview`, loading: 'eager' } }));
  } else {
    const fallback = createElement('div', { className: 'project-detail-placeholder' });
    fallback.append(createElement('span', { text: project.category }));
    fallback.append(createElement('strong', { text: project.name }));
    heroVisual.append(fallback);
  }
  heroInner.append(heroCopy, heroVisual);
  hero.append(heroInner);
  main.append(hero);

  const overview = createElement('section', { className: 'project-detail-overview section' });
  const overviewInner = createElement('div', { className: 'project-detail-layout container' });
  const overviewCopy = createElement('div', { className: 'project-detail-overview-copy' });
  overviewCopy.append(createElement('span', { className: 'eyebrow', text: 'Project Overview' }));
  overviewCopy.append(createElement('h2', { className: 'section-title', text: 'Understanding the Work' }));
  overviewCopy.append(createElement('p', { className: 'lead', text: project.overview?.description || project.description }));

  const objectives = project.overview?.objectives || project.objectives;
  if (objectives?.length) {
    const objectiveList = createElement('ul', { className: 'project-detail-list' });
    objectives.forEach((objective) => objectiveList.append(createElement('li', { text: objective })));
    overviewCopy.append(objectiveList);
  }

  const information = createElement('aside', { className: 'project-detail-meta glass-surface' });
  if (project.category) information.append(createElement('p', { text: `Category: ${project.category}` }));
  if (project.projectType) information.append(createElement('p', { text: `Project Type: ${project.projectType}` }));
  if (project.status) information.append(createElement('p', { text: `Status: ${project.status}` }));
  if (project.overview?.client) information.append(createElement('p', { text: `Client: ${project.overview.client}` }));
  if (project.overview?.duration) information.append(createElement('p', { text: `Duration: ${project.overview.duration}` }));

  const technologies = project.technologies || [];
  if (technologies.length) {
    information.append(createElement('h3', { className: 'project-detail-subheading', text: project.technologyContext || 'Technologies' }));
    const list = createElement('ul', { className: 'project-tech-list' });
    technologies.forEach((technology) => list.append(createElement('li', { text: typeof technology === 'string' ? technology : technology.name })));
    information.append(list);
  }
  overviewInner.append(overviewCopy, information);
  addReveal(overviewInner);
  overview.append(overviewInner);
  main.append(overview);

  if (project.challenge?.description || project.solution?.description) {
    const problem = createElement('section', { className: 'project-detail-problem section section-alternate' });
    const grid = createElement('div', { className: 'project-detail-challenge-grid container' });
    if (project.challenge?.description) {
      const challenge = createElement('article', { className: 'challenge-card glass-surface' });
      challenge.append(createElement('span', { className: 'eyebrow', text: 'Challenge' }));
      challenge.append(createElement('h2', { className: 'section-title', text: project.challenge.title || 'The Challenge' }));
      challenge.append(createElement('p', { text: project.challenge.description }));
      addReveal(challenge);
      grid.append(challenge);
    }
    if (project.solution?.description) {
      const solution = createElement('article', { className: 'solution-card glass-surface' });
      solution.append(createElement('span', { className: 'eyebrow', text: 'Solution' }));
      solution.append(createElement('h2', { className: 'section-title', text: project.solution.title || 'Our Solution' }));
      solution.append(createElement('p', { text: project.solution.description }));
      addReveal(solution);
      grid.append(solution);
    }
    problem.append(grid);
    main.append(problem);
  }

  if (project.features?.length) {
    const featuresSection = createElement('section', { className: 'project-detail-features section' });
    const inner = createElement('div', { className: 'container' });
    inner.append(createElement('h2', { className: 'section-title', text: 'Features & Functionality' }));
    const grid = createElement('div', { className: 'project-feature-grid' });
    project.features.forEach((feature, index) => {
      const card = createElement('article', { className: 'project-feature-card glass-surface' });
      card.append(createElement('span', { className: 'feature-number', text: String(index + 1).padStart(2, '0') }));
      card.append(createElement('h3', { text: typeof feature === 'string' ? feature : feature.title }));
      if (typeof feature !== 'string' && feature.description) card.append(createElement('p', { text: feature.description }));
      addReveal(card);
      grid.append(card);
    });
    inner.append(grid);
    featuresSection.append(inner);
    main.append(featuresSection);
  }

  if (technologies.length) {
    const techSection = createElement('section', { className: 'project-detail-technologies section section-alternate' });
    const inner = createElement('div', { className: 'container' });
    inner.append(createElement('h2', { className: 'section-title', text: project.technologyContext ? 'Suggested Technology Stack' : 'Technology Behind the Project' }));
    const grid = createElement('div', { className: 'project-detail-tech-grid' });
    technologies.forEach((technology) => {
      const card = createElement('article', { className: 'project-tech-card glass-surface' });
      card.append(createElement('h3', { text: typeof technology === 'string' ? technology : technology.name }));
      if (typeof technology !== 'string' && technology.category) card.append(createElement('p', { text: technology.category }));
      addReveal(card);
      grid.append(card);
    });
    inner.append(grid);
    techSection.append(inner);
    main.append(techSection);
  }

  const galleryItems = normalizeGallery(project);
  if (galleryItems.length) {
    const gallerySection = createElement('section', { className: 'project-detail-gallery section' });
    const inner = createElement('div', { className: 'container' });
    inner.append(createElement('h2', { className: 'section-title', text: 'Project Screenshots & Visual Gallery' }));
    const grid = createElement('div', { className: 'project-detail-gallery-grid' });
    galleryItems.forEach((item, index) => {
      const button = createElement('button', { className: `project-gallery-image gallery-${item.type}`, attributes: { type: 'button', 'aria-label': `Open ${item.alt}` } });
      button.append(createElement('img', { attributes: { src: item.src, alt: item.alt, loading: 'lazy' } }));
      if (item.caption) button.append(createElement('span', { className: 'gallery-caption', text: item.caption }));
      button.addEventListener('click', () => createLightbox(galleryItems.map((galleryItem) => galleryItem.src), index));
      addReveal(button);
      grid.append(button);
    });
    inner.append(grid);
    gallerySection.append(inner);
    main.append(gallerySection);
  }

  const github = safeLink(project.links?.github);
  const external = safeLink(project.links?.external);
  if (liveDemo || github || external) {
    const demo = createElement('section', { className: 'project-detail-demo section section-alternate' });
    const inner = createElement('div', { className: 'project-detail-demo-inner container glass-highlight' });
    inner.append(createElement('h2', { className: 'section-title', text: 'Explore the Project' }));
    const actions = createElement('div', { className: 'cta-actions' });
    if (liveDemo) actions.append(createElement('a', { className: 'button button-gradient', attributes: { href: liveDemo, target: '_blank', rel: 'noopener noreferrer' }, text: 'View Live Website' }));
    if (github) actions.append(createElement('a', { className: 'button button-outline', attributes: { href: github, target: '_blank', rel: 'noopener noreferrer' }, text: 'View Source Code' }));
    if (external) actions.append(createElement('a', { className: 'button button-outline', attributes: { href: external, target: '_blank', rel: 'noopener noreferrer' }, text: 'Visit Project' }));
    inner.append(actions);
    demo.append(inner);
    main.append(demo);
  }

  if (project.highlights?.length) {
    const highlightSection = createElement('section', { className: 'project-detail-highlights section' });
    const inner = createElement('div', { className: 'container' });
    inner.append(createElement('h2', { className: 'section-title', text: 'Project Highlights' }));
    const grid = createElement('div', { className: 'project-highlight-grid' });
    project.highlights.forEach((highlight) => {
      const card = createElement('article', { className: 'project-highlight-card glass-surface' });
      card.append(createElement('h3', { text: highlight.title }));
      if (highlight.description) card.append(createElement('p', { text: highlight.description }));
      addReveal(card);
      grid.append(card);
    });
    inner.append(grid);
    highlightSection.append(inner);
    main.append(highlightSection);
  }

  const related = getRelatedProjects(projectData, project, project.relatedProjects?.limit || 3);
  if (related.length) {
    const relatedSection = createElement('section', { className: 'project-detail-related section section-alternate' });
    const inner = createElement('div', { className: 'container' });
    inner.append(createElement('h2', { className: 'section-title', text: 'You May Also Like' }));
    const grid = createElement('div', { className: 'related-project-grid' });
    related.forEach((item) => grid.append(createProjectCard(item, false)));
    inner.append(grid);
    relatedSection.append(inner);
    main.append(relatedSection);
  }

  if (project.cta?.enabled !== false) {
    const cta = createElement('section', { className: 'project-detail-cta section bg-primary-ambient' });
    const inner = createElement('div', { className: 'project-detail-cta-inner container glass-highlight' });
    inner.append(createElement('span', { className: 'eyebrow', text: 'Project Inquiry' }));
    inner.append(createElement('h2', { className: 'section-title', text: 'Have a Similar Project in Mind?' }));
    inner.append(createElement('p', { className: 'section-description', text: 'Every great project starts with an idea. If you are looking to build something similar or have a different digital solution in mind, let\'s discuss how we can bring your vision to life.' }));
    const actions = createElement('div', { className: 'cta-actions' });
    actions.append(createElement('a', { className: 'button button-gradient', attributes: { href: resolveRouteUrl(`/contact/?project=${encodeURIComponent(project.slug)}`) }, text: project.cta?.label || 'Start a Similar Project' }));
    actions.append(createElement('a', { className: 'button button-outline', attributes: { href: resolveRouteUrl('/projects/') }, text: 'Back to Projects' }));
    inner.append(actions);
    cta.append(inner);
    main.append(cta);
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
    main.querySelectorAll('.detail-reveal').forEach((element) => observer.observe(element));
  } else {
    main.querySelectorAll('.detail-reveal').forEach((element) => element.classList.add('is-revealed'));
  }
}
