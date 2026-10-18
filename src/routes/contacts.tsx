import { createFileRoute } from '@tanstack/react-router';
import { ContactsScreen } from '@/components/command/screens';
export const Route=createFileRoute('/contacts')({
 head:()=>({meta:[{title:'Contacts & CRM · 3ʙɪ OS'},{name:'description',content:'Organize contact details, customer relationships and project notes in your private workspace.'},{property:'og:title',content:'Contacts & CRM · 3ʙɪ OS'},{property:'og:description',content:'Organize contact details, customer relationships and project notes in your private workspace.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:ContactsScreen
});
