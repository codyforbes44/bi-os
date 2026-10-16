import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { z } from 'zod';
import { WEATHER_LOCATION } from './rules';

export const readCommand = createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).handler(async ({context}) => {
 const {data:owner,error:roleError} = await context.supabase.rpc('has_role',{_user_id:context.userId,_role:'owner'});
 if(roleError || !owner) return {owner:false,entries:[],mail:[],events:[],services:[],pc:null,unread:0};
 const {data:entries,error} = await context.supabase.from('command_entries').select('*').order('created_at',{ascending:false});
 if(error) throw new Error(error.message);
 const key = process.env['LOVABLE_API_KEY'];
 const mailKey = process.env['GOOGLE_MAIL_API_KEY']; const calKey = process.env['GOOGLE_CALENDAR_API_KEY']; const resendKey=process.env['RESEND_API_KEY'];
 const read = async (service:string,connection:string|undefined,path:string) => {
  if(!key || !connection) throw new Error(`${service} is not connected`);
  const r=await fetch(`https://connector-gateway.lovable.dev/${service}/${path}`,{headers:{Authorization:`Bearer ${key}`,'X-Connection-Api-Key':connection}});
  if(!r.ok){const body=await r.text();console.error(`${service} [${r.status}]: ${body}`);throw new Error(`${service} [${r.status}]: ${body}`);} return r.json();
 };
 const results=await Promise.allSettled([
  (async()=>{const p=await read('google_mail',mailKey,'gmail/v1/users/me/messages?maxResults=12&labelIds=INBOX'); const messages=await Promise.all((p.messages||[]).map(async(m:{id:string})=>{const v=await read('google_mail',mailKey,`gmail/v1/users/me/messages/${m.id}?format=full`); const headers=v.payload?.headers||[];const header=(name:string)=>headers.find((h:{name:string})=>h.name.toLowerCase()===name.toLowerCase())?.value||'';return {id:v.id,threadId:v.threadId,from:header('From'),subject:header('Subject'),snippet:v.snippet,date:header('Date'),unread:v.labelIds?.includes('UNREAD')||false};}));return messages;})(),
  read('google_calendar',calKey,`calendar/v3/calendars/primary/events?singleEvents=true&orderBy=startTime&maxResults=60&timeMin=${encodeURIComponent(new Date().toISOString())}`),
  read('resend',resendKey,'domains')
 ]);
 const services=results.map((r,i)=>({name:['Gmail','Google Calendar','Resend'][i],connected:r.status==='fulfilled',error:r.status==='rejected'?String(r.reason.message):null}));
 const mail=results[0].status==='fulfilled'?results[0].value:[];
 const events=results[1].status==='fulfilled'?(results[1].value.items||[]).map((e:any)=>({id:e.id,title:e.summary||'Untitled event',start:e.start.dateTime||e.start.date,end:e.end.dateTime||e.end.date,location:e.location||'',url:e.htmlLink})):[];
 const domains=results[2].status==='fulfilled'?results[2].value.data||[]:[];
 const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
 const {data:pc}=await supabaseAdmin.from('pc_connections').select('readings,updated_at').eq('user_id',context.userId).maybeSingle();
 return {owner:true,entries:entries||[],mail,events,services,pc,unread:mail.filter((m:any)=>m.unread).length,domains:domains.filter((d:any)=>d.status==='verified').map((d:any)=>d.name)};
});

export const saveEntry=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({id:z.string().uuid().optional(),kind:z.enum(['task','project','contact','settings','video','focus','chat','draft']),title:z.string().max(400),payload:z.record(z.any()).default({})})).handler(async({context,data})=>{
 const {data:owner}=await context.supabase.rpc('has_role',{_user_id:context.userId,_role:'owner'});if(!owner)throw new Error('Owner access required');
 const row={kind:data.kind,title:data.title,payload:data.payload,user_id:context.userId}; const result=data.id?await context.supabase.from('command_entries').update(row).eq('id',data.id).select().single():await context.supabase.from('command_entries').insert(row).select().single();if(result.error)throw new Error(result.error.message);return result.data;
});
export const deleteEntry=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({id:z.string().uuid()})).handler(async({context,data})=>{const r=await context.supabase.from('command_entries').delete().eq('id',data.id);if(r.error)throw new Error(r.error.message);return {ok:true};});

export const sendEmail=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({service:z.enum(['gmail','resend']),to:z.string().email(),subject:z.string().min(1).max(300),text:z.string().min(1).max(50000),from:z.string().email().optional(),confirmed:z.literal(true)})).handler(async({context,data})=>{
 const {data:owner}=await context.supabase.rpc('has_role',{_user_id:context.userId,_role:'owner'});if(!owner)throw new Error('Owner access required');
 const key=process.env['LOVABLE_API_KEY'];const connection=process.env[data.service==='gmail'?'GOOGLE_MAIL_API_KEY':'RESEND_API_KEY'];if(!key||!connection)throw new Error('Email service not connected');
 let body:object;
 if(data.service==='gmail'){const subject='=?UTF-8?B?'+btoa(String.fromCharCode(...new TextEncoder().encode(data.subject)))+'?=';const raw=`To: ${data.to}\r\nSubject: ${subject}\r\nMIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\n\r\n${data.text}`;body={raw:btoa(String.fromCharCode(...new TextEncoder().encode(raw))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};}
 else{if(!data.from)throw new Error('Choose a verified sender');body={from:data.from,to:[data.to],subject:data.subject,text:data.text};}
 const r=await fetch(`https://connector-gateway.lovable.dev/${data.service==='gmail'?'google_mail/gmail/v1/users/me/messages/send':'resend/emails'}`,{method:'POST',headers:{Authorization:`Bearer ${key}`,'X-Connection-Api-Key':connection,'Content-Type':'application/json'},body:JSON.stringify(body)});
 if(!r.ok){const text=await r.text();console.error(`Email [${r.status}] ${text}`);throw new Error(`Email [${r.status}]: ${text}`);}return {ok:true};
});
export const createEvent=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({title:z.string().min(1).max(300),start:z.string().datetime(),end:z.string().datetime(),confirmed:z.literal(true)}).refine(d=>Date.parse(d.end)>Date.parse(d.start),'End must follow start')).handler(async({context,data})=>{
 const {data:owner}=await context.supabase.rpc('has_role',{_user_id:context.userId,_role:'owner'});if(!owner)throw new Error('Owner access required');const key=process.env['LOVABLE_API_KEY'];const connection=process.env['GOOGLE_CALENDAR_API_KEY'];if(!key||!connection)throw new Error('Calendar is not connected');
 const r=await fetch('https://connector-gateway.lovable.dev/google_calendar/calendar/v3/calendars/primary/events',{method:'POST',headers:{Authorization:`Bearer ${key}`,'X-Connection-Api-Key':connection,'Content-Type':'application/json'},body:JSON.stringify({summary:data.title,start:{dateTime:data.start,timeZone:'America/Chicago'},end:{dateTime:data.end,timeZone:'America/Chicago'}})});if(!r.ok){const b=await r.text();console.error(`Calendar [${r.status}] ${b}`);throw new Error(`Calendar [${r.status}]: ${b}`);}return {ok:true};
});
export const getWeather=createServerFn({method:'GET'}).handler(async()=>{try{const params=new URLSearchParams({...Object.fromEntries(Object.entries(WEATHER_LOCATION).map(([k,v])=>[k,String(v)])),current:'temperature_2m,weather_code,wind_speed_10m',daily:'temperature_2m_max,temperature_2m_min',wind_speed_unit:'mph',timezone:'America/Chicago',forecast_days:'1'});const r=await fetch(`https://api.open-meteo.com/v1/forecast?${params}`);if(!r.ok)return null;const d=await r.json();return {temperature:d.current.temperature_2m,code:d.current.weather_code,high:d.daily.temperature_2m_max[0],low:d.daily.temperature_2m_min[0],time:d.current.time};}catch{return null;}});
export const pairPC=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).handler(async({context})=>{const {data:owner}=await context.supabase.rpc('has_role',{_user_id:context.userId,_role:'owner'});if(!owner)throw new Error('Owner access required');const bytes=crypto.getRandomValues(new Uint8Array(32));const token=Array.from(bytes,x=>x.toString(16).padStart(2,'0')).join('');const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token))),x=>x.toString(16).padStart(2,'0')).join('');const {supabaseAdmin}=await import('@/integrations/supabase/client.server');const r=await supabaseAdmin.from('pc_connections').upsert({user_id:context.userId,token_hash:hash,readings:{},updated_at:null});if(r.error)throw new Error(r.error.message);return {token};});
