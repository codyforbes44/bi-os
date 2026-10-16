import { createFileRoute } from '@tanstack/react-router';
import { boundResult, isExpired, MAX_RESULT_CHARS, resultSchema } from '@/lib/pcchat/requests';

async function sha256(text: string) {
  const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));
  return Array.from(bytes, (x) => x.toString(16).padStart(2, '0')).join('');
}

/** Identify the paired PC from its companion token; null when unknown. */
async function pcOwner(request: Request) {
  const token = request.headers.get('authorization')?.replace(/^Bearer /, '');
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const { data } = await supabaseAdmin.from('pc_connections').select('user_id').eq('token_hash', await sha256(token)).maybeSingle();
  return data ? { userId: data.user_id, db: supabaseAdmin } : null;
}

export const Route = createFileRoute('/api/public/pc-requests')({
  server: {
    handlers: {
      /** Companion polls for work: new lookups and owner-approved actions. Claimed jobs move to running. */
      GET: async ({ request }) => {
        const pc = await pcOwner(request);
        if (!pc) return new Response('Unauthorized', { status: 401 });
        const { data } = await pc.db.from('pc_requests').select('id,tool,args,created_at,status')
          .eq('user_id', pc.userId).in('status', ['pending', 'approved']).order('created_at').limit(5);
        const now = Date.now();
        const jobs = [];
        for (const r of data ?? []) {
          if (isExpired(r.created_at, now)) {
            await pc.db.from('pc_requests').update({ status: 'expired', updated_at: new Date().toISOString() }).eq('id', r.id);
            continue;
          }
          const claim = await pc.db.from('pc_requests').update({ status: 'running', updated_at: new Date().toISOString() })
            .eq('id', r.id).eq('status', r.status).select('id').maybeSingle();
          if (claim.data) jobs.push({ id: r.id, tool: r.tool, args: r.args });
        }
        return Response.json({ jobs }, { headers: { 'Cache-Control': 'no-store' } });
      },
      /** Companion reports a job's result. */
      POST: async ({ request }) => {
        const pc = await pcOwner(request);
        if (!pc) return new Response('Unauthorized', { status: 401 });
        const raw = await request.text();
        if (raw.length > MAX_RESULT_CHARS * 4) return new Response('Too large', { status: 413 });
        let body: unknown = null;
        try { body = JSON.parse(raw); } catch { /* invalid */ }
        const parsed = resultSchema.safeParse(body);
        if (!parsed.success) return new Response('Invalid result', { status: 400 });
        const r = await pc.db.from('pc_requests')
          .update({ status: parsed.data.ok ? 'done' : 'error', result: boundResult(parsed.data.result) as never, updated_at: new Date().toISOString() })
          .eq('id', parsed.data.id).eq('user_id', pc.userId).eq('status', 'running').select('id').maybeSingle();
        return r.data ? Response.json({ ok: true }) : new Response('Unknown job', { status: 404 });
      },
    },
  },
});
