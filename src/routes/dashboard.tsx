import { createFileRoute } from '@tanstack/react-router';
import { DashboardScreen } from '@/components/command/os';
export const Route=createFileRoute('/dashboard')({
 head:()=>({meta:[{title:'Dashboard · 3ʙɪ OS'},{name:'description',content:'Weather, calendar, Gmail and Drive usage in one summary.'},{property:'og:title',content:'Dashboard · 3ʙɪ OS'},{property:'og:description',content:'Weather, calendar, Gmail and Drive usage in one summary.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:DashboardScreen
});
