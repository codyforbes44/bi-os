import { createFileRoute } from '@tanstack/react-router';
import { SettingsScreen } from '@/components/command/screens';
export const Route=createFileRoute('/settings')({
 head:()=>({meta:[{ property: 'og:image', content: 'https://os.3bi.io/og-settings.jpg' }, { name: 'twitter:image', content: 'https://os.3bi.io/og-settings.jpg' }, { property: 'og:image:width', content: '1200' }, { property: 'og:image:height', content: '630' }, { property: 'og:image:alt', content: 'Settings — 3BI OS workspace' }, {title:'Settings · 3ʙɪ OS'},{name:'description',content:'Choose weather, email, calendar and playlist sources; manage display preferences and your Windows companion.'},{property:'og:title',content:'Settings · 3ʙɪ OS'},{property:'og:description',content:'Choose weather, email, calendar and playlist sources; manage display preferences and your Windows companion.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:SettingsScreen
});
