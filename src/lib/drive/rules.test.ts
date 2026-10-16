import { describe, it, expect } from 'vitest';
import { nameSchema, fileSizeSchema, trashExpired, wouldCreateCycle } from './rules';
describe('drive rules', () => {
  it('accepts exactly 50 MB and rejects one byte more', () => {
    expect(fileSizeSchema.safeParse(52428800).success).toBe(true);
    expect(fileSizeSchema.safeParse(52428801).success).toBe(false);
  });
  it('rejects empty, slash and dot-dot names', () => {
    for (const n of ['', '   ', 'a/b', 'a\\b', '..', '.']) expect(nameSchema.safeParse(n).success).toBe(false);
    expect(nameSchema.safeParse('Report 2026.pdf').success).toBe(true);
  });
  it('expires trash after 30 days', () => {
    const now = new Date('2026-10-31T00:00:00Z');
    expect(trashExpired('2026-10-01T00:00:00Z', now)).toBe(true);
    expect(trashExpired('2026-10-02T00:00:00Z', now)).toBe(false);
  });
  it('prevents moving a folder into its own subfolder', () => {
    const parents = { a: null, b: 'a', c: 'b' };
    expect(wouldCreateCycle('a', 'c', parents)).toBe(true);
    expect(wouldCreateCycle('c', 'a', parents)).toBe(false);
  });
});
