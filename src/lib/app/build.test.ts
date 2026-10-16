import { describe, it, expect } from 'vitest';
import { isNewBuild } from './build';
describe('isNewBuild', () => {
  it('flags a different build', () => expect(isNewBuild('a', 'b')).toBe(true));
  it('ignores the same build', () => expect(isNewBuild('a', 'a')).toBe(false));
  it('ignores bad responses', () => expect(isNewBuild('a', undefined)).toBe(false));
});
