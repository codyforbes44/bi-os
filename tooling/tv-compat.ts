import type { Plugin } from 'vite';
import postcss from 'postcss';
import presetEnv from 'postcss-preset-env';

/** Process final CSS, after Tailwind has emitted its layers and modern colors. */
export async function compatibleCss(css: string) {
  const result = await postcss([presetEnv({
    browsers: ['Chrome 53'],
    stage: 2,
    features: { 'cascade-layers': true, 'custom-properties': { preserve: true } },
  })]).process(css, { from: undefined });
  return result.css;
}

export function tvCompatibility(): Plugin {
  return {
    name: 'command-tv-compatibility',
    enforce: 'post',
    apply: 'build',
    async generateBundle(_options, bundle) {
      if (this.environment.name !== 'client') return;
      for (const asset of Object.values(bundle)) {
        if (asset.type === 'asset' && asset.fileName.endsWith('.css')) {
          asset.source = await compatibleCss(String(asset.source));
        }
      }
      const entry = Object.values(bundle).find(a => a.type === 'chunk' && a.isEntry && a.fileName.includes('-legacy') && !a.fileName.includes('polyfills'));
      const polyfills = Object.values(bundle).find(a => a.type === 'chunk' && a.fileName.includes('polyfills-legacy'));
      if (entry && polyfills) {
        this.emitFile({ type: 'asset', fileName: 'assets/tv-legacy.js', source:
          `var s=document.createElement('script');s.src='/${polyfills.fileName}';s.onload=function(){System.import('/${entry.fileName}');};document.head.appendChild(s);` });
      }
    },
  };
}