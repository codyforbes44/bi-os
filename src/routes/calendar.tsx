import { createFileRoute } from '@tanstack/react-router';
import { CalendarScreen } from '@/components/command/screens';
export const Route=createFileRoute('/calendar')({
 head:()=>({meta:[{ property: 'og:image', content: 'https://os.3bi.io/og-calendar.jpg' }, { name: 'twitter:image', content: 'https://os.3bi.io/og-calendar.jpg' }, { property: 'og:image:width', content: '1200' }, { property: 'og:image:height', content: '630' }, { property: 'og:image:alt', content: 'Calendar & Tasks — 3BI OS workspace' }, {title:'Calendar & Tasks · 3ʙɪ OS'},{name:'description',content:'See Google Calendar events, browse your agenda and manage tasks alongside your monthly calendar.'},{property:'og:title',content:'Calendar & Tasks · 3ʙɪ OS'},{property:'og:description',content:'See Google Calendar events, browse your agenda and manage tasks alongside your monthly calendar.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:CalendarScreen
});
