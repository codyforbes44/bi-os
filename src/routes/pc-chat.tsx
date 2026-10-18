import { createFileRoute } from '@tanstack/react-router';
import { PcChatScreen } from '@/components/command/pc-chat';
export const Route=createFileRoute('/pc-chat')({
  head:()=>({meta:[{ property: 'og:image', content: 'https://os.3bi.io/og-pc-chat.jpg' }, { name: 'twitter:image', content: 'https://os.3bi.io/og-pc-chat.jpg' }, { property: 'og:image:width', content: '1200' }, { property: 'og:image:height', content: '630' }, { property: 'og:image:alt', content: 'PC Chat — 3BI OS workspace' }, {title:'PC Chat · 3ʙɪ OS'},{name:'description',content:'Ask about your PC and Android phone using real saved companion readings.'},{property:'og:title',content:'PC Chat · 3ʙɪ OS'},{property:'og:description',content:'Chat about live PC readings and supported Android phone battery and connection readings.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:PcChatScreen
});
