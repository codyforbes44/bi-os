import { createFileRoute } from '@tanstack/react-router';
import { AssistantScreen } from '@/components/command/screens';
export const Route=createFileRoute('/assistant')({
 head:()=>({meta:[{ property: 'og:image', content: 'https://os.3bi.io/og-assistant.jpg' }, { name: 'twitter:image', content: 'https://os.3bi.io/og-assistant.jpg' }, { property: 'og:image:width', content: '1200' }, { property: 'og:image:height', content: '630' }, { property: 'og:image:alt', content: 'AI Assistant — 3BI OS workspace' }, {title:'AI Assistant · 3ʙɪ OS'},{name:'description',content:'Ask the AI assistant about your saved workspace information and review recent conversations.'},{property:'og:title',content:'AI Assistant · 3ʙɪ OS'},{property:'og:description',content:'Ask the AI assistant about your saved workspace information and review recent conversations.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:AssistantScreen
});
