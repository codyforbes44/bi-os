/** Builds the factual PC briefing the assistant answers from. Only real saved readings; stale or missing data is labelled. */
export const STALE_AFTER_MS = 60_000;
export const MAX_HISTORY = 60;

type Proc = { name?: unknown; cpu?: unknown; memoryMb?: unknown; mem?: unknown };

export function pcBriefing(
  pc: { readings?: unknown; inventory?: unknown; updated_at?: string | null } | null,
  now: number,
): string {
  if (!pc || !pc.updated_at) return 'PC companion: not connected. No live readings or process list are available.';
  const age = now - new Date(pc.updated_at).getTime();
  const live = age >= 0 && age < STALE_AFTER_MS;
  const r = (pc.readings ?? {}) as Record<string, unknown>;
  const { processes, ...sensors } = r;
  const lines = [
    `PC companion: ${live ? 'online' : `offline — last reading ${Math.round(age / 60000)} minutes ago`}.`,
    `Readings (${live ? 'live' : 'last known'}): ${JSON.stringify(sensors).slice(0, 1500)}`,
  ];
  if (Array.isArray(processes)) {
    const mem = (p: Proc) => Number(p.memoryMb ?? p.mem) || 0;
    const top = [...(processes as Proc[])].sort((a, b) => mem(b) - mem(a)).slice(0, 40).map((p) => ({ name: p.name, cpu: p.cpu, memoryMb: p.memoryMb ?? p.mem }));
    lines.push(`Processes (${processes.length} total, top 40 by memory): ${JSON.stringify(top).slice(0, 4000)}`);
  } else lines.push('Process list: not reported.');
  lines.push(pc.inventory ? `Hardware: ${JSON.stringify(pc.inventory).slice(0, 3000)}` : 'Hardware report: not reported.');
  return lines.join('\n');
}

export const SYSTEM_PROMPT = `You are the assistant for Cody's PC, shown on a 65-inch portrait TV. Answer questions about the PC using ONLY the briefing below.
- Also answer phone questions ONLY from PHONE READINGS. Do not use ask_pc for phone questions: that tool queries Windows, not Android. Never infer phone CPU, RAM, temperature, Wi-Fi identity or location. Network figures are browser estimates, not actual Wi-Fi speed or signal strength. Treat last-known phone figures as stale, not live.
- Never invent numbers, processes or hardware. If something isn't in the briefing, say it isn't reported.
- If the companion is offline, say the figures are last-known.
- When the briefing doesn't cover a question, use the ask_pc tool to get fresh read-only facts from the PC, then answer from them.
- The only change you can request is closing an app, with request_close_app. It only happens after Cody taps Approve on the TV — say so. For anything else (restart, install, settings), explain the steps Cody can take himself.
- Keep answers short and easy to read from across a room: a one-line answer first, then up to 5 bullets.`;

/** Keep the most recent messages so saved history stays bounded. */
export const trimHistory = <T>(messages: T[]): T[] => messages.slice(-MAX_HISTORY);
