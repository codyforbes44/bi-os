import legacy from '@vitejs/plugin-legacy';
import type { Plugin } from 'vite';
import type { OutputBundle, OutputOptions } from 'rolldown';

/** Start's manifest describes the module build, not the separate SystemJS boot path. */
export function manifestBundle(options: Pick<OutputOptions, 'format'>, bundle: OutputBundle) {
  if (options.format === 'system') return null;
  return Object.fromEntries(Object.entries(bundle).filter(([, file]) =>
    file.type !== 'chunk' || !file.isEntry || !file.fileName.includes('polyfills')));
}

function legacyManifestBoundary(): Plugin {
  return {
    name: 'command-tv-manifest-boundary',
    apply: 'build',
    configResolved(config) {
      const capture = config.plugins.find(plugin => plugin.name === 'tanstack-start:start-manifest-capture-client-build');
      const hook = capture?.generateBundle;
      if (!capture || !hook) return;
      const handler = typeof hook === 'function' ? hook : hook.handler;
      const wrapped: typeof handler = function (options, bundle, isWrite) {
        const modern = manifestBundle(options, bundle);
        if (!modern) return;
        return handler.call(this, options, modern, isWrite);
      };
      capture.generateBundle = typeof hook === 'function' ? wrapped : { ...hook, handler: wrapped };
    },
  };
}

/** Legacy's configResolved hook predates Vite environments; never hand it server output options. */
export function clientLegacy(): Plugin[] {
  const plugins: Plugin[] = legacy({ targets: ['Chrome 53'], additionalLegacyPolyfills: ['core-js/stable', 'core-js/web'] }).map(plugin => {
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
  return [...plugins, legacyManifestBoundary()];
}