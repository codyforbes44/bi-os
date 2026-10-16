import { createFileRoute } from '@tanstack/react-router';
import { AnalyticsScreen } from '@/components/command/screens';
export const Route=createFileRoute('/analytics')({
 head:()=>({meta:[{title:'Analytics & Insights · Cody’s Command Center'},{name:'description',content:'Analytics & Insights in Cody Forbes’ personal command center.'},{property:'og:title',content:'Analytics & Insights · Cody’s Command Center'},{property:'og:description',content:'Analytics & Insights in a connected personal workspace.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:AnalyticsScreen
});
