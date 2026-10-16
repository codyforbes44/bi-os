import { createFileRoute } from '@tanstack/react-router';
import { DriveScreen } from '@/components/command/drive';
export const Route=createFileRoute('/drive')({
 head:()=>({meta:[{title:'Drive · Cody’s Command Center'},{name:'description',content:'Private folders and file storage in Cody Forbes’ command center.'},{property:'og:title',content:'Drive · Cody’s Command Center'},{property:'og:description',content:'Private cloud folders and files for the command center OS.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:DriveScreen
});
