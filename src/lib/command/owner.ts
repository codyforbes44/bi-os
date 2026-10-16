type RoleClient = { rpc: (fn: 'has_role', args: { _user_id: string; _role: 'owner' }) => PromiseLike<{ data: boolean | null; error: unknown }> };

/** True when the signed-in user holds the owner role. */
export async function isOwner(ctx: { supabase: unknown; userId: string }): Promise<boolean> {
  const { data, error } = await (ctx.supabase as RoleClient).rpc('has_role', { _user_id: ctx.userId, _role: 'owner' });
  return !error && data === true;
}

/** Throws unless the signed-in user is the owner. Used by every private server function. */
export async function requireOwner(ctx: { supabase: unknown; userId: string }): Promise<void> {
  if (!(await isOwner(ctx))) throw new Error('Owner access required');
}
