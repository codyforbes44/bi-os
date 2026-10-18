import { createFileRoute } from '@tanstack/react-router';
import { DesktopScreen } from '@/components/command/desktop';
export const Route=createFileRoute('/os/desktop')({
 head:()=>({meta:[{title:'Desktop · 3ʙɪ OS'},{name:'description',content:'Portrait home screen for the 65-inch command center display.'},{property:'og:title',content:'Desktop · 3ʙɪ OS'},{property:'og:description',content:'Portrait home screen for the 65-inch command center display.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:DesktopScreen
});
