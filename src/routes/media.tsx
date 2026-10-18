import { createFileRoute } from '@tanstack/react-router';
import { MediaScreen } from '@/components/command/screens';
export const Route=createFileRoute('/media')({
 head:()=>({meta:[{title:'Media · 3ʙɪ OS'},{name:'description',content:'Manage your YouTube listening queue and playlist sources with playback that stays with you across pages.'},{property:'og:title',content:'Media · 3ʙɪ OS'},{property:'og:description',content:'Manage your YouTube listening queue and playlist sources with playback that stays with you across pages.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:MediaScreen
});
