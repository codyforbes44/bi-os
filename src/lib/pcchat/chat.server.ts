import { createClient } from '@supabase/supabase-js';
import { createOpenAI } from '@ai-sdk/openai';
import { convertToModelMessages, streamText, type UIMessage } from 'ai';
import type { Database } from '@/integrations/supabase/types';
import { isOwner } from '@/lib/command/owner';
import { pcBriefing, SYSTEM_PROMPT, trimHistory } from './context';
import { createLovableAiGatewayRunIdFetch, getLovableAiGatewayRunId } from './run-id.server';

const MODEL = 'openai/gpt-6-astra';
const KIND = 'pcchat';

/** Verifies the bearer token and owner role; returns a client that acts as the user (RLS applies). */
async function authorize(request: Request) {
  const url = process.env['SUPABASE_URL'];
  const key = process.env['SUPABASE_PUBLISHABLE_KEY'];
  const token = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '');
  if (!url || !key || !token) return null;
  const supabase = createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      headers: { Authorization: `Bearer ${token}` },
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        h.set('apikey', key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
  const { data } = await supabase.auth.getUser(token);
  if (!data.user) return null;
  const ctx = { supabase, userId: data.user.id };
  return (await isOwner(ctx)) ? ctx : null;
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

async function loadRow(ctx: NonNullable<Awaited<ReturnType<typeof authorize>>>) {
  const { data } = await ctx.supabase.from('command_entries').select('id,payload').eq('kind', KIND).maybeSingle();
  return data;
}

export async function getHistory(request: Request) {
  const ctx = await authorize(request);
  if (!ctx) return json({ error: 'Sign in as the owner to use PC chat' }, 401);
  const row = await loadRow(ctx);
  return json({ messages: ((row?.payload as { messages?: UIMessage[] })?.messages ?? []) });
}

export async function clearHistory(request: Request) {
  const ctx = await authorize(request);
  if (!ctx) return json({ error: 'Unauthorized' }, 401);
  const r = await ctx.supabase.from('command_entries').delete().eq('kind', KIND);
  if (r.error) return json({ error: r.error.message }, 500);
  return json({ ok: true });
}

export async function handleChat(request: Request) {
  const ctx = await authorize(request);
  if (!ctx) return json({ error: 'Sign in as the owner to use PC chat' }, 401);
  const apiKey = process.env['LOVABLE_API_KEY'];
  if (!apiKey) return json({ error: 'AI is not configured' }, 500);
  const body = (await request.json().catch(() => null)) as { messages?: UIMessage[] } | null;
  if (!body?.messages?.length) return json({ error: 'No message' }, 400);
  const messages = trimHistory(body.messages);

  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const { data: pc } = await supabaseAdmin.from('pc_connections').select('readings,inventory,updated_at').eq('user_id', ctx.userId).maybeSingle();
  const instructions = `${SYSTEM_PROMPT}\n\nBRIEFING (as of ${new Date().toISOString()}):\n${pcBriefing(pc, Date.now())}`;

  const runIdFetch = createLovableAiGatewayRunIdFetch(getLovableAiGatewayRunId(request));
  const provider = createOpenAI({
    baseURL: 'https://ai.gateway.lovable.dev/v1',
    apiKey,
    headers: { 'Lovable-API-Key': apiKey, 'X-Lovable-AIG-SDK': 'vercel-ai-sdk' },
    fetch: runIdFetch.fetch,
  });
  const result = streamText({
    model: provider.responses(MODEL),
    system: instructions,
    messages: await convertToModelMessages(messages),
    abortSignal: request.signal,
    maxRetries: 0,
    providerOptions: {
      openai: {
        forceReasoning: true,
        reasoningEffort: 'low',
        reasoningSummary: 'auto',
        store: false,
        include: ['reasoning.encrypted_content'],
      },
    },
  });
  return result.toUIMessageStreamResponse({
    originalMessages: messages,
    onFinish: async ({ messages: all }) => {
      const payload = { messages: trimHistory(all) } as never;
      const row = await loadRow(ctx);
      const r = row
        ? await ctx.supabase.from('command_entries').update({ payload }).eq('id', row.id)
        : await ctx.supabase.from('command_entries').insert({ user_id: ctx.userId, kind: KIND, title: 'PC chat', payload });
      if (r.error) console.error('PC chat save failed', r.error.message);
    },
    onError: (e) => {
      console.error('PC chat error', e);
      const m = String((e as { message?: string })?.message ?? e);
      return /402|credit/i.test(m) ? 'AI credits have run out — add more in Settings → Plans & credits.' : 'The assistant could not answer right now.';
    },
  });
}
