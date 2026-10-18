import { createFileRoute } from '@tanstack/react-router';
import { SystemScreen } from '@/components/command/screens';
export const Route=createFileRoute('/system')({
 head:()=>({meta:[{ property: 'og:image', content: 'https://os.3bi.io/og-system.jpg' }, { name: 'twitter:image', content: 'https://os.3bi.io/og-system.jpg' }, { property: 'og:image:width', content: '1200' }, { property: 'og:image:height', content: '630' }, { property: 'og:image:alt', content: 'System Monitoring — 3BI OS workspace' }, {title:'System Monitoring · 3ʙɪ OS'},{name:'description',content:'Check your Windows companion connection, reported PC hardware and available live sensor readings.'},{property:'og:title',content:'System Monitoring · 3ʙɪ OS'},{property:'og:description',content:'Check your Windows companion connection, reported PC hardware and available live sensor readings.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:SystemScreen
});
