import { createFileRoute } from '@tanstack/react-router';
import { AppsScreen } from '@/components/command/apps';
export const Route=createFileRoute('/inventory')({
 head:()=>({meta:[{ property: 'og:image', content: 'https://os.3bi.io/og-inventory.jpg' }, { name: 'twitter:image', content: 'https://os.3bi.io/og-inventory.jpg' }, { property: 'og:image:width', content: '1200' }, { property: 'og:image:height', content: '630' }, { property: 'og:image:alt', content: 'Apps & Workflows — 3BI OS workspace' }, {title:'Apps & Workflows · 3ʙɪ OS'},{name:'description',content:'Essential Windows applications and workflows in your private 3ʙɪ OS workspace.'},{property:'og:title',content:'Apps & Workflows · 3ʙɪ OS'},{property:'og:description',content:'The applications this workspace depends on, recorded before the move off Windows.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:AppsScreen
});
