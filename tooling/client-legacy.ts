import legacy from '@vitejs/plugin-legacy';
import type { Plugin } from 'vite';

/** Legacy's configResolved hook predates Vite environments; never hand it server output options. */
export function clientLegacy(): Plugin[] {
  return legacy({ targets: ['Chrome 53'], additionalLegacyPolyfills: ['core-js/stable', 'core-js/web'] }).map(plugin => {
    const hook = plugin.configResolved;
    return {
      ...plugin,
      applyToEnvironment: environment => environment.name === 'client',
      ...(typeof hook === 'function' ? {
        configResolved(config) {
          const client = config.environments['client'];
          if (!client) return;
          const build = { ...config.build, ...client.build, ssr: false,
            rolldownOptions: { ...client.build.rolldownOptions } };
          const result = hook.call(this, { ...config, build });
          client.build.rolldownOptions = build.rolldownOptions;
          return result;
        },
      } : {}),
    } satisfies Plugin;
  });
}