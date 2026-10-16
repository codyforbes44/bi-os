import { createFileRoute } from '@tanstack/react-router';
import { ContactsScreen } from '@/components/command/screens';
export const Route=createFileRoute('/contacts')({
 head:()=>({meta:[{title:'Contacts & CRM · Cody’s Command Center'},{name:'description',content:'Contacts & CRM in Cody Forbes’ personal command center.'},{property:'og:title',content:'Contacts & CRM · Cody’s Command Center'},{property:'og:description',content:'Contacts & CRM in a connected personal workspace.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:ContactsScreen
});
