import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { inventorySchema, processListSchema } from '@/lib/platform/bridge';
import { appendHistory } from '@/lib/pcchat/messages';
import type { Database } from '@/integrations/supabase/types';

/** Minimum gap between accepted readings per PC (companion sends every 10s). */
export const MIN_INTERVAL_MS = 4000;
const MAX_BODY_BYTES = 256_000;

const readingsSchema = z.object({
  cpu: z.number().min(0).max(100).nullable(),
  ram: z.number().min(0).max(100),
  disk: z.number().min(0).max(100),
  network: z.number().min(0).nullable(),
  processes: processListSchema.optional(),
  inventory: inventorySchema.optional(),
});

async function sha256(text: string) {
  const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));
  return Array.from(bytes, (x) => x.toString(16).padStart(2, '0')).join('');
}

export const Route = createFileRoute('/api/public/telemetry')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const token = request.headers.get('authorization')?.replace(/^Bearer /, '');
        if (!token || !/^[a-f0-9]{64}$/.test(token)) return new Response('Unauthorized', { status: 401 });
        const raw = await request.text();
        if (raw.length > MAX_BODY_BYTES) return new Response('Too large', { status: 413 });

        const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
        const { data: connection } = await supabaseAdmin
          .from('pc_connections').select('user_id,updated_at,history').eq('token_hash', await sha256(token)).maybeSingle();
        if (!connection) return new Response('Unauthorized', { status: 401 });
        if (connection.updated_at && Date.now() - Date.parse(connection.updated_at) < MIN_INTERVAL_MS) {
          return new Response('Too many readings', { status: 429 });
        }

        let body: unknown = null;
        try { body = JSON.parse(raw); } catch { /* invalid */ }
        const parsed = readingsSchema.safeParse(body);
        if (!parsed.success) return new Response('Invalid readings', { status: 400 });

        const { inventory, ...readings } = parsed.data;
        const update: Partial<Database['public']['Tables']['pc_connections']['Update']> = {
          readings, updated_at: new Date().toISOString(),
          history: appendHistory(connection.history, { t: new Date().toISOString(), cpu: readings.cpu, ram: readings.ram, disk: readings.disk, network: readings.network }) as never,
        };
        if (inventory) update['inventory'] = inventory;
        const r = await supabaseAdmin.from('pc_connections').update(update).eq('user_id', connection.user_id);
        return r.error ? new Response('Could not save readings', { status: 500 }) : Response.json({ ok: true });
      },
    },
  },
});
