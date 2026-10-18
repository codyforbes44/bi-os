import { createFileRoute } from '@tanstack/react-router';
import { SystemScreen } from '@/components/command/screens';
export const Route=createFileRoute('/system')({
 head:()=>({meta:[{title:'System Monitoring · 3ʙɪ OS'},{name:'description',content:'System Monitoring in your private 3ʙɪ OS workspace.'},{property:'og:title',content:'System Monitoring · 3ʙɪ OS'},{property:'og:description',content:'System Monitoring in a connected personal workspace.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:SystemScreen
});
