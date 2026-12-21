import { loadJSON } from '../core/data-loader.js';
import { createElement, query } from '../core/dom.js';

export async function initializeWhatsAppButton() {
  if (query('.whatsapp-button')) return;
  const contact = await loadJSON('contact.json');
  const whatsapp = contact?.whatsapp;
  if (!whatsapp?.visible || !whatsapp?.number) return;

  const digits = String(whatsapp.number).replace(/[^0-9]/g, '');
  if (!digits) return;

  const message = encodeURIComponent(whatsapp.defaultMessage || 'Hello, I would like to discuss a project.');
  const button = createElement('a', {
    className: 'whatsapp-button floating-control',
    attributes: {
      href: `https://wa.me/${digits}?text=${message}`,
      target: '_blank',
      rel: 'noopener noreferrer',
      'aria-label': whatsapp.tooltipText || 'Chat on WhatsApp'
    }
  });
  button.textContent = 'WA';

  if (whatsapp.tooltipText) {
    const tooltip = createElement('span', { className: 'floating-tooltip', text: whatsapp.tooltipText });
    button.append(tooltip);
  }
  document.body.append(button);
}
