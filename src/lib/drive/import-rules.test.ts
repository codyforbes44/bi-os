import { describe, it, expect } from 'vitest';
import { folderPaths, isDuplicate, SHARE_EXPIRY, parentPath } from './import-rules';

describe('folder import', () => {
  it('creates parents before children', () => {
    expect(folderPaths(['Proton/a.txt', 'Proton/Photos/2024/b.jpg', 'c.txt'])).toEqual(['Proton', 'Proton/Photos', 'Proton/Photos/2024']);
  });
  it('maps a file to its parent folder path', () => {
    expect(parentPath('Proton/Photos/b.jpg')).toBe('Proton/Photos');
    expect(parentPath('c.txt')).toBe('');
  });
});
describe('duplicates', () => {
  it('skips same name and same content', () => {
    expect(isDuplicate('a.txt', 'h1', [{ name: 'a.txt', content_hash: 'h1' }])).toBe(true);
  });
  it('keeps same name with different content', () => {
    expect(isDuplicate('a.txt', 'h2', [{ name: 'a.txt', content_hash: 'h1' }])).toBe(false);
  });
});
describe('share links', () => {
  it('offers only 1 hour, 1 day and 7 days', () => {
    expect(SHARE_EXPIRY).toEqual({ '1h': 3600, '1d': 86400, '7d': 604800 });
  });
});
