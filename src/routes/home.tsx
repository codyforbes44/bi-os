import { createFileRoute } from '@tanstack/react-router';
import { Overview } from '@/components/command/overview';
export const Route=createFileRoute('/home')({
 head:()=>({meta:[{title:'Overview · 3ʙɪ OS'},{name:'description',content:'Start your day with your agenda, tasks, project requests, inbox, weather and focus timer.'},{property:'og:title',content:'Overview · 3ʙɪ OS'},{property:'og:description',content:'Start your day with your agenda, tasks, project requests, inbox, weather and focus timer.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:Overview
});
