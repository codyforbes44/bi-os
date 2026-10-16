import { describe, expect, it } from 'vitest';
import { channelList, remoteAction, stepChannel, tune } from './remote';
import { DEFAULT_LAYOUT } from './launcher';

const ch = channelList(DEFAULT_LAYOUT);

describe('remote channels', () => {
  it('desktop is channel 0 and pinned pages follow in order', () => {
    expect(ch[0]!.to).toBe('/os/desktop');
    expect(ch[1]!.id).toBe('browser');
    expect(ch[4]!.id).toBe('dashboard');
    expect(ch).toHaveLength(14);
  });
  it('typing digits tunes a channel', () => {
    expect(tune(ch, '5')!.id).toBe('sheets');
    expect(tune(ch, '13')!.id).toBe('replacement');
    expect(tune(ch, '99')).toBeUndefined();
  });
  it('channel up and down wrap around', () => {
    expect(stepChannel(ch, '/os/desktop', -1).id).toBe('replacement');
    expect(stepChannel(ch, '/os/replacement', 1).id).toBe('desktop');
    expect(stepChannel(ch, '/browser', 1).id).toBe('media');
  });
  it('maps remote keys', () => {
    expect(remoteAction('ChannelUp')).toEqual({ type: 'up' });
    expect(remoteAction('PageDown')).toEqual({ type: 'down' });
    expect(remoteAction('7')).toEqual({ type: 'digit', digit: 7 });
    expect(remoteAction('a')).toBeNull();
  });
});
