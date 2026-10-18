/** Marketing pages render without the private command shell. */
export const PUBLIC_PATHS = ['/', '/features', '/devices', '/about', '/contact'] as const;
export const isPublicPath = (p: string) => (PUBLIC_PATHS as readonly string[]).includes(p.replace(/\/$/, '') || '/');
export const SITE = 'https://os.3bi.io';
export const SUPPORT_EMAIL = 'support@3bi.io';
export const PARENT = {
  name: '3ʙɪ', url: 'https://3bi.io', founded: '2026', founder: 'Cody Forbes', team: 'Remote',
  links: { business: 'https://3bi.io/business', contact: 'https://3bi.io/business#support', install: 'https://3bi.io/install', privacy: 'https://3bi.io/privacy', terms: 'https://3bi.io/terms', aup: 'https://3bi.io/acceptable-use' },
} as const;
export const orgJsonLd = () => JSON.stringify([
  { '@context': 'https://schema.org', '@type': 'Organization', '@id': PARENT.url + '#org', name: PARENT.name, url: PARENT.url, foundingDate: PARENT.founded, founder: { '@type': 'Person', name: PARENT.founder } },
  { '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: '3ʙɪ OS', url: SITE, applicationCategory: 'BusinessApplication', operatingSystem: 'Web, webOS, Windows, Android', publisher: { '@id': PARENT.url + '#org' }, offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } },
]);

export function pageHead(path: string, title: string, description: string) {
  return {
    meta: [
      { title },
      { name: 'description', content: description },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:url', content: SITE + path },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
    links: [{ rel: 'canonical', href: SITE + path }],
  };
}
