import { describe, expect, it } from 'vitest';
import { conflictName, usageSummary } from './sync-rules';
import { capabilities, processListSchema } from '../platform/bridge';

describe('drive sync', () => {
  it('names conflict copies with device and date, keeping the extension', () => {
    expect(conflictName('report.pdf', 'Living Room', new Date('2026-10-16T04:00:00Z'))).toBe('report (conflict, Living Room, 2026-10-16).pdf');
  });
  it('excludes trashed files from used space', () => {
    const s = usageSummary([
      { id: 'a', type: 'file', size_bytes: 100, deleted_at: null, created_at: '2026-01-01', name: 'a' },
      { id: 'b', type: 'file', size_bytes: 50, deleted_at: '2026-01-02', created_at: '2026-01-01', name: 'b' },
    ]);
    expect(s.usedBytes).toBe(100); expect(s.trashBytes).toBe(50);
  });
});
describe('platform bridge', () => {
  it('rejects more than 200 processes', () => {
    const p = { name: 'x', pid: 1, cpu: 1, memoryMb: 1 };
    expect(processListSchema.safeParse(Array(201).fill(p)).success).toBe(false);
    expect(processListSchema.safeParse(Array(200).fill(p)).success).toBe(true);
  });
  it('never lets the Windows companion end tasks', () => {
    expect(capabilities('windows-companion')['tasks.control']).toBe('unsupported');
  });
});
