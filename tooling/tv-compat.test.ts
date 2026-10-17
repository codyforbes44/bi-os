import { describe, expect, it } from 'vitest';
import { compatibleCss } from './tv-compat';

describe('TV stylesheet compatibility', () => {
  it('makes layered colors readable on Chromium 53', async () => {
    const css = await compatibleCss('@layer base{body{color:oklch(.94 .005 180);background:oklch(.145 .008 180)}}');
    expect(css).not.toContain('@layer');
    expect(css).toMatch(/(?:rgb|#)/);
  });
});