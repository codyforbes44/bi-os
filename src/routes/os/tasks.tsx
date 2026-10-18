import { createFileRoute } from '@tanstack/react-router';
import { TaskManagerScreen } from '@/components/command/os';
export const Route=createFileRoute('/os/tasks')({
 head:()=>({meta:[{ property: 'og:image', content: 'https://os.3bi.io/og-os-tasks.jpg' }, { name: 'twitter:image', content: 'https://os.3bi.io/og-os-tasks.jpg' }, { property: 'og:image:width', content: '1200' }, { property: 'og:image:height', content: '630' }, { property: 'og:image:alt', content: 'Task Manager — 3BI OS workspace' }, {title:'Task Manager · 3ʙɪ OS'},{name:'description',content:'Running apps and processes on the command center device.'},{property:'og:title',content:'Task Manager · 3ʙɪ OS'},{property:'og:description',content:'Running apps and processes on the command center device.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:TaskManagerScreen
});
