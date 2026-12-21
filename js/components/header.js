import { loadMultipleJSON } from '../core/data-loader.js';
import { createElement, query } from '../core/dom.js';
import { resolveRouteUrl, throttle } from '../core/helpers.js';

function isActiveUrl(itemUrl) {
  const cleanPath = location.pathname.replace(/index\.html$/i, '').replace(/\/+/g, '/');
  if (itemUrl === '/') return cleanPath === '/' || cleanPath === '';
  const target = itemUrl.replace(/\/+/g, '/');
  if (!target.startsWith('/')) return cleanPath === `/${target}`;
  if (cleanPath === target) return true;
  if (target === '/projects/') return /^\/projects\/[^/]+\/|^\/projects\/detail\//.test(cleanPath);
  return cleanPath.startsWith(`${target.replace(/\/$/, '')}/`);
}

function createLogo(siteData) {
  const link = createElement('a', { className: 'brand-link', attributes: { href: resolveRouteUrl('/'), 'aria-label': 'The Digital Dimension home' } });
  const primary = siteData.logoPaths?.primary;
  if (primary) {
    const image = createElement('img', { attributes: { src: primary, alt: 'The Digital Dimension' } });
    link.append(image);
  } else {
    const text = createElement('span', { className: 'brand-text', text: siteData.brandName });
    link.append(text);
  }
  return link;
}

function createAvailability(contactData) {
  const status = contactData.businessAvailability;
  if (!status || typeof status !== 'object' || status.visible === false) return null;

  const wrapper = createElement('div', { className: 'availability' + (status.available ? '' : ' is-unavailable') });
  wrapper.append(createElement('span', { className: 'availability-dot', attributes: { 'aria-hidden': 'true' } }));
  wrapper.append(createElement('span', { text: status.text || (status.available ? 'Available for Projects' : 'Currently Unavailable') }));
  return wrapper;
}

export async function initializeHeader(appContext) {
  if (query('.site-header')) return;

  const data = await loadMultipleJSON(['navigation.json', 'contact.json']);
  const siteData = appContext.data['site.json'];
  const navigationData = data['navigation.json'];
  const contactData = data['contact.json'] || {};
  if (!navigationData) return;

  const header = createElement('header', { className: 'site-header', attributes: { 'aria-label': 'Site header' } });
  const inner = createElement('div', { className: 'header-inner container' });
  inner.append(createLogo(siteData));

  const desktopNav = createElement('nav', { className: 'desktop-nav', attributes: { 'aria-label': 'Primary navigation' } });
  const desktopList = createElement('ul', { className: 'desktop-nav-list' });

  for (const item of [...(navigationData.main || [])].sort((a, b) => (a.order || 0) - (b.order || 0)).filter((item) => item.active !== false)) {
    const listItem = createElement('li');
    const link = createElement('a', { className: 'desktop-nav-link' + (isActiveUrl(item.url) ? ' is-active' : ''), attributes: { href: resolveRouteUrl(item.url), text: null } });
    link.textContent = item.label;
    if (isActiveUrl(item.url)) link.setAttribute('aria-current', 'page');
    listItem.append(link);
    desktopList.append(listItem);
  }

  desktopNav.append(desktopList);
  inner.append(desktopNav);

  const actions = createElement('div', { className: 'header-actions' });
  const availability = createAvailability(contactData);
  if (availability) actions.append(availability);

  const cta = createElement('a', { className: 'button button-primary button-medium header-cta', attributes: { href: resolveRouteUrl('/contact/') } });
  cta.textContent = "Let's Talk";
  actions.append(cta);

  const menuToggle = createElement('button', { className: 'menu-toggle', attributes: { type: 'button', 'aria-expanded': 'false', 'aria-controls': 'mobile-menu', 'aria-label': 'Open navigation menu' } });
  const lines = createElement('span', { className: 'menu-toggle-lines', attributes: { 'aria-hidden': 'true' } });
  lines.append(createElement('span'), createElement('span'), createElement('span'));
  menuToggle.append(lines);
  actions.append(menuToggle);
  inner.append(actions);
  header.append(inner);

  const mobileMenu = createElement('aside', { className: 'mobile-menu', attributes: { id: 'mobile-menu', 'aria-label': 'Mobile navigation', 'aria-hidden': 'true' } });
  const mobileHeader = createElement('div', { className: 'mobile-menu-header' });
  mobileHeader.append(createLogo(siteData));
  const closeButton = createElement('button', { className: 'mobile-menu-close', attributes: { type: 'button', 'aria-label': 'Close navigation menu' } });
  closeButton.textContent = 'Close';
  mobileHeader.append(closeButton);
  mobileMenu.append(mobileHeader);

  const mobileNav = createElement('nav', { attributes: { 'aria-label': 'Mobile primary navigation' } });
  const mobileList = createElement('ul', { className: 'mobile-nav-list' });
  for (const item of [...(navigationData.main || [])].sort((a, b) => (a.order || 0) - (b.order || 0)).filter((item) => item.active !== false)) {
    const listItem = createElement('li');
    const link = createElement('a', { className: 'mobile-nav-link' + (isActiveUrl(item.url) ? ' is-active' : ''), attributes: { href: resolveRouteUrl(item.url) } });
    link.textContent = item.label;
    if (isActiveUrl(item.url)) link.setAttribute('aria-current', 'page');
    listItem.append(link);
    mobileList.append(listItem);
  }
  mobileNav.append(mobileList);
  mobileMenu.append(mobileNav);

  const mobileFooter = createElement('div', { className: 'mobile-menu-footer' });
  if (availability) mobileFooter.append(availability.cloneNode(true));
  const mobileCta = createElement('a', { className: 'button button-gradient', attributes: { href: resolveRouteUrl('/contact/') } });
  mobileCta.textContent = "Let's Talk";
  mobileFooter.append(mobileCta);
  mobileMenu.append(mobileFooter);

  document.body.prepend(header, mobileMenu);

  let previousFocus = null;
  const openMenu = () => {
    previousFocus = document.activeElement;
    mobileMenu.classList.add('is-open');
    mobileMenu.setAttribute('aria-hidden', 'false');
    menuToggle.setAttribute('aria-expanded', 'true');
    menuToggle.setAttribute('aria-label', 'Close navigation menu');
    document.body.classList.add('has-mobile-menu');
    closeButton.focus();
  };
  const closeMenu = () => {
    mobileMenu.classList.remove('is-open');
    mobileMenu.setAttribute('aria-hidden', 'true');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open navigation menu');
    document.body.classList.remove('has-mobile-menu');
    if (previousFocus) previousFocus.focus();
  };

  menuToggle.addEventListener('click', () => mobileMenu.classList.contains('is-open') ? closeMenu() : openMenu());
  closeButton.addEventListener('click', closeMenu);
  mobileMenu.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && mobileMenu.classList.contains('is-open')) closeMenu();
  });

  const desktopMedia = window.matchMedia('(min-width: 1101px)');
  desktopMedia.addEventListener('change', (event) => {
    if (event.matches && mobileMenu.classList.contains('is-open')) closeMenu();
  });

  const updateHeader = throttle(() => header.classList.toggle('is-scrolled', window.scrollY > 16), 100);
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });
}
