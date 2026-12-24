import { loadMultipleJSON } from '../core/data-loader.js';
import { getLogoUrl } from '../core/config.js';
import { createElement, query } from '../core/dom.js';
import { resolveRouteUrl } from '../core/helpers.js';
import { createSocialLinks } from './social-links.js';

export async function initializeFooter(appContext) {
  if (query('.site-footer')) return;

  const data = await loadMultipleJSON(['navigation.json', 'profile.json', 'services.json', 'social-links.json', 'contact.json']);
  const siteData = appContext.data['site.json'];
  const navigation = data['navigation.json'];
  const profile = data['profile.json'];
  const services = data['services.json'];
  const social = data['social-links.json'];
  const contact = data['contact.json'];

  const footer = createElement('footer', { className: 'site-footer' });
  const grid = createElement('div', { className: 'footer-grid container' });

  const brand = createElement('div', { className: 'footer-brand' });
  const brandLink = createElement('a', { className: 'brand-link', attributes: { href: resolveRouteUrl('/') } });
  brandLink.append(
    createElement('img', { attributes: { src: getLogoUrl(siteData.logoPaths?.primary), alt: '' } }),
    createElement('span', { className: 'brand-text', text: siteData.brandName })
  );
  brand.append(brandLink);
  brand.append(createElement('p', { className: 'footer-tagline', text: siteData.tagline }));
  if (profile?.agencyDescription) brand.append(createElement('p', { text: profile.agencyDescription }));
  grid.append(brand);

  const quickLinks = createElement('nav', { className: 'footer-column', attributes: { 'aria-label': 'Footer quick links' } });
  quickLinks.append(createElement('h2', { className: 'footer-heading', text: 'Quick Links' }));
  const quickList = createElement('ul', { className: 'footer-list' });
  for (const item of [...(navigation?.main || [])].sort((a, b) => (a.order || 0) - (b.order || 0)).filter((item) => item.active !== false)) {
    const itemElement = createElement('li');
    const link = createElement('a', { attributes: { href: resolveRouteUrl(item.url) } });
    link.textContent = item.label;
    itemElement.append(link);
    quickList.append(itemElement);
  }
  quickLinks.append(quickList);
  grid.append(quickLinks);

  const serviceLinks = createElement('nav', { className: 'footer-column', attributes: { 'aria-label': 'Footer services' } });
  serviceLinks.append(createElement('h2', { className: 'footer-heading', text: 'Services' }));
  const serviceList = createElement('ul', { className: 'footer-list' });
  for (const service of (services?.services || []).filter((item) => item.active !== false).slice(0, 5)) {
    const item = createElement('li');
    const link = createElement('a', { attributes: { href: resolveRouteUrl('/services/') } });
    link.textContent = service.title;
    item.append(link);
    serviceList.append(item);
  }
  serviceLinks.append(serviceList);
  grid.append(serviceLinks);

  const contactColumn = createElement('div', { className: 'footer-column' });
  contactColumn.append(createElement('h2', { className: 'footer-heading', text: 'Contact' }));
  const contactList = createElement('ul', { className: 'footer-list footer-contact-list' });
  if (contact?.email) {
    const item = createElement('li');
    item.append(createElement('a', { attributes: { href: `mailto:${contact.email}` }, text: contact.email }));
    contactList.append(item);
  }
  if (contact?.phone) {
    const item = createElement('li');
    item.append(createElement('a', { attributes: { href: `tel:${String(contact.phone).replace(/[^\d+]/g, '')}` }, text: contact.phone }));
    contactList.append(item);
  }
  if (contact?.whatsapp?.number) {
    const item = createElement('li');
    const digits = String(contact.whatsapp.number).replace(/[^0-9]/g, '');
    item.append(createElement('a', { attributes: { href: `https://wa.me/${digits}`, target: '_blank', rel: 'noopener noreferrer' }, text: 'WhatsApp' }));
    contactList.append(item);
  }
  if (contact?.location) {
    contactList.append(createElement('li', { text: contact.location }));
  }
  contactColumn.append(contactList);

  const socialLinks = createSocialLinks(social?.links || [], 'footer');
  if (socialLinks) contactColumn.append(socialLinks);
  grid.append(contactColumn);

  const bottom = createElement('div', { className: 'footer-bottom container' });
  bottom.append(createElement('p', { text: `© ${new Date().getFullYear()} ${siteData.brandName}` }));
  footer.append(grid, bottom);
  document.body.append(footer);
}
