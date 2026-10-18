import { createFileRoute } from '@tanstack/react-router';
import { AnalyticsScreen } from '@/components/command/screens';
export const Route=createFileRoute('/analytics')({
 head:()=>({meta:[{title:'Analytics & Insights · 3ʙɪ OS'},{name:'description',content:'Analytics & Insights in your private 3ʙɪ OS workspace.'},{property:'og:title',content:'Analytics & Insights · 3ʙɪ OS'},{property:'og:description',content:'Analytics & Insights in a connected personal workspace.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:AnalyticsScreen
});
