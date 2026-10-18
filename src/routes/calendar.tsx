import { createFileRoute } from '@tanstack/react-router';
import { CalendarScreen } from '@/components/command/screens';
export const Route=createFileRoute('/calendar')({
 head:()=>({meta:[{title:'Calendar & Tasks · 3ʙɪ OS'},{name:'description',content:'Calendar & Tasks in your private 3ʙɪ OS workspace.'},{property:'og:title',content:'Calendar & Tasks · 3ʙɪ OS'},{property:'og:description',content:'Calendar & Tasks in a connected personal workspace.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:CalendarScreen
});
