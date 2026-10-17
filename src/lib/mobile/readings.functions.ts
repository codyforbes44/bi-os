import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { requireOwner } from '@/lib/command/owner';
import { phoneReadingSchema, savedPhoneSchema } from './rules';

export const savePhoneReading = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator(phoneReadingSchema)
  .handler(async ({ context, data }) => {
    await requireOwner(context);
    const existing = await context.supabase.from('command_entries').select('kind').eq('id', data.deviceId).maybeSingle();
    if (existing.error || (existing.data && existing.data.kind !== 'mobiletelemetry')) throw new Error('Invalid phone record');
    const payload = { ...data, receivedAt: new Date().toISOString() };
    const result = await context.supabase.from('command_entries').upsert({
      id: data.deviceId, user_id: context.userId, kind: 'mobiletelemetry', title: 'Android phone', payload,
    });
    if (result.error) throw new Error('Phone readings could not be saved');
    return payload;
  });

export const listPhoneReadings = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await requireOwner(context);
    const result = await context.supabase.from('command_entries').select('payload')
      .eq('user_id', context.userId).eq('kind', 'mobiletelemetry').limit(20);
    if (result.error) throw new Error('Phone readings could not be loaded');
    return (result.data ?? []).flatMap((row) => {
      const parsed = savedPhoneSchema.safeParse(row.payload);
      return parsed.success ? [parsed.data] : [];
    }).sort((a, b) => Date.parse(b.receivedAt) - Date.parse(a.receivedAt)).slice(0, 5);
  });