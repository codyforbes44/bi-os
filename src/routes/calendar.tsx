import { createFileRoute } from '@tanstack/react-router';
import { CalendarScreen } from '@/components/command/screens';
export const Route=createFileRoute('/calendar')({
 head:()=>({meta:[{title:'Calendar & Tasks · 3ʙɪ OS'},{name:'description',content:'See Google Calendar events, browse your agenda and manage tasks alongside your monthly calendar.'},{property:'og:title',content:'Calendar & Tasks · 3ʙɪ OS'},{property:'og:description',content:'See Google Calendar events, browse your agenda and manage tasks alongside your monthly calendar.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:CalendarScreen
});
