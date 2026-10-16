import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { requireOwner } from '@/lib/command/owner';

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
