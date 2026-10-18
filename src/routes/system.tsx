import { createFileRoute } from '@tanstack/react-router';
import { SystemScreen } from '@/components/command/screens';
export const Route=createFileRoute('/system')({
 head:()=>({meta:[{title:'System Monitoring · 3ʙɪ OS'},{name:'description',content:'Check your Windows companion connection, reported PC hardware and available live sensor readings.'},{property:'og:title',content:'System Monitoring · 3ʙɪ OS'},{property:'og:description',content:'Check your Windows companion connection, reported PC hardware and available live sensor readings.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:SystemScreen
});
