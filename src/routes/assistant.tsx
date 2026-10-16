import { createFileRoute } from '@tanstack/react-router';
import { AssistantScreen } from '@/components/command/screens';
export const Route=createFileRoute('/assistant')({
 head:()=>({meta:[{title:'AI Assistant · Cody’s Command Center'},{name:'description',content:'AI Assistant in Cody Forbes’ personal command center.'},{property:'og:title',content:'AI Assistant · Cody’s Command Center'},{property:'og:description',content:'AI Assistant in a connected personal workspace.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:AssistantScreen
});
