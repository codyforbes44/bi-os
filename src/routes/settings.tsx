import { createFileRoute } from '@tanstack/react-router';
import { SettingsScreen } from '@/components/command/screens';
export const Route=createFileRoute('/settings')({
 head:()=>({meta:[{title:'Settings · 3ʙɪ OS'},{name:'description',content:'Choose weather, email, calendar and playlist sources; manage display preferences and your Windows companion.'},{property:'og:title',content:'Settings · 3ʙɪ OS'},{property:'og:description',content:'Choose weather, email, calendar and playlist sources; manage display preferences and your Windows companion.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:SettingsScreen
});
