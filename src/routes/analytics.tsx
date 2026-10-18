import { createFileRoute } from '@tanstack/react-router';
import { AnalyticsScreen } from '@/components/command/screens';
export const Route=createFileRoute('/analytics')({
 head:()=>({meta:[{ property: 'og:image', content: 'https://os.3bi.io/og-analytics.jpg' }, { name: 'twitter:image', content: 'https://os.3bi.io/og-analytics.jpg' }, { property: 'og:image:width', content: '1200' }, { property: 'og:image:height', content: '630' }, { property: 'og:image:alt', content: 'Analytics & Insights — 3BI OS workspace' }, {title:'Analytics & Insights · 3ʙɪ OS'},{name:'description',content:'Review focus minutes, completed tasks, completion rates and saved focus-session history.'},{property:'og:title',content:'Analytics & Insights · 3ʙɪ OS'},{property:'og:description',content:'Review focus minutes, completed tasks, completion rates and saved focus-session history.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:AnalyticsScreen
});
