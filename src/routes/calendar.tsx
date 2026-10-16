import { createFileRoute } from '@tanstack/react-router';
import { CalendarScreen } from '@/components/command/screens';
export const Route=createFileRoute('/calendar')({
 head:()=>({meta:[{title:'Calendar & Tasks · Cody’s Command Center'},{name:'description',content:'Calendar & Tasks in Cody Forbes’ personal command center.'},{property:'og:title',content:'Calendar & Tasks · Cody’s Command Center'},{property:'og:description',content:'Calendar & Tasks in a connected personal workspace.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:CalendarScreen
});
