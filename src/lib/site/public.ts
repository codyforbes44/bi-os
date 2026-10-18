/** Marketing pages render without the private command shell. */
export const PUBLIC_PATHS = ['/', '/features', '/devices', '/about', '/contact'] as const;
export const isPublicPath = (p: string) => (PUBLIC_PATHS as readonly string[]).includes(p.replace(/\/$/, '') || '/');
export const SITE = 'https://os.3bi.io';
export const SUPPORT_EMAIL = 'support@3bi.io';
export const SYSTEM_EMAIL = 'x@3bi.io';
export const CONTACT = {
  phone: '580-238-4777', telephone: '+15802384777',
  tel: 'tel:+15802384777', sms: 'sms:+15802384777',
  location: 'Durant, OK', serviceArea: 'Bryan County & Texoma region',
} as const;
export const BOOKME_URL = 'https://bookme.bet';
export const PARENT = {
  name: 'Ʒʙɪ', alternateName: '3BI', description: 'Local AI resources for small businesses and everyday operators.', url: 'https://3bi.io', founded: '2026', founder: 'Cody Forbes', team: 'Based in Durant, OK',
  links: { business: 'https://3bi.io/business', contact: 'https://3bi.io/business#support', install: 'https://3bi.io/install', privacy: 'https://3bi.io/privacy', terms: 'https://3bi.io/terms', aup: 'https://3bi.io/acceptable-use' },
} as const;
export const orgJsonLd = () => JSON.stringify([
  { '@context': 'https://schema.org', '@type': 'Organization', '@id': PARENT.url + '#org', name: PARENT.name, alternateName: PARENT.alternateName, description: PARENT.description, url: PARENT.url, email: SUPPORT_EMAIL, telephone: CONTACT.telephone, address: { '@type': 'PostalAddress', addressLocality: 'Durant', addressRegion: 'OK', addressCountry: 'US' }, areaServed: ['Durant, OK', 'Bryan County', 'Texoma region'], contactPoint: { '@type': 'ContactPoint', contactType: 'customer support', telephone: CONTACT.telephone, email: SUPPORT_EMAIL, availableLanguage: 'English' }, foundingDate: PARENT.founded, founder: { '@type': 'Person', name: PARENT.founder } },
  { '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: '3ʙɪ OS', url: SITE, applicationCategory: 'BusinessApplication', operatingSystem: 'Web, webOS, Windows, Android', publisher: { '@id': PARENT.url + '#org' }, offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } },
]);

export function pageHead(path: string, title: string, description: string, image?: { url: string; alt: string }) {
  return {
    meta: [
      { title },
      { name: 'description', content: description },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:url', content: SITE + path },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' },
      ...(image ? [
        { property: 'og:image', content: image.url },
        { property: 'og:image:width', content: '1200' },
        { property: 'og:image:height', content: '630' },
        { property: 'og:image:alt', content: image.alt },
        { name: 'twitter:image', content: image.url },
      ] : []),
    ],
    links: [{ rel: 'canonical', href: SITE + path }],
  };
}
