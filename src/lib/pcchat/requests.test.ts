import { describe, expect, it } from 'vitest';
import { boundResult, closeAppCheck, isExpired, MAX_RESULT_CHARS } from './requests';

describe('pc requests', () => {
  it('allows closing an ordinary app and strips .exe', () => {
    expect(closeAppCheck('chrome.exe')).toEqual({ ok: true, name: 'chrome' });
  });
  it('refuses Windows and companion processes', () => {
    expect(closeAppCheck('explorer').ok).toBe(false);
    expect(closeAppCheck('powershell').ok).toBe(false);
    expect(closeAppCheck('LSASS').ok).toBe(false);
  });
  it('refuses names with paths or shell characters', () => {
    expect(closeAppCheck('a; Remove-Item C:\\').ok).toBe(false);
  });
  it('requests expire after 5 minutes', () => {
    const now = Date.parse('2026-10-16T12:00:00Z');
    expect(isExpired('2026-10-16T11:56:00Z', now)).toBe(false);
    expect(isExpired('2026-10-16T11:54:00Z', now)).toBe(true);
  });
  it('caps oversized results', () => {
    const big = boundResult('x'.repeat(MAX_RESULT_CHARS + 10)) as { truncated: boolean };
    expect(big.truncated).toBe(true);
  });
});
