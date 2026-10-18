import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { z } from 'zod';
import { locationSchema, normalizeSettings, settingsSchema } from './settings';
import { isOwner, requireOwner } from './owner';
import { dedupeEvents, startOfToday, type CalendarEvent } from '@/lib/time/format';
import { openMeteoUrl, parseNws, parseOpenMeteo, type Weather } from './weather';
/** How far ahead the agenda reads, so yearly events do not repeat for decades. */
const CALENDAR_WINDOW_DAYS = 365;

export const readCommand = createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).handler(async ({context}) => {
  if(!(await isOwner(context))) return {owner:false,entries:[],mail:[],events:[],services:[],pc:null,unread:0};
 const {data:entries,error} = await context.supabase.from('command_entries').select('*').order('created_at',{ascending:false});
 if(error) throw new Error(error.message);
 const settings=normalizeSettings(entries?.find(e=>e.kind==='settings')?.payload);
 const key = process.env['LOVABLE_API_KEY'];
 const mailKey = process.env['GOOGLE_MAIL_API_KEY']; const calKey = process.env['GOOGLE_CALENDAR_API_KEY']; const resendKey=process.env['RESEND_API_KEY'];
 const read = async (service:string,connection:string|undefined,path:string) => {
  if(!key || !connection) throw new Error(`${service} is not connected`);
  const r=await fetch(`https://connector-gateway.lovable.dev/${service}/${path}`,{headers:{Authorization:`Bearer ${key}`,'X-Connection-Api-Key':connection}});
  if(!r.ok){const body=await r.text();console.error(`${service} [${r.status}]: ${body}`);throw new Error(`${service} [${r.status}]: ${body}`);} return r.json();
 };
 const results=await Promise.allSettled([
  (async()=>{const p=await read('google_mail',mailKey,`gmail/v1/users/me/messages?maxResults=12&labelIds=${encodeURIComponent(settings.gmailLabel)}`); const messages=await Promise.all((p.messages||[]).map(async(m:{id:string})=>{const v=await read('google_mail',mailKey,`gmail/v1/users/me/messages/${m.id}?format=full`); const headers=v.payload?.headers||[];const header=(name:string)=>headers.find((h:{name:string})=>h.name.toLowerCase()===name.toLowerCase())?.value||'';return {id:v.id,threadId:v.threadId,from:header('From'),subject:header('Subject'),snippet:v.snippet,date:header('Date'),unread:v.labelIds?.includes('UNREAD')||false};}));return messages;})(),
  read('google_calendar',calKey,`calendar/v3/calendars/${encodeURIComponent(settings.calendarId)}/events?singleEvents=true&orderBy=startTime&maxResults=60&timeMin=${encodeURIComponent(startOfToday(new Date(),settings.location.timeZone).toISOString())}&timeMax=${encodeURIComponent(new Date(Date.now()+CALENDAR_WINDOW_DAYS*864e5).toISOString())}`),
  read('resend',resendKey,'domains')
 ]);
 const services=results.map((r,i)=>({name:['Gmail','Google Calendar','Resend'][i],connected:r.status==='fulfilled',error:r.status==='rejected'?String(r.reason.message):null}));
 const mail=results[0].status==='fulfilled'?results[0].value:[];
 const events:CalendarEvent[]=results[1].status==='fulfilled'?dedupeEvents((results[1].value.items||[]).filter((e:any)=>e.status!=='cancelled'&&e.start).map((e:any)=>({id:String(e.id),title:e.summary||'Untitled event',start:e.start.dateTime||e.start.date,end:e.end?.dateTime||e.end?.date||'',location:e.location||'',url:e.htmlLink}))):[];
 const domains=results[2].status==='fulfilled'?results[2].value.data||[]:[];
 const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
 const {data:pc}=await supabaseAdmin.from('pc_connections').select('readings,inventory,updated_at').eq('user_id',context.userId).maybeSingle();
 return {owner:true,entries:entries||[],mail,events,services,pc,unread:mail.filter((m:any)=>m.unread).length,domains:domains.filter((d:any)=>d.status==='verified').map((d:any)=>d.name)};
});

export const saveEntry=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({id:z.string().uuid().optional(),kind:z.enum(['task','project','contact','settings','video','focus','chat','draft','app','bookmark','history','launcher']),title:z.string().max(400),payload:z.record(z.any()).default({})})).handler(async({context,data})=>{
 await requireOwner(context);
 const payload=data.kind==='settings'?settingsSchema.parse(data.payload):data.payload;
 let id=data.id;if(data.kind==='settings'){const existing=await context.supabase.from('command_entries').select('id').eq('kind','settings').eq('user_id',context.userId).order('created_at',{ascending:false}).limit(1).maybeSingle();if(existing.error)throw new Error(existing.error.message);id=existing.data?.id;}
 const row={kind:data.kind,title:data.title,payload,user_id:context.userId}; const result=id?await context.supabase.from('command_entries').update(row).eq('id',id).select().single():await context.supabase.from('command_entries').insert(row).select().single();if(result.error)throw new Error(result.error.message);return result.data;
});
export const deleteEntry=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({id:z.string().uuid()})).handler(async({context,data})=>{const r=await context.supabase.from('command_entries').delete().eq('id',data.id);if(r.error)throw new Error(r.error.message);return {ok:true};});

export const sendEmail=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({service:z.enum(['gmail','resend']),to:z.string().email(),subject:z.string().min(1).max(300),text:z.string().min(1).max(50000),from:z.string().email().optional(),confirmed:z.literal(true)})).handler(async({context,data})=>{
 await requireOwner(context);
 const key=process.env['LOVABLE_API_KEY'];const connection=process.env[data.service==='gmail'?'GOOGLE_MAIL_API_KEY':'RESEND_API_KEY'];if(!key||!connection)throw new Error('Email service not connected');
 let body:object;
 if(data.service==='gmail'){const subject='=?UTF-8?B?'+btoa(String.fromCharCode(...new TextEncoder().encode(data.subject)))+'?=';const raw=`To: ${data.to}\r\nSubject: ${subject}\r\nMIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\n\r\n${data.text}`;body={raw:btoa(String.fromCharCode(...new TextEncoder().encode(raw))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};}
 else{if(!data.from)throw new Error('Choose a verified sender');body={from:data.from,to:[data.to],subject:data.subject,text:data.text};}
 const r=await fetch(`https://connector-gateway.lovable.dev/${data.service==='gmail'?'google_mail/gmail/v1/users/me/messages/send':'resend/emails'}`,{method:'POST',headers:{Authorization:`Bearer ${key}`,'X-Connection-Api-Key':connection,'Content-Type':'application/json'},body:JSON.stringify(body)});
 if(!r.ok){const text=await r.text();console.error(`Email [${r.status}] ${text}`);throw new Error(`Email [${r.status}]: ${text}`);}return {ok:true};
});
export const createEvent=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({title:z.string().min(1).max(300),start:z.string().datetime(),end:z.string().datetime(),confirmed:z.literal(true)}).refine(d=>Date.parse(d.end)>Date.parse(d.start),'End must follow start')).handler(async({context,data})=>{
 await requireOwner(context);const key=process.env['LOVABLE_API_KEY'];const connection=process.env['GOOGLE_CALENDAR_API_KEY'];if(!key||!connection)throw new Error('Calendar is not connected');
 const saved=await context.supabase.from('command_entries').select('payload').eq('kind','settings').order('created_at',{ascending:false}).limit(1).maybeSingle();if(saved.error)throw new Error(saved.error.message);const settings=normalizeSettings(saved.data?.payload);
 const r=await fetch(`https://connector-gateway.lovable.dev/google_calendar/calendar/v3/calendars/${encodeURIComponent(settings.calendarId)}/events`,{method:'POST',headers:{Authorization:`Bearer ${key}`,'X-Connection-Api-Key':connection,'Content-Type':'application/json'},body:JSON.stringify({summary:data.title,start:{dateTime:data.start,timeZone:settings.location.timeZone},end:{dateTime:data.end,timeZone:settings.location.timeZone}})});if(!r.ok){const b=await r.text();console.error(`Calendar [${r.status}] ${b}`);throw new Error(`Calendar [${r.status}]: ${b}`);}return {ok:true};
});
export const searchLocations=createServerFn({method:'GET'}).inputValidator(z.object({query:z.string().trim().min(2).max(120)})).handler(async({data})=>{
 const r=await fetch(`https://geocoding-api.open-meteo.com/v1/search?${new URLSearchParams({name:data.query,count:'8',language:'en',format:'json'})}`);if(!r.ok)throw new Error('Location search is unavailable');const d=await r.json();return (d.results||[]).map((v:any)=>({name:[v.name,v.admin1,v.country].filter(Boolean).join(', '),latitude:v.latitude,longitude:v.longitude,timeZone:v.timezone||'UTC'}));
});
const weatherCache=new Map<string,{at:number;value:Weather}>();
const UA={'User-Agent':'CommandCenter (os.3bi.io, codyforbes@gmail.com)',Accept:'application/json'};
async function getJson(url:string,headers:Record<string,string>=UA){for(let i=0;i<2;i++){try{const r=await fetch(url,{headers,signal:AbortSignal.timeout(8000)});if(r.ok)return await r.json();console.error(`Weather ${new URL(url).host} [${r.status}] ${(await r.text()).slice(0,200)}`);}catch(e){console.error(`Weather ${new URL(url).host} failed`,e);}}return null;}
export const getWeather=createServerFn({method:'POST'}).inputValidator(z.object({location:locationSchema,temperatureUnit:z.enum(['fahrenheit','celsius'])})).handler(async({data})=>{
 const q={latitude:data.location.latitude,longitude:data.location.longitude,timeZone:data.location.timeZone,temperatureUnit:data.temperatureUnit};
 const key=JSON.stringify(q);
 let value=parseOpenMeteo(await getJson(openMeteoUrl(q)));
 if(!value){const pts=await getJson(`https://api.weather.gov/points/${q.latitude.toFixed(4)},${q.longitude.toFixed(4)}`,{...UA,Accept:'application/geo+json'});const url=pts?.properties?.forecastHourly;if(url)value=parseNws(await getJson(url,{...UA,Accept:'application/geo+json'}),q.temperatureUnit);}
 if(value){weatherCache.set(key,{at:Date.now(),value});return value;}
 const cached=weatherCache.get(key);return cached&&Date.now()-cached.at<3_600_000?cached.value:null;
});
export const pairPC=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).handler(async({context})=>{await requireOwner(context);const bytes=crypto.getRandomValues(new Uint8Array(32));const token=Array.from(bytes,x=>x.toString(16).padStart(2,'0')).join('');const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token))),x=>x.toString(16).padStart(2,'0')).join('');const {supabaseAdmin}=await import('@/integrations/supabase/client.server');const r=await supabaseAdmin.from('pc_connections').upsert({user_id:context.userId,token_hash:hash,readings:{},updated_at:null});if(r.error)throw new Error(r.error.message);return {token};});

/** Cheap change check: has anything in the calendar changed since `since`? Used to refresh the agenda within seconds. */
export const calendarChanged=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({calendarId:z.string().min(1).max(300),since:z.string().datetime()})).handler(async({context,data})=>{
 await requireOwner(context);
 const key=process.env['LOVABLE_API_KEY'];const cal=process.env['GOOGLE_CALENDAR_API_KEY'];if(!key||!cal)return {changed:false};
 const q=new URLSearchParams({updatedMin:data.since,showDeleted:'true',maxResults:'1',fields:'items(id)'});
 const r=await fetch(`https://connector-gateway.lovable.dev/google_calendar/calendar/v3/calendars/${encodeURIComponent(data.calendarId)}/events?${q}`,{headers:{Authorization:`Bearer ${key}`,'X-Connection-Api-Key':cal}});
 if(!r.ok){console.error(`Calendar change check [${r.status}] ${await r.text()}`);return {changed:false};}
 const j=await r.json() as {items?:unknown[]};return {changed:(j.items?.length??0)>0};
});
