import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { requireOwner } from '@/lib/command/owner';
import { messageBodySchema, type HistoryPoint } from './messages';

/** Recent close-app requests: ones waiting for approval plus the last few outcomes. */
export const listPcActions = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await requireOwner(context);
    const { data, error } = await context.supabase.from('pc_requests')
      .select('id,tool,summary,status,result,created_at').eq('needs_approval', true)
      .order('created_at', { ascending: false }).limit(6);
    if (error) throw new Error(error.message);
    return (data ?? []).map(({ result, ...r }) => {
      const m = (result as { message?: unknown } | null)?.message;
      return { ...r, message: typeof m === 'string' ? m : null };
    });
  });

export const decidePcAction = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid(), approve: z.boolean() }).parse(d))
  .handler(async ({ context, data }) => {
    await requireOwner(context);
    const r = await context.supabase.from('pc_requests')
      .update({ status: data.approve ? 'approved' : 'denied', created_at: new Date().toISOString(), updated_at: new Date().toISOString() })
      .eq('id', data.id).eq('status', 'awaiting_approval').select('id').maybeSingle();
    if (r.error) throw new Error(r.error.message);
    if (!r.data) throw new Error('That request is no longer waiting for approval');
    return { ok: true };
  });

/** Messages between the owner and the PC, oldest first. */
export const listPcMessages = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await requireOwner(context);
    const { data, error } = await context.supabase.from('pc_messages')
      .select('id,author,kind,body,delivered,created_at').order('created_at', { ascending: false }).limit(50);
    if (error) throw new Error(error.message);
    return (data ?? []).reverse();
  });

export const sendPcMessage = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ body: messageBodySchema }).parse(d))
  .handler(async ({ context, data }) => {
    await requireOwner(context);
    const r = await context.supabase.from('pc_messages').insert({ user_id: context.userId, author: 'owner', kind: 'message', body: data.body });
    if (r.error) throw new Error(r.error.message);
    return { ok: true };
  });

export const clearPcMessages = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await requireOwner(context);
    const r = await context.supabase.from('pc_messages').delete().eq('user_id', context.userId);
    if (r.error) throw new Error(r.error.message);
    return { ok: true };
  });

/** Live readings plus the recent trend for the PC Status page. */
export const getPcStatus = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await requireOwner(context);
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const { data, error } = await supabaseAdmin.from('pc_connections').select('readings,history,updated_at,inventory').eq('user_id', context.userId).maybeSingle();
    if (error) throw new Error(error.message);
    if (!data) return null;
    const r = (data.readings ?? {}) as { cpu?: number | null; ram?: number; disk?: number; network?: number | null };
    const inventory = data.inventory as { ramTotalGb?: unknown } | null;
    const total = inventory?.ramTotalGb;
    return {
      updatedAt: data.updated_at,
      memoryTotalGb: typeof total === 'number' && Number.isFinite(total) && total > 0 ? total : null,
      now: { cpu: r.cpu ?? null, ram: r.ram ?? null, disk: r.disk ?? null, network: r.network ?? null },
      history: (Array.isArray(data.history) ? data.history : []) as unknown as HistoryPoint[],
    };
  });
