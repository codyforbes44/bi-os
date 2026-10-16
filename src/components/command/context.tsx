import { createContext,useContext,useState,useEffect,type ReactNode } from 'react';
import { useQuery,useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { readCommand,saveEntry,deleteEntry,getWeather } from '@/lib/command/services.functions';
import { toast } from 'sonner';
import { normalizeSettings } from '@/lib/command/settings';
export type Entry={id:string;kind:string;title:string;payload:Record<string,any>;created_at:string};
const CommandContext=createContext<any>(null);
export function CommandProvider({children}:{children:ReactNode}){
 const [session,setSession]=useState<Session|null>(null);const [ready,setReady]=useState(false); const [now,setNow]=useState<Date|null>(null);
 const [video,setVideo]=useState<string|null>(null);const [playlist,setPlaylist]=useState<{id:string;name:string}|null>(null);const [loginRequested,setLoginRequested]=useState(false);const [focus,setFocus]=useState(25*60);const [running,setRunning]=useState(false);
 const queryClient=useQueryClient();const read=useServerFn(readCommand);const save=useServerFn(saveEntry);const remove=useServerFn(deleteEntry);
 useEffect(()=>{supabase.auth.getSession().then(({data})=>{setSession(data.session);setReady(true);});const {data}=supabase.auth.onAuthStateChange((event,s)=>{if(['SIGNED_IN','SIGNED_OUT','USER_UPDATED'].includes(event)){setSession(s);if(event==='SIGNED_OUT')queryClient.removeQueries({queryKey:['command']});else queryClient.invalidateQueries({queryKey:['command']});}});const id=setInterval(()=>setNow(new Date()),1000);setNow(new Date());return()=>{data.subscription.unsubscribe();clearInterval(id);};},[queryClient]);
 const query=useQuery({queryKey:['command',session?.user.id],queryFn:()=>read(),enabled:!!session,refetchInterval:60000,retry:false});
 const entries=(query.data?.entries||[]) as Entry[];
 const settings=normalizeSettings(entries.find(e=>e.kind==='settings')?.payload);
 const weatherFn=useServerFn(getWeather);
 const weather=useQuery({queryKey:['weather',settings.location,settings.temperatureUnit],queryFn:()=>weatherFn({data:{location:settings.location,temperatureUnit:settings.temperatureUnit}}),staleTime:600000,retry:false});
 const refresh=()=>queryClient.invalidateQueries({queryKey:['command']});
 const persist=async(kind:string,title:string,payload:Record<string,any>={},id?:string)=>{if(!session){toast.error('Sign in to save your information');return null;}try{const entry=await save({data:{kind:kind as any,title,payload,id}});await refresh();return entry;}catch(e){toast.error(e instanceof Error?e.message:'Could not save');return null;}};
 useEffect(()=>{if(!running)return;const id=setInterval(()=>setFocus((value)=>Math.max(0,value-1)),1000);return()=>clearInterval(id);},[running]);
 useEffect(()=>{if(focus===0&&running){setRunning(false);void persist('focus','Focus session',{minutes:25,completed:true});toast.success('Focus session complete');}},[focus,running]);

 return <CommandContext.Provider value={{session,ready,now,data:query.data,loading:query.isFetching,error:query.error,entries,weather:weather.data,refresh,persist,remove:async(id:string)=>{try{await remove({data:{id}});await refresh();}catch(e){toast.error(String(e));}},video,setVideo:(id:string|null)=>{setPlaylist(null);setVideo(id);},playlist,playPlaylist:(id:string,name:string)=>{setVideo(null);setPlaylist({id,name});},loginRequested,setLoginRequested,timeZone:settings.location.timeZone,temperatureSymbol:settings.temperatureUnit==='celsius'?'C':'F',focus,setFocus,running,setRunning,settings}}>{children}</CommandContext.Provider>;
}
export const useCommand=()=>useContext(CommandContext);
