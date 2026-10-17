/** LG webOS TV app helpers: detection, color buttons, opening page. */

export const TV_FLAG_KEY = 'command.tv';
export const TV_START_KEY = 'command.tvStart';
export const TV_IDLE_MS = 10 * 60 * 1000;

export type TvStart = 'desktop' | 'monitor';
export const TV_START_PATH: Record<TvStart, '/os/desktop' | '/tv'> = {
  desktop: '/os/desktop',
  monitor: '/tv',
};

export const parseTvStart = (v: unknown): TvStart => (v === 'monitor' ? 'monitor' : 'desktop');

export const isWebOS = (ua: string) => /web0s|webos|netcast/i.test(ua);

/** Remote color buttons → page. webOS keyCodes: Red 403, Green 404, Yellow 405, Blue 406. */
export const COLOR_PAGES = {
  red: { to: '/tv', label: 'TV PC Monitor' },
  green: { to: '/pc-chat', label: 'PC Chat' },
  yellow: { to: '/dashboard', label: 'Dashboard' },
  blue: { to: '/media', label: 'Media' },
} as const;
export type ColorButton = keyof typeof COLOR_PAGES;

export function colorButton(key: string, keyCode: number): ColorButton | null {
  switch (key) {
    case 'ColorF0Red':
      return 'red';
    case 'ColorF1Green':
      return 'green';
    case 'ColorF2Yellow':
      return 'yellow';
    case 'ColorF3Blue':
      return 'blue';
  }
  switch (keyCode) {
    case 403:
      return 'red';
    case 404:
      return 'green';
    case 405:
      return 'yellow';
    case 406:
      return 'blue';
    default:
      return null;
  }
}

/** webOS Back button reports keyCode 461. */
export const isTvBack = (keyCode: number) => keyCode === 461;
