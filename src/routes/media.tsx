import { createFileRoute } from '@tanstack/react-router';
import { MediaScreen } from '@/components/command/screens';
export const Route=createFileRoute('/media')({
 head:()=>({meta:[{ property: 'og:image', content: 'https://os.3bi.io/og-media.jpg' }, { name: 'twitter:image', content: 'https://os.3bi.io/og-media.jpg' }, { property: 'og:image:width', content: '1200' }, { property: 'og:image:height', content: '630' }, { property: 'og:image:alt', content: 'Media — 3BI OS workspace' }, {title:'Media · 3ʙɪ OS'},{name:'description',content:'Manage your YouTube listening queue and playlist sources with playback that stays with you across pages.'},{property:'og:title',content:'Media · 3ʙɪ OS'},{property:'og:description',content:'Manage your YouTube listening queue and playlist sources with playback that stays with you across pages.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:MediaScreen
});
