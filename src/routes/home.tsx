import { createFileRoute } from '@tanstack/react-router';
import { Overview } from '@/components/command/overview';
export const Route=createFileRoute('/home')({
 head:()=>({meta:[{title:'Overview · Cody’s Command Center'},{name:'description',content:'Overview in Cody Forbes’ personal command center.'},{property:'og:title',content:'Overview · Cody’s Command Center'},{property:'og:description',content:'Overview in a connected personal workspace.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:Overview
});
