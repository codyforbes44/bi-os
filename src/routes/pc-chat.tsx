import { createFileRoute } from '@tanstack/react-router';
import { PcChatScreen } from '@/components/command/pc-chat';
export const Route=createFileRoute('/pc-chat')({
 head:()=>({meta:[{title:'PC Chat · Cody’s Command Center'},{name:'description',content:'Ask questions about your PC and get answers from its live readings, processes and hardware.'},{property:'og:title',content:'PC Chat · Cody’s Command Center'},{property:'og:description',content:'An AI assistant that answers questions about your PC from the companion’s live readings.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:PcChatScreen
});
