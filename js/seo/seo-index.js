import { loadJSON } from '../core/data-loader.js';
import { applyPageSeo } from './meta-manager.js';
import { setStructuredData, removeStructuredData } from './structured-data.js';

export async function initializeSeo(pageKey) {
  const seo = await loadJSON('seo.json').catch(() => null);
  const site = await loadJSON('site.json').catch(() => null);
  if (!seo) return;

  applyPageSeo(seo, pageKey);

  const organization = site?.websiteUrl ? {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    name: site.brandName,
    url: site.websiteUrl,
    description: site.tagline
  } : null;

  if (organization) setStructuredData('organization', organization);
  else removeStructuredData('organization');
}
