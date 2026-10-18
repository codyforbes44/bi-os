import { createFileRoute } from '@tanstack/react-router';
import { ReplacementScreen } from '@/components/command/replacement';
export const Route = createFileRoute('/os/replacement')({
  head: () => ({ meta: [{ title: 'Windows Replacement · 3ʙɪ OS' }, { name: 'description', content: 'Each Windows app and hardware part mapped to its replacement on the new OS.' }, { property: 'og:title', content: 'Windows Replacement · 3ʙɪ OS' }, { property: 'og:description', content: 'Readiness plan for retiring Windows on your PC.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }] }),
  component: ReplacementScreen,
});
