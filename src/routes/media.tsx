import { createFileRoute } from '@tanstack/react-router';
import { MediaScreen } from '@/components/command/screens';
export const Route=createFileRoute('/media')({
 head:()=>({meta:[{title:'Media · Cody’s Command Center'},{name:'description',content:'Media in Cody Forbes’ personal command center.'},{property:'og:title',content:'Media · Cody’s Command Center'},{property:'og:description',content:'Media in a connected personal workspace.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:MediaScreen
});
