import { describe,it,expect } from 'vitest';
import { settingsSchema,normalizeSettings,youtubePlaylistId } from './settings';
describe('Saved source settings',()=>{
 it('preserves an updated location',()=>{const location={name:'Dallas, Texas',latitude:32.7767,longitude:-96.797,timeZone:'America/Chicago'};expect(settingsSchema.parse({location}).location).toEqual(location);});
 it('preserves email source and sender',()=>{const saved=settingsSchema.parse({emailService:'resend',senderEmail:'cody@example.com',gmailLabel:'IMPORTANT'});expect([saved.emailService,saved.senderEmail,saved.gmailLabel]).toEqual(['resend','cody@example.com','IMPORTANT']);});
 it('preserves the chosen calendar',()=>{expect(settingsSchema.parse({calendarId:'work@example.com'}).calendarId).toBe('work@example.com');});
 it('preserves playlist sources',()=>{const url='https://www.youtube.com/playlist?list=PL1234567890abc';const playlists=[{name:'Focus',url}];expect(settingsSchema.parse({playlists}).playlists).toEqual(playlists);expect(youtubePlaylistId(url)).toBe('PL1234567890abc');});
 it('rejects non-YouTube playlist sources',()=>{expect(settingsSchema.safeParse({playlists:[{name:'Unsafe',url:'https://example.com/?list=PL1234567890abc'}]}).success).toBe(false);});
 it('rejects invalid locations and email addresses',()=>{expect(settingsSchema.safeParse({location:{name:'Bad',latitude:91,longitude:0,timeZone:'Invalid'}}).success).toBe(false);expect(settingsSchema.safeParse({senderEmail:'not-an-email'}).success).toBe(false);});
 it('retains legacy display preferences with source defaults',()=>{expect(normalizeSettings({density:'compact'}).density).toBe('compact');expect(normalizeSettings({density:'compact'}).calendarId).toBe('primary');});
  it('saves screen rotation and rejects other angles',()=>{expect(settingsSchema.parse({rotation:'90'}).rotation).toBe('90');expect(settingsSchema.parse({}).rotation).toBe('0');expect(settingsSchema.safeParse({rotation:'45'}).success).toBe(false);});
});