import { createFileRoute } from '@tanstack/react-router';
import { PcChatScreen } from '@/components/command/pc-chat';
export const Route=createFileRoute('/pc-chat')({
  head:()=>({meta:[{title:'PC Chat · Cody’s Command Center'},{name:'description',content:'Ask about your PC and Android phone using real saved companion readings.'},{property:'og:title',content:'PC Chat · Cody’s Command Center'},{property:'og:description',content:'Chat about live PC readings and supported Android phone battery and connection readings.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:PcChatScreen
});
