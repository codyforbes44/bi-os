import { describe, it, expect } from 'vitest';
import { TIME_ZONE, WEATHER_LOCATION, youtubeId, telemetryIsFresh } from './rules';
describe('Command center rules', () => {
 it('uses Durant coordinates and Fahrenheit', () => { expect(WEATHER_LOCATION).toEqual({latitude:33.994,longitude:-96.3708,temperature_unit:'fahrenheit'}); });
 it('uses Chicago local time', () => { expect(TIME_ZONE).toBe('America/Chicago'); });
 it('only embeds real YouTube video URLs', () => { expect(youtubeId('https://youtu.be/jfKfPfyJRdk')).toBe('jfKfPfyJRdk'); expect(youtubeId('https://evil.com/watch?v=jfKfPfyJRdk')).toBeNull(); });
 it('does not show stale hardware readings as connected', () => { expect(telemetryIsFresh('2026-10-16T00:00:00Z',Date.parse('2026-10-16T00:03:00Z'))).toBe(false); expect(telemetryIsFresh('2026-10-16T00:00:00Z',Date.parse('2026-10-16T00:01:00Z'))).toBe(true); });
});
