import { createFileRoute } from '@tanstack/react-router';
import { DashboardScreen } from '@/components/command/os';
export const Route=createFileRoute('/dashboard')({
 head:()=>({meta:[{ property: 'og:image', content: 'https://os.3bi.io/og-dashboard.jpg' }, { name: 'twitter:image', content: 'https://os.3bi.io/og-dashboard.jpg' }, { property: 'og:image:width', content: '1200' }, { property: 'og:image:height', content: '630' }, { property: 'og:image:alt', content: 'Dashboard — 3BI OS workspace' }, {title:'Dashboard · 3ʙɪ OS'},{name:'description',content:'Weather, calendar, Gmail and Drive usage in one summary.'},{property:'og:title',content:'Dashboard · 3ʙɪ OS'},{property:'og:description',content:'Weather, calendar, Gmail and Drive usage in one summary.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:DashboardScreen
});
