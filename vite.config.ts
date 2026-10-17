// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import legacy from '@vitejs/plugin-legacy';
import { tvCompatibility } from './tooling/tv-compat';

const BUILD_ID = process.env['BUILD_ID'] || String(Date.now());

export default defineConfig({
  plugins: [legacy({ targets: ['Chrome 53'], additionalLegacyPolyfills: ['core-js/stable', 'core-js/web'] }), tvCompatibility()],
  vite: { define: { __APP_BUILD_ID__: JSON.stringify(BUILD_ID) } },
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
});
