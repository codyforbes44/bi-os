import { describe, expect, it } from 'vitest';
import { isOwner, requireOwner } from './owner';

const ctx = (data: boolean | null, error: unknown = null) => ({ userId: 'u', supabase: { rpc: async () => ({ data, error }) } });

describe('owner check', () => {
  it('allows the owner', async () => { await expect(requireOwner(ctx(true))).resolves.toBeUndefined(); });
  it('rejects non-owners', async () => { await expect(requireOwner(ctx(false))).rejects.toThrow('Owner access required'); });
  it('rejects when the role lookup fails', async () => { expect(await isOwner(ctx(true, new Error('x')))).toBe(false); });
});
