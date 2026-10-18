import { createFileRoute } from '@tanstack/react-router';
import { Overview } from '@/components/command/overview';
export const Route=createFileRoute('/home')({
 head:()=>({meta:[{title:'Overview · 3ʙɪ OS'},{name:'description',content:'Overview in your private 3ʙɪ OS workspace.'},{property:'og:title',content:'Overview · 3ʙɪ OS'},{property:'og:description',content:'Overview in a connected personal workspace.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:Overview
});
