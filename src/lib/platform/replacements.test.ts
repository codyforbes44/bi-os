import { describe, it, expect } from 'vitest';
import { detectApps, readiness, parseAppPayload, hardwareParts } from './replacements';

describe('windows replacement', () => {
  it('detects user apps, skips system processes and existing entries', () => {
    const r = detectApps(['chrome', 'svchost', 'dwm', 'Slack', 'Code'], ['Slack']);
    expect(r.map((a) => a.title)).toEqual(['Chrome', 'VS Code']);
    expect(r[0]?.payload.status).toBe('review');
  });
  it('does not duplicate an app matched by several processes', () => {
    expect(detectApps(['ProtonVPN.Client', 'ProtonVPNService'], []).length).toBe(1);
  });
  it('blocks retirement until every required app and hardware part is covered', () => {
    const hw = hardwareParts({ cpu: 'i7' });
    expect(readiness([{ required: true, status: 'covered' }], hw).canRetire).toBe(false);
    const done = hw.map((h) => ({ ...h, status: 'covered' as const }));
    expect(readiness([{ required: true, status: 'covered' }, { required: false, status: 'blocker' }], done).canRetire).toBe(true);
    expect(readiness([{ required: true, status: 'planned' }], done).canRetire).toBe(false);
  });
  it('rejects unknown statuses', () => {
    expect(parseAppPayload({ status: 'done' }).status).toBe('review');
  });
});
