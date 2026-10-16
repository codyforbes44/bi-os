import { createFileRoute } from '@tanstack/react-router';
import { SystemScreen } from '@/components/command/screens';
export const Route=createFileRoute('/system')({
 head:()=>({meta:[{title:'System Monitoring · Cody’s Command Center'},{name:'description',content:'System Monitoring in Cody Forbes’ personal command center.'},{property:'og:title',content:'System Monitoring · Cody’s Command Center'},{property:'og:description',content:'System Monitoring in a connected personal workspace.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:SystemScreen
});
