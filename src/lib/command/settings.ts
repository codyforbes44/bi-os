import { z } from 'zod';
import { TIME_ZONE, WEATHER_LOCATION } from './rules';

export function youtubePlaylistId(value: string): string | null {
 try { const url = new URL(value); if (!['youtube.com','www.youtube.com','m.youtube.com','music.youtube.com'].includes(url.hostname) || url.protocol !== 'https:') return null; const id = url.searchParams.get('list'); return id && /^[a-zA-Z0-9_-]{10,150}$/.test(id) ? id : null; } catch { return null; }
}
export const locationSchema = z.object({name:z.string().trim().min(1).max(180),latitude:z.number().min(-90).max(90),longitude:z.number().min(-180).max(180),timeZone:z.string().max(100).refine(value=>{try{new Intl.DateTimeFormat('en',{timeZone:value});return true;}catch{return false;}},'Choose a valid time zone')});
export const settingsSchema = z.object({
 location:locationSchema.default({name:'Durant, Oklahoma',latitude:WEATHER_LOCATION.latitude,longitude:WEATHER_LOCATION.longitude,timeZone:TIME_ZONE}),
 temperatureUnit:z.enum(['fahrenheit','celsius']).default('fahrenheit'),
 clockFormat:z.enum(['12h','24h']).default('12h'),
 emailService:z.enum(['gmail','resend']).default('gmail'),
 senderEmail:z.union([z.literal(''),z.string().trim().email().max(254)]).default(''),
 gmailLabel:z.string().trim().min(1).max(150).default('INBOX'),
 calendarId:z.string().trim().min(1).max(300).default('primary'),
 playlists:z.array(z.object({name:z.string().trim().min(1).max(100),url:z.string().max(2048).refine(value=>!!youtubePlaylistId(value),'Enter a valid HTTPS YouTube playlist link')})).max(20).default([]),
 density:z.enum(['comfortable','compact']).default('comfortable'),textSize:z.enum(['normal','large']).default('normal'),notifications:z.boolean().default(true),rotation:z.enum(['0','90','270']).default('0'),
});
export type WorkspaceSettings=z.infer<typeof settingsSchema>;
export const defaultSettings=settingsSchema.parse({});
export function normalizeSettings(value:unknown):WorkspaceSettings { const result=settingsSchema.safeParse(value);return result.success?result.data:defaultSettings; }