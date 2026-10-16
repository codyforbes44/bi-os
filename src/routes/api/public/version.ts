import { createFileRoute } from '@tanstack/react-router';
import { BUILD_ID } from '@/lib/app/build';

export const Route = createFileRoute('/api/public/version')({
  server: { handlers: { GET: async () => Response.json({ build: BUILD_ID }, { headers: { 'Cache-Control': 'no-store' } }) } },
});
