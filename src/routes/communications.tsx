import { createFileRoute } from '@tanstack/react-router';
import { CommunicationsScreen } from '@/components/command/screens';
export const Route=createFileRoute('/communications')({
 head:()=>({meta:[{ property: 'og:image', content: 'https://os.3bi.io/og-communications.jpg' }, { name: 'twitter:image', content: 'https://os.3bi.io/og-communications.jpg' }, { property: 'og:image:width', content: '1200' }, { property: 'og:image:height', content: '630' }, { property: 'og:image:alt', content: 'Communications — 3BI OS workspace' }, {title:'Communications · 3ʙɪ OS'},{name:'description',content:'Read your Gmail inbox, save drafts and review messages before sending them.'},{property:'og:title',content:'Communications · 3ʙɪ OS'},{property:'og:description',content:'Read your Gmail inbox, save drafts and review messages before sending them.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:CommunicationsScreen
});
