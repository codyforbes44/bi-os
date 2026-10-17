import { describe, expect, it } from 'vitest';
import { resolveConfig } from 'vite';

describe('TV legacy boundary', () => {
  it('adds legacy output only to the client', async () => {
    const config = await resolveConfig({}, 'build');
    expect(JSON.stringify(config.environments['client']?.build.rolldownOptions.output)).toContain('-legacy');
    expect(JSON.stringify(config.environments['ssr']?.build.rolldownOptions.output) ?? '').not.toContain('-legacy');
    const serverPlugins = config.environments['ssr']?.plugins ?? [];
    expect(serverPlugins.some(plugin => plugin.name.startsWith('vite:legacy'))).toBe(false);
  });
});