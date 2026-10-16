import { z } from 'zod';

export const MESSAGE_MAX = 1000;
/** PC may post at most this many messages/alerts per minute. */
export const PC_MESSAGES_PER_MINUTE = 6;
export const HISTORY_MAX = 120;
export const ALERT_COOLDOWN_MS = 60 * 60_000;
export const RAM_ALERT_PCT = 90;
export const RAM_ALERT_SUSTAIN_MS = 2 * 60_000;
export const DISK_FREE_ALERT_PCT = 10;

export const messageBodySchema = z.string().trim().min(1).max(MESSAGE_MAX);
export const pcPostSchema = z.object({ kind: z.enum(['message', 'alert']), body: messageBodySchema });

export type HistoryPoint = { t: string; cpu: number | null; ram: number; disk: number; network: number | null };

/** Append a reading and keep the newest HISTORY_MAX points. */
export function appendHistory(history: unknown, point: HistoryPoint): HistoryPoint[] {
  const prev = Array.isArray(history) ? (history as HistoryPoint[]) : [];
  return [...prev, point].slice(-HISTORY_MAX);
}

export type AlertState = { ramHighSince: number | null; lastSent: Record<string, number> };
export type AlertInput = { ram: number; disk: number; restartPending: boolean; justStarted: boolean };

/** Mirrors the companion's alert rules: returns alert keys to send now and the next state. */
export function evaluateAlerts(input: AlertInput, state: AlertState, now: number): { send: string[]; state: AlertState } {
  const ramHighSince = input.ram >= RAM_ALERT_PCT ? (state.ramHighSince ?? now) : null;
  const due: string[] = [];
  if (input.justStarted) due.push('started');
  if (ramHighSince !== null && now - ramHighSince >= RAM_ALERT_SUSTAIN_MS) due.push('ram');
  if (100 - input.disk < DISK_FREE_ALERT_PCT) due.push('disk');
  if (input.restartPending) due.push('restart');
  const lastSent = { ...state.lastSent };
  const send = due.filter((k) => !(lastSent[k] !== undefined && now - lastSent[k]! < ALERT_COOLDOWN_MS));
  for (const k of send) lastSent[k] = now;
  return { send, state: { ramHighSince, lastSent } };
}
