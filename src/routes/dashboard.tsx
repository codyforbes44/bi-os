import { createFileRoute } from '@tanstack/react-router';
import { DashboardScreen } from '@/components/command/os';
export const Route=createFileRoute('/dashboard')({
 head:()=>({meta:[{title:'Dashboard · Cody’s Command Center'},{name:'description',content:'Weather, calendar, Gmail and Drive usage in one summary.'},{property:'og:title',content:'Dashboard · Cody’s Command Center'},{property:'og:description',content:'Weather, calendar, Gmail and Drive usage in one summary.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:DashboardScreen
});
