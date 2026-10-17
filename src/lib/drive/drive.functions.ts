import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { z } from 'zod';
import { SHARE_EXPIRY } from './import-rules';
import { DEFAULT_FOLDERS, fileSizeSchema, nameSchema, trashExpired, wouldCreateCycle } from './rules';

type Ctx = { supabase: any; userId: string };
async function owner(ctx: Ctx) {
  const { data } = await ctx.supabase.rpc('has_role', { _user_id: ctx.userId, _role: 'owner' });
  if (!data) throw new Error('Owner access required');
}
const clean = (msg: string) => msg.includes('drive_items_live_name') || msg.includes('duplicate') ? 'An item with that name already exists here' : msg;

export const listDrive = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  await owner(context);
  const sb = context.supabase;
  let { data: rows, error } = await sb.from('drive_items').select('*').order('name'); let data: any[] = rows || [];
  if (error) throw new Error(error.message);
  if (!data.length) {
    const ins = await sb.from('drive_items').insert(DEFAULT_FOLDERS.map(name => ({ name, type: 'folder', user_id: context.userId }))).select('*');
    if (ins.error) throw new Error(ins.error.message);
    data = ins.data;
  }
  const expired = data.filter((i: any) => trashExpired(i.deleted_at));
  if (expired.length) {
    const paths = expired.filter((i: any) => i.storage_path).map((i: any) => i.storage_path);
    if (paths.length) await sb.storage.from('drive').remove(paths);
    await sb.from('drive_items').delete().in('id', expired.map((i: any) => i.id));
    data = data.filter((i: any) => !expired.includes(i));
  }
  return data as Array<{ id: string; parent_id: string | null; type: 'folder' | 'file'; name: string; mime_type: string | null; size_bytes: number; storage_path: string | null; deleted_at: string | null; content_hash: string | null; created_at: string; updated_at: string }>;
});

export const createFolder = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ name: nameSchema, parentId: z.string().uuid().nullable() }))
  .handler(async ({ context, data }) => {
    await owner(context);
    const r = await context.supabase.from('drive_items').insert({ name: data.name, parent_id: data.parentId, type: 'folder', user_id: context.userId }).select().single();
    if (r.error) throw new Error(clean(r.error.message)); return r.data;
  });

export const prepareUpload = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ name: nameSchema, parentId: z.string().uuid().nullable(), size: fileSizeSchema, mimeType: z.string().max(200), contentHash: z.string().regex(/^[0-9a-f]{64}$/).optional() }))
  .handler(async ({ context, data }) => {
    await owner(context);
    const id = crypto.randomUUID(); const path = `${context.userId}/${id}`;
    const r = await context.supabase.from('drive_items').insert({ id, name: data.name, parent_id: data.parentId, type: 'file', size_bytes: data.size, mime_type: data.mimeType || 'application/octet-stream', storage_path: path, content_hash: data.contentHash ?? null, user_id: context.userId }).select().single();
    if (r.error) throw new Error(clean(r.error.message)); return { id, path };
  });

export const updateItem = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.string().uuid(), name: nameSchema.optional(), parentId: z.string().uuid().nullable().optional(), trashed: z.boolean().optional() }))
  .handler(async ({ context, data }) => {
    await owner(context);
    const patch: any = {};
    if (data.name !== undefined) patch['name'] = data.name;
    if (data.parentId !== undefined) {
      const all = await context.supabase.from('drive_items').select('id,parent_id');
      if (all.error) throw new Error(all.error.message);
      const parents = Object.fromEntries(all.data.map((i: any) => [i.id, i.parent_id]));
      if (wouldCreateCycle(data.id, data.parentId, parents)) throw new Error('A folder cannot move into itself');
      patch['parent_id'] = data.parentId;
    }
    if (data.trashed !== undefined) patch['deleted_at'] = data.trashed ? new Date().toISOString() : null;
    const r = await context.supabase.from('drive_items').update(patch).eq('id', data.id).select().single();
    if (r.error) throw new Error(clean(r.error.message)); return r.data;
  });

export const deleteForever = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.string().uuid() }))
  .handler(async ({ context, data }) => {
    await owner(context);
    const all = await context.supabase.from('drive_items').select('id,parent_id,storage_path');
    if (all.error) throw new Error(all.error.message);
    const ids = new Set([data.id]); let grew = true;
    while (grew) { grew = false; for (const i of all.data) if (i.parent_id && ids.has(i.parent_id) && !ids.has(i.id)) { ids.add(i.id); grew = true; } }
    const paths = all.data.filter((i: any) => ids.has(i.id) && i.storage_path).map((i: any) => i.storage_path);
    if (paths.length) { const s = await context.supabase.storage.from('drive').remove(paths); if (s.error) throw new Error(s.error.message); }
    const r = await context.supabase.from('drive_items').delete().eq('id', data.id);
    if (r.error) throw new Error(r.error.message); return { ok: true };
  });

export const recordSave = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.string().uuid(), size: fileSizeSchema }))
  .handler(async ({ context, data }) => {
    await owner(context);
    const r = await context.supabase.from('drive_items').update({ size_bytes: data.size }).eq('id', data.id).select().single();
    if (r.error) throw new Error(r.error.message); return r.data;
  });

export const signedUrl = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.string().uuid(), download: z.boolean().default(false) }))
  .handler(async ({ context, data }) => {
    await owner(context);
    const item = await context.supabase.from('drive_items').select('name,storage_path').eq('id', data.id).single();
    if (item.error || !item.data.storage_path) throw new Error('File not found');
    const s = await context.supabase.storage.from('drive').createSignedUrl(item.data.storage_path, 300, data.download ? { download: item.data.name } : undefined);
    if (s.error) throw new Error(s.error.message); return { url: s.data.signedUrl };
  });

export const shareLink = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.string().uuid(), expiry: z.enum(['1h', '1d', '7d']) }))
  .handler(async ({ context, data }) => {
    await owner(context);
    const item = await context.supabase.from('drive_items').select('name,storage_path').eq('id', data.id).is('deleted_at', null).single();
    if (item.error || !item.data.storage_path) throw new Error('File not found');
    const s = await context.supabase.storage.from('drive').createSignedUrl(item.data.storage_path, SHARE_EXPIRY[data.expiry], { download: item.data.name });
    if (s.error) throw new Error(s.error.message); return { url: s.data.signedUrl };
  });
