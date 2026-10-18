import { createFileRoute } from '@tanstack/react-router';
import { OSSettingsScreen } from '@/components/command/os';
export const Route=createFileRoute('/os/settings')({
 head:()=>({meta:[{ property: 'og:image', content: 'https://os.3bi.io/og-os-settings.jpg' }, { name: 'twitter:image', content: 'https://os.3bi.io/og-os-settings.jpg' }, { property: 'og:image:width', content: '1200' }, { property: 'og:image:height', content: '630' }, { property: 'og:image:alt', content: 'OS Settings — 3BI OS workspace' }, {title:'OS Settings · 3ʙɪ OS'},{name:'description',content:'Display, power, network, sound and update settings for the command OS.'},{property:'og:title',content:'OS Settings · 3ʙɪ OS'},{property:'og:description',content:'Display, power, network, sound and update settings for the command OS.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:OSSettingsScreen
});
