import { describe, expect, it } from 'vitest';
import { addTab, closeTab, hostOf, pushHistory, resolveInput, MAX_HISTORY, MAX_TABS, type HistoryItem } from './rules';

describe('resolveInput', () => {
  it('keeps full https URLs', () => expect(resolveInput('https://example.com/a?b=1')).toBe('https://example.com/a?b=1'));
  it('upgrades bare domains to https', () => expect(resolveInput('example.com/page')).toBe('https://example.com/page'));
  it('treats phrases as search', () => expect(resolveInput('weather durant ok')).toBe('https://duckduckgo.com/?q=weather%20durant%20ok'));
  it('rejects javascript: URLs by searching instead', () => expect(resolveInput('javascript:alert(1)')).toContain('duckduckgo'));
  it('rejects empty input', () => expect(resolveInput('   ')).toBeNull());
});

describe('tabs', () => {
  it('adds a tab and makes it active', () => {
    const r = addTab([], 'https://a.com');
    expect(r.tabs).toHaveLength(1);
    expect(r.active).toBe(r.tabs[0]!.id);
  });
  it('caps the tab count', () => {
    let tabs: ReturnType<typeof addTab>['tabs'] = [];
    for (let i = 0; i < MAX_TABS + 3; i++) tabs = addTab(tabs, `https://a${i}.com`).tabs;
    expect(tabs).toHaveLength(MAX_TABS);
  });
  it('closing the active tab activates a neighbour', () => {
    const a = addTab([], 'https://a.com');
    const b = addTab(a.tabs, 'https://b.com');
    const r = closeTab(b.tabs, b.active, b.active);
    expect(r.active).toBe(a.tabs[0]!.id);
  });
  it('closing the last tab clears active', () => {
    const a = addTab([], 'https://a.com');
    expect(closeTab(a.tabs, a.active, a.active).active).toBeNull();
  });
});

describe('history', () => {
  it('de-duplicates by URL and caps the list', () => {
    let items: HistoryItem[] = [];
    for (let i = 0; i < MAX_HISTORY + 5; i++) items = pushHistory(items, `https://a${i}.com`, `a${i}`, '2026-10-16T00:00:00Z');
    items = pushHistory(items, `https://a${MAX_HISTORY + 4}.com`, 'again', '2026-10-16T01:00:00Z');
    expect(items).toHaveLength(MAX_HISTORY);
    expect(items[0]!.title).toBe('again');
    expect(items.filter((i) => i.url === `https://a${MAX_HISTORY + 4}.com`)).toHaveLength(1);
  });
});

describe('hostOf', () => {
  it('strips www', () => expect(hostOf('https://www.example.com/x')).toBe('example.com'));
  it('returns input for invalid URLs', () => expect(hostOf('not a url')).toBe('not a url'));
});
