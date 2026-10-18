import { createFileRoute } from '@tanstack/react-router';
import { AssistantScreen } from '@/components/command/screens';
export const Route=createFileRoute('/assistant')({
 head:()=>({meta:[{title:'AI Assistant · 3ʙɪ OS'},{name:'description',content:'Ask the AI assistant about your saved workspace information and review recent conversations.'},{property:'og:title',content:'AI Assistant · 3ʙɪ OS'},{property:'og:description',content:'Ask the AI assistant about your saved workspace information and review recent conversations.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:AssistantScreen
});
