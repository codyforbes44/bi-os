import { createFileRoute } from '@tanstack/react-router';
import { SettingsScreen } from '@/components/command/screens';
export const Route=createFileRoute('/settings')({
 head:()=>({meta:[{title:'Settings · Cody’s Command Center'},{name:'description',content:'Settings in Cody Forbes’ personal command center.'},{property:'og:title',content:'Settings · Cody’s Command Center'},{property:'og:description',content:'Settings in a connected personal workspace.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:SettingsScreen
});
