import { createFileRoute } from '@tanstack/react-router';
import { Overview } from '@/components/command/overview';
export const Route=createFileRoute('/home')({
 head:()=>({meta:[{ property: 'og:image', content: 'https://os.3bi.io/og-home.jpg' }, { name: 'twitter:image', content: 'https://os.3bi.io/og-home.jpg' }, { property: 'og:image:width', content: '1200' }, { property: 'og:image:height', content: '630' }, { property: 'og:image:alt', content: 'Overview — 3BI OS workspace' }, {title:'Overview · 3ʙɪ OS'},{name:'description',content:'Start your day with your agenda, tasks, project requests, inbox, weather and focus timer.'},{property:'og:title',content:'Overview · 3ʙɪ OS'},{property:'og:description',content:'Start your day with your agenda, tasks, project requests, inbox, weather and focus timer.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:Overview
});
