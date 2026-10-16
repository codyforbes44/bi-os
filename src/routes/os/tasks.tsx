import { createFileRoute } from '@tanstack/react-router';
import { TaskManagerScreen } from '@/components/command/os';
export const Route=createFileRoute('/os/tasks')({
 head:()=>({meta:[{title:'Task Manager · Cody’s Command Center'},{name:'description',content:'Running apps and processes on the command center device.'},{property:'og:title',content:'Task Manager · Cody’s Command Center'},{property:'og:description',content:'Running apps and processes on the command center device.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:TaskManagerScreen
});
