import { createFileRoute } from '@tanstack/react-router';
import { ContactsScreen } from '@/components/command/screens';
export const Route=createFileRoute('/contacts')({
 head:()=>({meta:[{title:'Contacts & CRM · 3ʙɪ OS'},{name:'description',content:'Contacts & CRM in your private 3ʙɪ OS workspace.'},{property:'og:title',content:'Contacts & CRM · 3ʙɪ OS'},{property:'og:description',content:'Contacts & CRM in a connected personal workspace.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:ContactsScreen
});
