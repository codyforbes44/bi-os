import { createFileRoute } from '@tanstack/react-router';
import { SettingsScreen } from '@/components/command/screens';
export const Route=createFileRoute('/settings')({
 head:()=>({meta:[{title:'Settings · 3ʙɪ OS'},{name:'description',content:'Settings in your private 3ʙɪ OS workspace.'},{property:'og:title',content:'Settings · 3ʙɪ OS'},{property:'og:description',content:'Settings in a connected personal workspace.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:SettingsScreen
});
