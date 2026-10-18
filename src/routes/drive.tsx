import { createFileRoute } from '@tanstack/react-router';
import { DriveScreen } from '@/components/command/drive';
export const Route=createFileRoute('/drive')({
 head:()=>({meta:[{ property: 'og:image', content: 'https://os.3bi.io/og-drive.jpg' }, { name: 'twitter:image', content: 'https://os.3bi.io/og-drive.jpg' }, { property: 'og:image:width', content: '1200' }, { property: 'og:image:height', content: '630' }, { property: 'og:image:alt', content: 'Drive — 3BI OS workspace' }, {title:'Drive · 3ʙɪ OS'},{name:'description',content:'Private folders and file storage in your 3ʙɪ OS workspace.'},{property:'og:title',content:'Drive · 3ʙɪ OS'},{property:'og:description',content:'Private cloud folders and files for the command center OS.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:DriveScreen
});
