import { createFileRoute } from '@tanstack/react-router';
import { OSSettingsScreen } from '@/components/command/os';
export const Route=createFileRoute('/os/settings')({
 head:()=>({meta:[{title:'OS Settings · Cody’s Command Center'},{name:'description',content:'Display, power, network, sound and update settings for the command OS.'},{property:'og:title',content:'OS Settings · Cody’s Command Center'},{property:'og:description',content:'Display, power, network, sound and update settings for the command OS.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:OSSettingsScreen
});
