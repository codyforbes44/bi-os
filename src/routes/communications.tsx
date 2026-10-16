import { createFileRoute } from '@tanstack/react-router';
import { CommunicationsScreen } from '@/components/command/screens';
export const Route=createFileRoute('/communications')({
 head:()=>({meta:[{title:'Communications · Cody’s Command Center'},{name:'description',content:'Communications in Cody Forbes’ personal command center.'},{property:'og:title',content:'Communications · Cody’s Command Center'},{property:'og:description',content:'Communications in a connected personal workspace.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:CommunicationsScreen
});
