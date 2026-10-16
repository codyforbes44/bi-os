import { itemById, type LauncherItem, type LauncherLayout } from './launcher';

/** Channel 0 is always the Desktop; pinned pages take 1..N in launcher order (cards, then shortcuts). */
export const HOME_CHANNEL = { number: 0, id: 'desktop', label: 'Desktop', to: '/os/desktop' } as const;
export type Channel = { number: number; id: string; label: string; to: string };

export function channelList(layout: LauncherLayout): Channel[] {
  const pinned = [...layout.cards, ...layout.shortcuts]
    .map(itemById)
    .filter((i): i is LauncherItem => !!i);
  return [HOME_CHANNEL, ...pinned.map((it, i) => ({ number: i + 1, id: it.id, label: it.label, to: it.to }))];
}

export type RemoteAction =
  | { type: 'digit'; digit: number }
  | { type: 'enter' }
  | { type: 'up' }
  | { type: 'down' }
  | { type: 'home' }
  | { type: 'back' }
  | null;

/** Map a key from a TV remote, keyboard or air mouse to a remote action. */
export function remoteAction(key: string): RemoteAction {
  if (/^[0-9]$/.test(key)) return { type: 'digit', digit: Number(key) };
  switch (key) {
    case 'ChannelUp':
    case 'PageUp':
    case 'MediaTrackNext':
      return { type: 'up' };
    case 'ChannelDown':
    case 'PageDown':
    case 'MediaTrackPrevious':
      return { type: 'down' };
    case 'Home':
    case 'GoHome':
    case 'BrowserHome':
      return { type: 'home' };
    case 'GoBack':
    case 'BrowserBack':
    case 'Backspace':
      return { type: 'back' };
    case 'Enter':
      return { type: 'enter' };
    default:
      return null;
  }
}

/** Channel for a path, or undefined when the page isn't pinned. */
export const channelForPath = (channels: Channel[], path: string) =>
  channels.find((c) => c.to === path);

/** Next/previous channel with wrap-around; off-channel pages start from Desktop. */
export function stepChannel(channels: Channel[], path: string, dir: 1 | -1): Channel {
  const cur = channelForPath(channels, path)?.number ?? 0;
  const idx = channels.findIndex((c) => c.number === cur);
  return channels[(idx + dir + channels.length) % channels.length]!;
}

/** Up to two typed digits pick a channel; unknown numbers return undefined. */
export function tune(channels: Channel[], digits: string): Channel | undefined {
  const n = Number(digits.slice(-2));
  return channels.find((c) => c.number === n);
}
