import { createFileRoute } from '@tanstack/react-router';
import { AssistantScreen } from '@/components/command/screens';
export const Route=createFileRoute('/assistant')({
 head:()=>({meta:[{title:'AI Assistant · 3ʙɪ OS'},{name:'description',content:'AI Assistant in your private 3ʙɪ OS workspace.'},{property:'og:title',content:'AI Assistant · 3ʙɪ OS'},{property:'og:description',content:'AI Assistant in a connected personal workspace.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:AssistantScreen
});
