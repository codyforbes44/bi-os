import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { z } from 'zod';
import { usageSummary } from './sync-rules';

async function owner(ctx: { supabase: any; userId: string }) {
  const { data } = await ctx.supabase.rpc('has_role', { _user_id: ctx.userId, _role: 'owner' });
  if (!data) throw new Error('Owner access required');
}

export const driveSummary = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  await owner(context);
  const { data, error } = await context.supabase.from('drive_items').select('id,type,name,size_bytes,deleted_at,created_at');
  if (error) throw new Error(error.message);
  return usageSummary(data || []);
});

export const registerDevice = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ name: z.string().trim().min(1).max(80) }))
  .handler(async ({ context, data }) => {
    await owner(context);
    const r = await context.supabase.from('drive_devices').insert({ user_id: context.userId, name: data.name }).select('id,name,last_cursor').single();
    if (r.error) throw new Error(r.error.message);
    return r.data;
  });

export const listChangesSince = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ cursor: z.number().int().min(0), limit: z.number().int().min(1).max(1000).default(500) }))
  .handler(async ({ context, data }) => {
    await owner(context);
    const r = await context.supabase.from('drive_changes').select('id,item_id,op,version,created_at').gt('id', data.cursor).order('id').limit(data.limit);
    if (r.error) throw new Error(r.error.message);
    const changes = r.data || [];
    const ids = [...new Set(changes.map((c: any) => c.item_id))];
    const items = ids.length ? (await context.supabase.from('drive_items').select('*').in('id', ids)).data || [] : [];
    return { changes, items, cursor: changes.length ? (changes[changes.length - 1] as any).id : data.cursor, more: changes.length === data.limit };
  });

export const ackCursor = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ deviceId: z.string().uuid(), cursor: z.number().int().min(0) }))
  .handler(async ({ context, data }) => {
    await owner(context);
    const r = await context.supabase.from('drive_devices').update({ last_cursor: data.cursor, last_seen_at: new Date().toISOString() }).eq('id', data.deviceId);
    if (r.error) throw new Error(r.error.message);
    return { ok: true };
  });

export const listDevices = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  await owner(context);
  const r = await context.supabase.from('drive_devices').select('id,name,last_cursor,last_seen_at').order('created_at');
  if (r.error) throw new Error(r.error.message);
  return r.data || [];
});
