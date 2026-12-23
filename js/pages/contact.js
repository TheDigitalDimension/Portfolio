import { loadMultipleJSON } from '../core/data-loader.js';
import { createElement, query } from '../core/dom.js';
import { resolveRouteUrl } from '../core/helpers.js';

function createHeader(eyebrow, heading, description = '', centered = false, level = 2) {
  const header = createElement('header', { className: `section-header ${centered ? 'section-header-center' : ''}` });
  if (eyebrow) header.append(createElement('span', { className: 'eyebrow', text: eyebrow }));
  const isHeroHeading = level === 1;
  header.append(createElement(isHeroHeading ? 'h1' : 'h2', { className: isHeroHeading ? 'hero-heading' : 'section-title', text: heading }));
  if (description) header.append(createElement('p', { className: 'lead', text: description }));
  return header;
}

function createContactHeroVisual() {
  const visual = createElement('div', { className: 'contact-hero-visual', attributes: { 'aria-hidden': 'true' } });
  const frame = createElement('div', { className: 'contact-visual-frame' });
  const toolbar = createElement('div', { className: 'contact-visual-toolbar' });
  const dots = createElement('span', { className: 'contact-visual-dots' });
  for (let index = 0; index < 3; index += 1) dots.append(createElement('span'));
  toolbar.append(dots, createElement('span', { className: 'contact-visual-label', text: 'PROJECT JOURNEY' }));

  const message = createElement('div', { className: 'contact-visual-message' });
  const messageMark = createElement('span', { className: 'contact-visual-message-mark', text: '@' });
  const messageCopy = createElement('div', { className: 'contact-visual-message-copy' });
  messageCopy.append(createElement('span', { className: 'contact-visual-kicker', text: 'A conversation starts here' }));
  messageCopy.append(createElement('strong', { text: 'Tell us about your idea' }));
  messageCopy.append(createElement('p', { text: 'A few details can turn a big idea into a clear next step.' }));
  message.append(messageMark, messageCopy);

  const steps = createElement('div', { className: 'contact-visual-steps' });
  [
    ['01', 'Share your brief'],
    ['02', 'Explore the scope'],
    ['03', 'Plan what is next']
  ].forEach(([number, label]) => {
    const step = createElement('div', { className: 'contact-visual-step' });
    step.append(createElement('span', { text: number }));
    step.append(createElement('strong', { text: label }));
    steps.append(step);
  });

  const footer = createElement('div', { className: 'contact-visual-footer' });
  footer.append(createElement('span', { className: 'contact-visual-status-mark' }));
  footer.append(createElement('span', { text: 'Business & creative projects' }));
  frame.append(toolbar, message, steps, footer);

  const note = createElement('div', { className: 'contact-visual-note contact-visual-note-top' });
  note.append(createElement('span', { className: 'contact-visual-note-mark', text: '01' }));
  note.append(createElement('span', { text: 'Your idea, in focus' }));
  const quote = createElement('div', { className: 'contact-visual-note contact-visual-note-bottom' });
  quote.append(createElement('span', { className: 'contact-visual-quote-mark', text: '“' }));
  quote.append(createElement('span', { text: 'Thoughtful from day one' }));

  visual.append(frame, note, quote);
  return visual;
}

function appendMethodIcon(card, label, variant) {
  card.append(createElement('span', {
    className: `contact-method-icon contact-method-icon-${variant}`,
    attributes: { 'aria-hidden': 'true' },
    text: label
  }));
}

function setFieldError(field, message) {
  field.setAttribute('aria-invalid', message ? 'true' : 'false');
  const id = field.getAttribute('id');
  const error = id ? document.querySelector(`[data-error-for="${id}"]`) : null;
  if (error) {
    error.textContent = message || '';
    error.hidden = !message;
  }
  field.closest('.form-field')?.classList.toggle('has-error', Boolean(message));
}

function validateName(value) {
  return value.trim().length >= 2;
}

function validateEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function validatePhone(value) {
  const digits = value.replace(/[^0-9]/g, '');
  return digits.length >= 7 && digits.length <= 15;
}

function validateUrl(value) {
  if (!value.trim()) return true;
  try {
    const url = new URL(value.trim());
    return ['http:', 'https:'].includes(url.protocol);
  } catch {
    return false;
  }
}

function createField({ name, label, type = 'text', required = false, options = [], placeholder = '', autocomplete = '' }) {
  const wrapper = createElement('div', { className: 'form-field' });
  const id = `${name}-${type}`;
  const labelElement = createElement('label', { attributes: { for: id }, text: `${label}${required ? ' *' : ''}` });
  wrapper.append(labelElement);

  let control;
  if (type === 'textarea') {
    control = createElement('textarea', { attributes: { id, name, required: required ? 'required' : null, placeholder, rows: '5' } });
  } else if (type === 'select') {
    control = createElement('select', { attributes: { id, name, required: required ? 'required' : null } });
    control.append(createElement('option', { attributes: { value: '' }, text: 'Select an option' }));
    options.forEach((option) => control.append(createElement('option', { attributes: { value: String(option) }, text: String(option) })));
  } else {
    const attributes = { id, name, type, required: required ? 'required' : null, placeholder };
    if (autocomplete) attributes.autocomplete = autocomplete;
    control = createElement('input', { attributes });
  }

  wrapper.append(control);
  const error = createElement('p', { className: 'form-error', attributes: { 'data-error-for': id, 'aria-live': 'polite' } });
  error.hidden = true;
  wrapper.append(error);
  return { wrapper, control };
}

function getFormValues(form) {
  return Object.fromEntries(new FormData(form).entries());
}

function validateForm(form) {
  let firstInvalid = null;
  form.querySelectorAll('[aria-invalid]').forEach((field) => setFieldError(field, ''));

  form.querySelectorAll('[required], input[type="email"], input[type="url"], input[name="phone"], input[name="referenceUrl"], input[name="whatsapp"], textarea[name="description"], input[name="occasionDate"]').forEach((field) => {
    let message = '';
    const value = field.value || '';

    if (field.required && !value.trim()) {
      message = 'This field is required.';
    } else if (field.type === 'email' && value && !validateEmail(value)) {
      message = 'Enter a valid email address.';
    } else if ((field.name === 'phone' || field.name === 'whatsapp') && value && !validatePhone(value)) {
      message = 'Enter a valid international phone number.';
    } else if ((field.name === 'referenceUrl' || field.type === 'url') && value && !validateUrl(value)) {
      message = 'Enter a valid URL beginning with http:// or https://.';
    } else if (field.name === 'name' && value && !validateName(value)) {
      message = 'Enter a valid full name.';
    } else if (field.name === 'description' && value.trim().length < 15) {
      message = 'Please provide at least 15 characters of project information.';
    }

    if (field.name === 'occasionDate' && value) {
      const selected = new Date(`${value}T00:00:00`);
      if (Number.isNaN(selected.getTime()) || selected < new Date(new Date().setHours(0, 0, 0, 0))) {
        message = 'Choose a current or future occasion date.';
      }
    }

    setFieldError(field, message);
    if (message && !firstInvalid) firstInvalid = field;
  });

  if (firstInvalid) {
    firstInvalid.focus();
    return false;
  }
  return true;
}

function buildBusinessMessage(values) {
  return `Hello The Digital Dimension,

I would like to discuss a business website project.

Customer Details:
- Name: ${values.name || 'Not provided'}
- Email: ${values.email || 'Not provided'}
- WhatsApp: ${values.whatsapp || 'Not provided'}
- Business Name: ${values.businessName || 'Not provided'}

Project Details:
- Service: ${values.service || 'Not selected'}
- Website Type: ${values.websiteType || 'Not selected'}
- Number of Pages: ${values.pages || 'Not selected'}
- Budget: ${values.budget || 'Not selected'}
- Preferred Timeline: ${values.timeline || 'Not selected'}

Project Description:
${values.description || 'Not provided'}

Reference Website:
${values.referenceUrl || 'Not provided'}

Please review my requirements and share a suitable quotation.

Thank you.`;
}

function buildCreativeMessage(values) {
  return `Hello The Digital Dimension,

I am interested in creating a personalized creative website.

Customer Details:
- Name: ${values.name || 'Not provided'}
- Email: ${values.email || 'Not provided'}
- WhatsApp: ${values.whatsapp || 'Not provided'}

Creative Project:
- Website Type: ${values.websiteType || 'Not selected'}
- Package: ${values.package || 'Not selected'}
- Theme: ${values.theme || 'Not selected'}
- Occasion Date: ${values.occasionDate || 'Not provided'}
- Budget: ${values.budget || 'Not selected'}
- Preferred Timeline: ${values.timeline || 'Not selected'}

Project Description:
${values.description || 'Not provided'}

Reference or Inspiration:
${values.referenceUrl || 'Not provided'}

Please review my requirements and share the next steps.

Thank you.`;
}

function createSubmitStatus(form) {
  let status = form.querySelector('.form-status');
  if (!status) {
    status = createElement('p', { className: 'form-status', attributes: { role: 'status', 'aria-live': 'polite' } });
    form.append(status);
  }
  return status;
}

export async function initializeContact(appContext) {
  const main = query('#main-content[data-page="contact"]');
  if (!main) return;

  const data = await loadMultipleJSON(['contact.json', 'social-links.json', 'pricing.json', 'creative-themes.json', 'creative-websites.json']);
  const contact = data['contact.json'] || {};
  const social = data['social-links.json'] || {};
  const pricing = data['pricing.json'] || {};
  const themes = data['creative-themes.json'] || {};

  main.className = 'contact-page';
  main.replaceChildren();

  const hero = createElement('section', { className: 'contact-hero section bg-cinematic', attributes: { 'aria-labelledby': 'contact-hero-title' } });
  const heroInner = createElement('div', { className: 'contact-hero-inner container' });
  const heroCopy = createElement('div', { className: 'contact-hero-copy' });
  const heroHeader = createHeader('Contact The Digital Dimension', "Let's Build Something Great Together.", 'Discuss a business website, creative website or custom digital project. Share your idea and receive guidance toward a suitable quotation.', false, 1);
  heroHeader.querySelector('h1').id = 'contact-hero-title';
  heroCopy.append(heroHeader);

  const heroActions = createElement('div', { className: 'contact-hero-actions' });
  const formLink = createElement('a', { className: 'button button-gradient', attributes: { href: '#inquiry-form' }, text: 'Start Your Project' });
  heroActions.append(formLink);

  const whatsapp = contact.whatsapp;
  if (whatsapp?.visible && whatsapp?.number) {
    const digits = String(whatsapp.number).replace(/[^0-9]/g, '');
    if (digits) heroActions.append(createElement('a', { className: 'button button-outline', attributes: { href: `https://wa.me/${digits}`, target: '_blank', rel: 'noopener noreferrer' }, text: 'Chat on WhatsApp' }));
  }
  heroCopy.append(heroActions);
  heroInner.append(heroCopy, createContactHeroVisual());
  hero.append(heroInner);
  main.append(hero);

  const methods = createElement('section', { className: 'contact-section section' });
  const methodsInner = createElement('div', { className: 'container' });
  methodsInner.append(createHeader('Contact Information', 'Choose the most convenient way to reach us.', '', true));
  const cards = createElement('div', { className: 'contact-method-grid' });

  if (contact.email) {
    const card = createElement('article', { className: 'contact-method-card glass-surface' });
    appendMethodIcon(card, '@', 'email');
    card.append(createElement('h2', { text: 'Email' }));
    card.append(createElement('p', { text: contact.email }));
    card.append(createElement('a', { className: 'button button-text', attributes: { href: `mailto:${contact.email}` }, text: 'Send Email' }));
    cards.append(card);
  }
  if (whatsapp?.visible && whatsapp?.number) {
    const digits = String(whatsapp.number).replace(/[^0-9]/g, '');
    if (digits) {
      const card = createElement('article', { className: 'contact-method-card glass-surface' });
      appendMethodIcon(card, 'WA', 'whatsapp');
      card.append(createElement('h2', { text: 'WhatsApp' }));
      card.append(createElement('p', { text: 'Start a direct project conversation.' }));
      card.append(createElement('a', { className: 'button button-text', attributes: { href: `https://wa.me/${digits}`, target: '_blank', rel: 'noopener noreferrer' }, text: 'Open WhatsApp' }));
      cards.append(card);
    }
  }
  if (contact.phone) {
    const card = createElement('article', { className: 'contact-method-card glass-surface' });
    appendMethodIcon(card, 'TEL', 'phone');
    card.append(createElement('h2', { text: 'Phone' }));
    card.append(createElement('p', { text: contact.phone }));
    card.append(createElement('a', { className: 'button button-text', attributes: { href: `tel:${String(contact.phone).replace(/[^+0-9]/g, '')}` }, text: 'Call' }));
    cards.append(card);
  }
  if (contact.location) {
    const card = createElement('article', { className: 'contact-method-card glass-surface' });
    appendMethodIcon(card, 'PIN', 'location');
    card.append(createElement('h2', { text: 'Location' }));
    card.append(createElement('p', { text: contact.location }));
    cards.append(card);
  }
  if (contact.businessAvailability?.visible) {
    const card = createElement('article', { className: 'contact-method-card glass-surface' });
    appendMethodIcon(card, '24/7', 'availability');
    card.append(createElement('h2', { text: 'Availability' }));
    card.append(createElement('p', { text: contact.businessAvailability.text || 'Availability information' }));
    cards.append(card);
  }

  if (cards.childElementCount) {
    methodsInner.append(cards);
    methods.append(methodsInner);
    main.append(methods);
  }

  const inquiry = createElement('section', { className: 'contact-section section section-alternate', attributes: { id: 'inquiry-form' } });
  const inquiryInner = createElement('div', { className: 'contact-inquiry-layout container' });
  const formSide = createElement('div', { className: 'contact-form-side' });
  formSide.append(createHeader('Project Inquiry', 'Tell us what you want to create.', 'Complete the form that best fits your idea and share the details that will help us understand your project.', true));

  const tabs = createElement('div', { className: 'contact-inquiry-tabs', attributes: { role: 'tablist', 'aria-label': 'Inquiry type' } });
  const businessTab = createElement('button', { className: 'contact-inquiry-tab is-active', attributes: { type: 'button', role: 'tab', 'aria-selected': 'true', 'aria-controls': 'business-inquiry-panel', id: 'business-inquiry-tab' } });
  businessTab.append(createElement('span', { className: 'contact-tab-index', text: '01' }));
  const businessTabCopy = createElement('span', { className: 'contact-tab-copy' });
  businessTabCopy.append(createElement('strong', { text: 'Business Website' }));
  businessTabCopy.append(createElement('small', { text: 'For brands and teams' }));
  businessTab.append(businessTabCopy);
  const creativeTab = createElement('button', { className: 'contact-inquiry-tab', attributes: { type: 'button', role: 'tab', 'aria-selected': 'false', 'aria-controls': 'creative-inquiry-panel', id: 'creative-inquiry-tab' } });
  creativeTab.append(createElement('span', { className: 'contact-tab-index', text: '02' }));
  const creativeTabCopy = createElement('span', { className: 'contact-tab-copy' });
  creativeTabCopy.append(createElement('strong', { text: 'Creative Website' }));
  creativeTabCopy.append(createElement('small', { text: 'For moments and celebrations' }));
  creativeTab.append(creativeTabCopy);
  tabs.append(businessTab, creativeTab);
  formSide.append(tabs);

  const businessPanel = createElement('div', { className: 'contact-inquiry-panel', attributes: { role: 'tabpanel', id: 'business-inquiry-panel', 'aria-labelledby': 'business-inquiry-tab' } });
  const businessForm = createElement('form', { className: 'contact-form', attributes: { novalidate: '' } });
  const businessGrid = createElement('div', { className: 'contact-form-grid' });
  const businessConfig = contact.businessInquiry || {};
  const businessFields = [
    createField({ name: 'name', label: 'Full Name', required: true, placeholder: 'Your full name', autocomplete: 'name' }),
    createField({ name: 'email', label: 'Email Address', type: 'email', required: true, placeholder: 'you@example.com', autocomplete: 'email' }),
    createField({ name: 'whatsapp', label: 'WhatsApp Number', type: 'tel', required: true, placeholder: '+92 300 0000000', autocomplete: 'tel' }),
    createField({ name: 'businessName', label: 'Business or Company Name', placeholder: 'Optional business name', autocomplete: 'organization' }),
    createField({ name: 'service', label: 'Service Selection', type: 'select', required: true, options: businessConfig.services || [] }),
    createField({ name: 'websiteType', label: 'Website Type', type: 'select', required: true, options: businessConfig.websiteTypes || [] }),
    createField({ name: 'pages', label: 'Number of Pages', type: 'select', options: businessConfig.pageRanges || [] }),
    createField({ name: 'budget', label: 'Budget Range', type: 'select', options: businessConfig.budgetRanges || [] }),
    createField({ name: 'timeline', label: 'Preferred Delivery Timeline', type: 'select', options: businessConfig.deliveryTimelines || [] }),
    createField({ name: 'referenceUrl', label: 'Reference Website', type: 'url', placeholder: 'https://example.com' }),
    createField({ name: 'description', label: 'Project Description', type: 'textarea', required: true, placeholder: 'Describe your business, required pages and desired functionality.' })
  ];
  businessFields.forEach((field) => businessGrid.append(field.wrapper));
  businessForm.append(businessGrid);
  const businessStatus = createSubmitStatus(businessForm);
  const businessSubmit = createElement('button', { className: 'button button-gradient contact-submit', attributes: { type: 'submit' }, text: 'Send Business Inquiry' });
  businessForm.append(businessSubmit);

  businessForm.addEventListener('submit', (event) => {
    event.preventEventDefault?.();
    event.preventDefault();
    if (!validateForm(businessForm)) return;

    const values = getFormValues(businessForm);
    if (!whatsapp?.visible || !whatsapp?.number) {
      businessStatus.textContent = 'Direct WhatsApp inquiry is unavailable because the WhatsApp number has not been configured.';
      return;
    }
    const digits = String(whatsapp.number).replace(/[^0-9]/g, '');
    if (!digits) {
      businessStatus.textContent = 'Direct WhatsApp inquiry is unavailable because the WhatsApp number is invalid.';
      return;
    }

    const url = `https://wa.me/${digits}?text=${encodeURIComponent(buildBusinessMessage(values))}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    businessStatus.textContent = 'WhatsApp has been opened with your inquiry details. Review the message and press Send inside WhatsApp to complete your inquiry.';
  });
  businessPanel.append(businessForm);

  const creativePanel = createElement('div', { className: 'contact-inquiry-panel', attributes: { role: 'tabpanel', id: 'creative-inquiry-panel', 'aria-labelledby': 'creative-inquiry-tab', hidden: '' } });
  const creativeForm = createElement('form', { className: 'contact-form', attributes: { novalidate: '' } });
  const creativeGrid = createElement('div', { className: 'contact-form-grid' });
  const creativeConfig = contact.creativeInquiry || {};
  const creativePackages = [...(pricing.creativeWebsites?.packages || [])].filter((item) => item.active !== false).map((item) => item.name);
  const themeOptions = [...(themes.themes || [])].filter((item) => item.available !== false).map((item) => item.name);
  const creativeFields = [
    createField({ name: 'name', label: 'Full Name', required: true, placeholder: 'Your full name', autocomplete: 'name' }),
    createField({ name: 'email', label: 'Email Address', type: 'email', required: true, placeholder: 'you@example.com', autocomplete: 'email' }),
    createField({ name: 'whatsapp', label: 'WhatsApp Number', type: 'tel', required: true, placeholder: '+92 300 0000000', autocomplete: 'tel' }),
    createField({ name: 'websiteType', label: 'Creative Website Type', type: 'select', required: true, options: creativeConfig.websiteTypes || [] }),
    createField({ name: 'package', label: 'Package Selection', type: 'select', options: [...creativePackages, 'Custom Package', 'Not sure yet'] }),
    createField({ name: 'theme', label: 'Theme Preference', type: 'select', options: [...themeOptions, 'Custom Theme', 'Not sure yet'] }),
    createField({ name: 'occasionDate', label: 'Occasion Date', type: 'date' }),
    createField({ name: 'budget', label: 'Budget Range', type: 'select', options: creativeConfig.budgetRanges || [] }),
    createField({ name: 'timeline', label: 'Preferred Delivery Timeline', type: 'select', options: creativeConfig.deliveryTimelines || [] }),
    createField({ name: 'referenceUrl', label: 'Reference or Inspiration URL', type: 'url', placeholder: 'https://example.com' }),
    createField({ name: 'description', label: 'Project Description', type: 'textarea', required: true, placeholder: 'Explain the occasion, personalization requirements and ideas.' })
  ];
  creativeFields.forEach((field) => creativeGrid.append(field.wrapper));
  creativeForm.append(creativeGrid);
  const creativeStatus = createSubmitStatus(creativeForm);
  const creativeSubmit = createElement('button', { className: 'button button-gradient contact-submit', attributes: { type: 'submit' }, text: 'Send Creative Website Inquiry' });
  creativeForm.append(creativeSubmit);

  creativeForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!validateForm(creativeForm)) return;
    const values = getFormValues(creativeForm);
    if (!whatsapp?.visible || !whatsapp?.number) {
      creativeStatus.textContent = 'Direct WhatsApp inquiry is unavailable because the WhatsApp number has not been configured.';
      return;
    }
    const digits = String(whatsapp.number).replace(/[^0-9]/g, '');
    if (!digits) {
      creativeStatus.textContent = 'Direct WhatsApp inquiry is unavailable because the WhatsApp number is invalid.';
      return;
    }
    const url = `https://wa.me/${digits}?text=${encodeURIComponent(buildCreativeMessage(values))}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    creativeStatus.textContent = 'WhatsApp has been opened with your inquiry details. Review the message and press Send inside WhatsApp to complete your inquiry.';
  });
  creativePanel.append(creativeForm);

  const switchTab = (activeTab, inactiveTab, activePanel, inactivePanel) => {
    activeTab.classList.add('is-active');
    activeTab.setAttribute('aria-selected', 'true');
    activeTab.setAttribute('tabindex', '0');
    inactiveTab.classList.remove('is-active');
    inactiveTab.setAttribute('aria-selected', 'false');
    inactiveTab.setAttribute('tabindex', '-1');
    activePanel.hidden = false;
    inactivePanel.hidden = true;
  };
  businessTab.addEventListener('click', () => switchTab(businessTab, creativeTab, businessPanel, creativePanel));
  creativeTab.addEventListener('click', () => switchTab(creativeTab, businessTab, creativePanel, businessPanel));
  creativeTab.setAttribute('tabindex', '-1');

  formSide.append(businessPanel, creativePanel);
  const privacy = createElement('p', { className: 'contact-privacy', text: 'Your information will be used to respond to your project inquiry. When you choose WhatsApp, your details will be included in a message that you can review before sending.' });
  formSide.append(privacy);
  inquiryInner.append(formSide);

  const aside = createElement('aside', { className: 'contact-aside' });
  const processCard = createElement('div', { className: 'contact-process-card glass-highlight' });
  processCard.append(createElement('span', { className: 'eyebrow', text: 'A clear next step' }));
  processCard.append(createElement('h2', { text: 'From idea to a plan.' }));
  processCard.append(createElement('p', { text: 'Start with the essentials. We can shape the details together.' }));
  const processList = createElement('ol', { className: 'contact-process-list' });
  [
    ['Share your brief', 'Tell us what you have in mind.'],
    ['Explore the scope', 'Outline the features and priorities.'],
    ['Plan what is next', 'Review the direction and quotation.']
  ].forEach(([title, description], index) => {
    const item = createElement('li');
    item.append(createElement('span', { className: 'contact-process-number', text: String(index + 1).padStart(2, '0') }));
    const copy = createElement('div');
    copy.append(createElement('strong', { text: title }));
    copy.append(createElement('span', { text: description }));
    item.append(copy);
    processList.append(item);
  });
  processCard.append(processList);
  if (contact.email) {
    processCard.append(createElement('a', { className: 'button button-outline', attributes: { href: `mailto:${contact.email}` }, text: 'Email your project brief' }));
  }
  aside.append(processCard);

  if (whatsapp?.visible && whatsapp?.number) {
    const digits = String(whatsapp.number).replace(/[^0-9]/g, '');
    if (digits) {
      const card = createElement('div', { className: 'contact-whatsapp-card glass-highlight' });
      card.append(createElement('span', { className: 'eyebrow', text: 'Direct Contact' }));
      card.append(createElement('h2', { text: 'Have an Idea? Let\'s Discuss It.' }));
      card.append(createElement('p', { text: 'Contact the agency directly on WhatsApp for project discussions or custom quotations.' }));
      card.append(createElement('a', { className: 'button button-gradient', attributes: { href: `https://wa.me/${digits}?text=${encodeURIComponent(whatsapp.defaultMessage || 'Hello, I would like to discuss a project.')}`, target: '_blank', rel: 'noopener noreferrer' }, text: 'Chat on WhatsApp' }));
      aside.append(card);
    }
  }

  const activeLinks = (social.links || []).filter((item) => item.active !== false && item.url);
  if (activeLinks.length) {
    const socialCard = createElement('div', { className: 'contact-social-card glass-surface' });
    socialCard.append(createElement('h2', { text: "Let's Connect Beyond the Website." }));
    const socialList = createElement('div', { className: 'social-links social-links-contact' });
    activeLinks.forEach((item) => {
      socialList.append(createElement('a', { className: 'social-link', attributes: { href: item.url, target: '_blank', rel: 'noopener noreferrer', 'aria-label': item.displayName || item.platform }, text: item.displayName || item.platform }));
    });
    socialCard.append(socialList);
    aside.append(socialCard);
  }
  if (aside.childElementCount) inquiryInner.append(aside);

  inquiry.append(inquiryInner);
  main.append(inquiry);

  const params = new URLSearchParams(location.search);
  const service = params.get('service');
  const packageName = params.get('package');
  const themeName = params.get('theme');
  const projectName = params.get('project');
  const quote = params.get('quote');

  const creativeServices = ['wedding', 'birthday', 'anniversary', 'personalized', 'creative', 'creative-website'];
  if (service && (creativeServices.some((item) => service.toLowerCase().includes(item)) || packageName?.includes('wedding') || packageName?.includes('birthday'))) {
    switchTab(creativeTab, businessTab, creativePanel, businessPanel);
  }

  if (packageName) {
    const packageField = creativePanel.querySelector('[name="package"]');
    const packageMatch = [...(pricing.creativeWebsites?.packages || []), ...(pricing.businessWebsites?.packages || [])].find((item) => item.slug === packageName);
    if (packageField && packageMatch) {
      const option = Array.from(packageField.options).find((item) => item.value === packageMatch.name);
      if (option) packageField.value = packageMatch.name;
    }
  }

  if (themeName) {
    const themeField = creativePanel.querySelector('[name="theme"]');
    const themeMatch = (themes.themes || []).find((item) => item.slug === themeName);
    if (themeField && themeMatch) themeField.value = themeMatch.name;
  }

  if (projectName) {
    const description = businessPanel.querySelector('[name="description"]');
    if (description) description.value = `Project reference: ${projectName}\n\n`;
  }
  if (quote) {
    const status = createSubmitStatus(businessPanel.querySelector('form'));
    status.textContent = 'Custom quotation requested. Complete the form and open WhatsApp to share your requirements.';
  }

  const seo = appContext.data['seo.json'];
  if (seo?.pages?.contact) {
    document.title = seo.pages.contact.title;
    const description = query('meta[name="description"]');
    if (description) description.setAttribute('content', seo.pages.contact.description);
  }
}
