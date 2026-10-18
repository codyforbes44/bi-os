import { createFileRoute } from '@tanstack/react-router';
import { BrowserScreen } from '@/components/command/browser';
export const Route=createFileRoute('/browser')({
 head:()=>({meta:[{title:'Browser · 3ʙɪ OS'},{name:'description',content:'Built-in web browser with tabs, bookmarks and history in your 3ʙɪ OS workspace.'},{property:'og:title',content:'Browser · 3ʙɪ OS'},{property:'og:description',content:'The Chrome replacement: tabbed browsing, bookmarks and history inside the command center.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:BrowserScreen
});
