import { createClient } from '@supabase/supabase-js';
import { createOpenAI } from '@ai-sdk/openai';
import { convertToModelMessages, stepCountIs, streamText, tool, type UIMessage } from 'ai';
import { z } from 'zod';
import { closeAppCheck, LOOKUPS, lookupNames } from './requests';
import type { Database } from '@/integrations/supabase/types';
import { isOwner } from '@/lib/command/owner';
import { pcBriefing, SYSTEM_PROMPT, trimHistory } from './context';
import { createLovableAiGatewayRunIdFetch, getLovableAiGatewayRunId } from './run-id.server';
import { phoneBriefing } from '@/lib/mobile/rules';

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
  const { data: recent } = await ctx.supabase.from('pc_messages').select('author,kind,body,created_at').order('created_at', { ascending: false }).limit(10);
  const mobile = await ctx.supabase.from('command_entries').select('payload').eq('user_id', ctx.userId).eq('kind', 'mobiletelemetry').limit(20);
  const msgLines = (recent ?? []).reverse().map((m) => `${m.created_at} ${m.author === 'pc' ? (m.kind === 'alert' ? 'PC alert' : 'PC reply') : 'Cody to PC'}: ${m.body}`).join('\n');
  const instructions = `${SYSTEM_PROMPT}\n\nBRIEFING (as of ${new Date().toISOString()}):\n${pcBriefing(pc, Date.now())}\n\nPHONE READINGS:\n${mobile.error ? 'Phone readings could not be loaded.' : phoneBriefing((mobile.data ?? []).map((r) => r.payload), Date.now())}\n\nRECENT PC MESSAGES AND ALERTS:\n${msgLines || 'none'}`;

  const runIdFetch = createLovableAiGatewayRunIdFetch(getLovableAiGatewayRunId(request));
  const provider = createOpenAI({
    baseURL: 'https://ai.gateway.lovable.dev/v1',
    apiKey,
    headers: { 'Lovable-API-Key': apiKey, 'X-Lovable-AIG-SDK': 'vercel-ai-sdk' },
    fetch: runIdFetch.fetch,
  });
  const db = ctx.supabase;
  const tools = {
    ask_pc: tool({
      description: `Run a read-only lookup on Cody's PC through the companion and return fresh facts. Lookups: ${Object.entries(LOOKUPS).map(([k, v]) => `${k} — ${v}`).join('; ')}`,
      inputSchema: z.object({ lookup: z.enum(lookupNames) }),
      execute: async ({ lookup }) => {
        const ins = await db.from('pc_requests').insert({ user_id: ctx.userId, tool: lookup, summary: LOOKUPS[lookup], status: 'pending' }).select('id').single();
        if (ins.error) return { error: 'Could not reach the PC companion.' };
        for (let i = 0; i < 30; i++) {
          await new Promise((r) => setTimeout(r, 1000));
          if (request.signal.aborted) break;
          const { data } = await db.from('pc_requests').select('status,result').eq('id', ins.data.id).maybeSingle();
          if (data?.status === 'done') return { result: data.result };
          if (data?.status === 'error') return { error: 'The PC could not run that lookup.', detail: data.result };
        }
        await db.from('pc_requests').update({ status: 'expired' }).eq('id', ins.data.id).eq('status', 'pending');
        return { error: 'The PC did not answer within 30 seconds — the companion may be offline or an older version.' };
      },
    }),
    request_close_app: tool({
      description: 'Ask Cody to approve closing an app on his PC. Nothing happens until he taps Approve on the TV. Use the exact process name from the process list.',
      inputSchema: z.object({ process_name: z.string(), reason: z.string() }),
      execute: async ({ process_name, reason }) => {
        const check = closeAppCheck(process_name);
        if (!check.ok) return { refused: check.reason };
        const ins = await db.from('pc_requests').insert({
          user_id: ctx.userId, tool: 'close_app', args: { name: check.name }, needs_approval: true, status: 'awaiting_approval',
          summary: `Close ${check.name} — ${reason}`.slice(0, 200),
        });
        return ins.error ? { error: 'Could not create the approval request.' } : { awaiting_approval: true, name: check.name };
      },
    }),
  };
  const result = streamText({
    tools,
    stopWhen: stepCountIs(50),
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
