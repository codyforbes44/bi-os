import { describe, expect, it } from 'vitest';
import { resolveConfig } from 'vite';
import { manifestBundle } from './client-legacy';
import type { OutputBundle } from 'rolldown';

describe('TV legacy boundary', () => {
  const bundle = {
    'index.js': { type: 'chunk', isEntry: true, fileName: 'index.js' },
    'polyfills-modern.js': { type: 'chunk', isEntry: true, fileName: 'polyfills-modern.js' },
    'route.js': { type: 'chunk', isEntry: false, fileName: 'route.js' },
  } as OutputBundle;

  it('does not capture a SystemJS output as the app manifest', () => {
    expect(manifestBundle({ format: 'system' }, bundle)).toBeNull();
  });

  it('captures just the app entry while retaining route chunks and emitted polyfills', () => {
    const modern = manifestBundle({ format: 'es' }, bundle);
    expect(Object.keys(modern ?? {})).toEqual(['index.js', 'route.js']);
    expect(Object.keys(bundle)).toContain('polyfills-modern.js');
  });
  it('adds legacy output only to the client', async () => {
    const config = await resolveConfig({}, 'build');
    expect(JSON.stringify(config.environments['client']?.build.rolldownOptions.output)).toContain('-legacy');
    expect(JSON.stringify(config.environments['ssr']?.build.rolldownOptions.output) ?? '').not.toContain('-legacy');
    const serverPlugins = config.environments['ssr']?.plugins ?? [];
    expect(serverPlugins.some(plugin => plugin.name.startsWith('vite:legacy'))).toBe(false);
  });
});