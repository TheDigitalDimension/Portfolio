import { loadJSON } from '../core/data-loader.js';
import { createElement, query } from '../core/dom.js';
import { resolveRouteUrl } from '../core/helpers.js';

function createHeader(eyebrow, heading, description = '', centered = false) {
  const header = createElement('header', { className: `section-header ${centered ? 'section-header-center' : ''}` });
  if (eyebrow) header.append(createElement('span', { className: 'eyebrow', text: eyebrow }));
  header.append(createElement('h2', { className: 'section-title', text: heading }));
  if (description) header.append(createElement('p', { className: 'section-description', text: description }));
  return header;
}

function projectMatches(project, category, search) {
  const categoryMatch = category === 'All Projects' || project.category === category;
  const normalizedSearch = search.trim().toLowerCase();
  if (!normalizedSearch) return categoryMatch;
  const searchable = [project.name, project.category, project.shortDescription, project.description, ...(project.technologies || []), ...(project.tags || [])].filter(Boolean).join(' ').toLowerCase();
  return categoryMatch && searchable.includes(normalizedSearch);
}

function revealElement(element) {
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) element.classList.add('projects-reveal');
}

export function createProjectCard(project, featured = false) {
  const card = createElement('article', { className: `project-card-item ${featured ? 'project-card-featured' : ''}` });
  const visual = createElement('a', { className: 'project-card-visual', attributes: { href: resolveRouteUrl(`/projects/${encodeURIComponent(project.slug)}/`), 'aria-label': `View ${project.name}` } });

  if (project.thumbnail || project.mainImage) {
    visual.append(createElement('img', { attributes: { src: project.thumbnail || project.mainImage, alt: `${project.name} project preview`, loading: 'lazy' } }));
  } else {
    const placeholder = createElement('div', { className: 'project-card-placeholder' });
    placeholder.append(createElement('span', { text: project.category }));
    placeholder.append(createElement('strong', { text: project.name }));
    visual.append(placeholder);
  }

  if (project.gallery?.length) {
    const galleryCount = createElement('span', { className: 'project-gallery-count', text: `${project.gallery.length} preview${project.gallery.length === 1 ? '' : 's'}` });
    visual.append(galleryCount);
  }

  const copy = createElement('div', { className: 'project-card-copy' });
  copy.append(createElement('p', { className: 'eyebrow', text: project.category }));
  copy.append(createElement('h3', { text: project.name }));
  copy.append(createElement('p', { text: project.shortDescription || project.description }));

  if (project.technologies?.length) {
    const technologies = createElement('ul', { className: 'project-tech-list', attributes: { 'aria-label': 'Technologies used' } });
    project.technologies.forEach((technology) => technologies.append(createElement('li', { text: technology })));
    copy.append(technologies);
  }

  const status = createElement('span', { className: 'project-status', text: project.status || project.projectType });
  copy.append(status);
  const link = createElement('a', { className: 'button button-text', attributes: { href: resolveRouteUrl(`/projects/${encodeURIComponent(project.slug)}/`) }, text: 'View Project' });
  copy.append(link);

  card.append(visual, copy);
  revealElement(card);
  return card;
}

export function createLightbox(galleryItems, initialIndex = 0) {
  if (!galleryItems.length) return;
  const backdrop = createElement('div', { className: 'project-lightbox', attributes: { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Project image viewer' } });
  const close = createElement('button', { className: 'lightbox-close', attributes: { type: 'button', 'aria-label': 'Close image viewer' }, text: 'Close' });
  const image = createElement('img', { className: 'lightbox-image', attributes: { alt: 'Project preview' } });
  let index = 0;

  const show = (nextIndex) => {
    index = (nextIndex + galleryItems.length) % galleryItems.length;
    image.setAttribute('src', galleryItems[index]);
  };

  const previous = createElement('button', { className: 'lightbox-nav lightbox-prev', attributes: { type: 'button', 'aria-label': 'Previous image' }, text: 'Prev' });
  const next = createElement('button', { className: 'lightbox-nav lightbox-next', attributes: { type: 'button', 'aria-label': 'Next image' }, text: 'Next' });
  show(initialIndex);

  const previousFocus = document.activeElement;
  const closeLightbox = () => {
    backdrop.remove();
    document.body.classList.remove('has-lightbox');
    if (previousFocus) previousFocus.focus();
  };

  close.addEventListener('click', closeLightbox);
  previous.addEventListener('click', () => show(index - 1));
  next.addEventListener('click', () => show(index + 1));
  backdrop.addEventListener('click', (event) => {
    if (event.target === backdrop) closeLightbox();
  });
  document.addEventListener('keydown', function handleKey(event) {
    if (!backdrop.isConnected) {
      document.removeEventListener('keydown', handleKey);
      return;
    }
    if (event.key === 'Escape') closeLightbox();
    if (event.key === 'ArrowLeft') show(index - 1);
    if (event.key === 'ArrowRight') show(index + 1);
  });

  backdrop.append(close, previous, image, next);
  document.body.append(backdrop);
  document.body.classList.add('has-lightbox');
  close.focus();
}

export async function initializeProjects(appContext) {
  const main = query('#main-content[data-page="projects"]');
  if (!main) return;

  const projectData = await loadJSON('projects.json');
  const projects = (projectData.projects || []).filter((project) => project.visibility !== false);
  const settings = projectData.settings || { initialLimit: 6, loadMoreCount: 4 };

  main.className = 'projects-page';
  main.replaceChildren();

  const hero = createElement('section', { className: 'projects-hero section bg-cinematic', attributes: { 'aria-labelledby': 'projects-hero-title' } });
  const heroInner = createElement('div', { className: 'projects-hero-inner container' });
  const breadcrumb = createElement('nav', { className: 'breadcrumb', attributes: { 'aria-label': 'Breadcrumb' } });
  const breadcrumbList = createElement('ol');
  breadcrumbList.append(createElement('li', { text: '' }));
  const homeCrumb = createElement('li');
  homeCrumb.append(createElement('a', { attributes: { href: resolveRouteUrl('/') }, text: 'Home' }));
  homeCrumb.append(createElement('span', { text: '/', attributes: { 'aria-hidden': 'true' } }));
  breadcrumbList.replaceChildren(homeCrumb);
  const projectsCrumb = createElement('li');
  projectsCrumb.append(createElement('a', { attributes: { href: resolveRouteUrl('/projects/') }, text: 'Projects' }));
  breadcrumbList.append(projectsCrumb);
  breadcrumb.append(breadcrumbList);

  const copy = createElement('div', { className: 'projects-hero-copy' });
  copy.append(createElement('span', { className: 'eyebrow', text: 'Our Creative Work' }));
  copy.append(createElement('h1', { className: 'hero-heading', attributes: { id: 'projects-hero-title' }, text: 'Turning Ideas Into Digital Experiences.' }));
  copy.append(createElement('p', { className: 'lead', text: 'Explore our collection of websites, creative digital experiences, and custom development projects. Every project represents a unique idea transformed into a functional and engaging digital solution.' }));
  const actions = createElement('div', { className: 'projects-hero-actions' });
  actions.append(createElement('a', { className: 'button button-gradient', attributes: { href: '#portfolio-grid' }, text: 'Explore Projects' }));
  actions.append(createElement('a', { className: 'button button-outline', attributes: { href: resolveRouteUrl('/contact/') }, text: 'Start Your Project' }));
  copy.append(actions);

  const visual = createElement('div', { className: 'projects-hero-visual', attributes: { 'aria-hidden': 'true' } });
  projects.slice(0, 3).forEach((project, index) => {
    const preview = createElement('div', { className: `portfolio-preview preview-${index + 1}` });
    preview.append(createElement('span', { text: project.category }));
    preview.append(createElement('strong', { text: project.name }));
    visual.append(preview);
  });
  heroInner.append(breadcrumb, copy, visual);
  hero.append(heroInner);
  main.append(hero);

  const introduction = createElement('section', { className: 'projects-section section' });
  const introductionInner = createElement('div', { className: 'projects-introduction container' });
  const introductionCopy = createElement('div');
  introductionCopy.append(createHeader('Portfolio', 'Work That Brings Ideas to Life.', 'From professional business websites to personalized digital experiences and custom software concepts, our work reflects a commitment to creativity, functionality, and thoughtful development.'));
  introductionInner.append(introductionCopy);
  const introductionVisual = createElement('div', { className: 'projects-introduction-visual', attributes: { 'aria-hidden': 'true' } });
  introductionVisual.append(createElement('div', { className: 'portfolio-orbit orbit-a' }));
  introductionVisual.append(createElement('div', { className: 'portfolio-orbit orbit-b' }));
  introductionVisual.append(createElement('div', { className: 'portfolio-mark', text: 'DD' }));
  introductionInner.append(introductionVisual);
  introduction.append(introductionInner);
  main.append(introduction);

  if (settings.enableFeaturedProjects !== false) {
    const featured = [...projects].filter((project) => project.featured).sort((a, b) => (a.featuredOrder || 0) - (b.featuredOrder || 0)).slice(0, settings.featuredMaximum || 3);
    if (featured.length) {
      const featuredSection = createElement('section', { className: 'projects-section section section-alternate' });
      const featuredInner = createElement('div', { className: 'container' });
      featuredInner.append(createHeader('Featured Projects', 'Selected project showcases.', 'Highlighted concepts and personal work with distinctive presentation.'));
      const featuredGrid = createElement('div', { className: 'featured-project-grid' });
      featured.forEach((project) => featuredGrid.append(createProjectCard(project, true)));
      featuredInner.append(featuredGrid);
      featuredSection.append(featuredInner);
      main.append(featuredSection);
    }
  }

  const portfolioSection = createElement('section', { className: 'projects-section section', attributes: { id: 'portfolio-grid' } });
  const portfolioInner = createElement('div', { className: 'container' });
  portfolioInner.append(createHeader('Complete Portfolio', 'Explore the project collection.', 'Filter by category or search project names, descriptions, technologies, and tags.', true));

  const toolbar = createElement('div', { className: 'project-toolbar' });
  const filterGroup = createElement('div', { className: 'project-filter-group', attributes: { role: 'group', 'aria-label': 'Filter projects by category' } });
  const searchWrap = createElement('label', { className: 'project-search' });
  searchWrap.append(createElement('span', { className: 'visually-hidden', text: 'Search projects' }));
  const searchInput = createElement('input', { attributes: { type: 'search', placeholder: 'Search projects...', autocomplete: 'off' } });
  const clearSearch = createElement('button', { className: 'project-search-clear', attributes: { type: 'button', 'aria-label': 'Clear project search' }, text: 'Clear' });
  searchWrap.append(searchInput, clearSearch);
  toolbar.append(filterGroup, searchWrap);

  const categories = ['All Projects', ...Array.from(new Set(projects.map((project) => project.category).filter(Boolean)))];
  let activeCategory = 'All Projects';
  let visibleCount = settings.initialLimit || 6;

  categories.forEach((category) => {
    const button = createElement('button', { className: `project-filter ${category === activeCategory ? 'is-active' : ''}`, attributes: { type: 'button', 'aria-pressed': category === activeCategory ? 'true' : 'false' }, text: category });
    button.addEventListener('click', () => {
      activeCategory = category;
      visibleCount = settings.initialLimit || 6;
      filterGroup.querySelectorAll('.project-filter').forEach((item) => {
        const active = item === button;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      renderGrid();
    });
    filterGroup.append(button);
  });

  const count = createElement('p', { className: 'project-result-count', attributes: { 'aria-live': 'polite' } });
  const grid = createElement('div', { className: 'project-grid' });
  const empty = createElement('div', { className: 'project-empty', text: 'No projects match your search.' });
  const loadMore = createElement('button', { className: 'button button-outline project-load-more', attributes: { type: 'button' }, text: 'Load More Projects' });

  const renderGrid = () => {
    const matches = [...projects].sort((a, b) => (a.order || 0) - (b.order || 0)).filter((project) => projectMatches(project, activeCategory, searchInput.value));
    grid.replaceChildren();
    empty.hidden = matches.length > 0;
    matches.slice(0, visibleCount).forEach((project) => grid.append(createProjectCard(project, false)));
    count.textContent = `${Math.min(visibleCount, matches.length)} of ${matches.length} project${matches.length === 1 ? '' : 's'} shown`;
    loadMore.hidden = matches.length <= visibleCount;

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries, revealObserver) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            revealObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12 });
      grid.querySelectorAll('.projects-reveal').forEach((item) => observer.observe(item));
    } else {
      grid.querySelectorAll('.projects-reveal').forEach((item) => item.classList.add('is-revealed'));
    }
  };

  searchInput.addEventListener('input', () => {
    visibleCount = settings.initialLimit || 6;
    renderGrid();
  });
  clearSearch.addEventListener('click', () => {
    searchInput.value = '';
    visibleCount = settings.initialLimit || 6;
    searchInput.focus();
    renderGrid();
  });
  loadMore.addEventListener('click', () => {
    visibleCount += settings.loadMoreCount || 4;
    renderGrid();
  });

  portfolioInner.append(toolbar, count, grid, empty);
  const loadMoreWrap = createElement('div', { className: 'project-load-more-wrap' });
  loadMoreWrap.append(loadMore);
  portfolioInner.append(loadMoreWrap);
  portfolioSection.append(portfolioInner);
  main.append(portfolioSection);
  renderGrid();

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries, revealObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    main.querySelectorAll('.projects-reveal').forEach((item) => observer.observe(item));
  }

  const seo = appContext.data['seo.json'];
  if (seo?.pages?.projects) {
    document.title = seo.pages.projects.title;
    const description = query('meta[name="description"]');
    if (description) description.setAttribute('content', seo.pages.projects.description);
  }

  main.querySelectorAll('.project-card-visual').forEach((link) => {
    link.addEventListener('dblclick', (event) => event.preventDefault());
  });

  main.querySelectorAll('.project-card-visual').forEach((visual) => {
    visual.addEventListener('contextmenu', (event) => {
      if (!visual.querySelector('img')) event.preventDefault();
    });
  });

  window.projectPortfolioLightbox = createLightbox;
}
