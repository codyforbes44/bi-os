import { createFileRoute } from '@tanstack/react-router';
import { AppsScreen } from '@/components/command/apps';
export const Route=createFileRoute('/inventory')({
 head:()=>({meta:[{title:'Apps & Workflows · Cody’s Command Center'},{name:'description',content:'Essential Windows applications and workflows in Cody Forbes’ personal command center.'},{property:'og:title',content:'Apps & Workflows · Cody’s Command Center'},{property:'og:description',content:'The applications this workspace depends on, recorded before the move off Windows.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:AppsScreen
});
