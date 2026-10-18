/** Marketing pages render without the private command shell. */
export const PUBLIC_PATHS = ['/', '/features', '/devices', '/about', '/contact'] as const;
export const isPublicPath = (p: string) => (PUBLIC_PATHS as readonly string[]).includes(p.replace(/\/$/, '') || '/');
export const SITE = 'https://os.3bi.io';
export const SUPPORT_EMAIL = 'support@3bi.io';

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
