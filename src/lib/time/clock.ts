// Device clock correction and drift-free countdowns.

/** Offset (ms) to add to the device clock, measured from a server timestamp with round-trip compensation. */
export function clockOffset(serverMs: number, sentAt: number, receivedAt: number): number {
  return Math.round(serverMs + (receivedAt - sentAt) / 2 - receivedAt);
}

/** Device clock is considered wrong when it is off by more than a minute. */
export function clockIsOff(offsetMs: number): boolean {
  return Math.abs(offsetMs) > 60_000;
}

export type FocusState = { running: boolean; endsAt: number | null; remainingMs: number };
export const FOCUS_MS = 25 * 60_000;
export const initialFocus: FocusState = { running: false, endsAt: null, remainingMs: FOCUS_MS };

/** Seconds left, computed from the end time so sleep or background tabs never slow it down. */
export function focusSecondsLeft(state: FocusState, now: number): number {
  const ms = state.running && state.endsAt ? state.endsAt - now : state.remainingMs;
  return Math.max(0, Math.ceil(ms / 1000));
}

export function startFocus(state: FocusState, now: number): FocusState {
  return { running: true, endsAt: now + state.remainingMs, remainingMs: state.remainingMs };
}

export function pauseFocus(state: FocusState, now: number): FocusState {
  return { running: false, endsAt: null, remainingMs: Math.max(0, (state.endsAt ?? now) - now) };
}

export function parseFocus(raw: string | null): FocusState {
  try {
    const v = JSON.parse(raw ?? '');
    if (typeof v?.running === 'boolean' && typeof v?.remainingMs === 'number' && v.remainingMs >= 0 && v.remainingMs <= FOCUS_MS * 8) return { running: v.running, endsAt: typeof v.endsAt === 'number' ? v.endsAt : null, remainingMs: v.remainingMs };
  } catch { /* fall through */ }
  return initialFocus;
}
