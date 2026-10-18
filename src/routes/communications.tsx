import { createFileRoute } from '@tanstack/react-router';
import { CommunicationsScreen } from '@/components/command/screens';
export const Route=createFileRoute('/communications')({
 head:()=>({meta:[{title:'Communications · 3ʙɪ OS'},{name:'description',content:'Communications in your private 3ʙɪ OS workspace.'},{property:'og:title',content:'Communications · 3ʙɪ OS'},{property:'og:description',content:'Communications in a connected personal workspace.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:CommunicationsScreen
});
