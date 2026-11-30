import { queryOptions } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { Database } from '@/integrations/supabase/types';
export type Profile = Database['public']['Tables']['profiles']['Row'];
export type Message = Database['public']['Tables']['messages']['Row'];
export type Connection = Database['public']['Tables']['connections']['Row'];
export type VaultEntry = Omit<Database['public']['Functions']['list_vault']['Returns'][number], 'media_path' | 'unlock_at'> & { media_path: string | null; unlock_at: string | null };
export type Memory = Database['public']['Tables']['shared_memories']['Row'];
export const workspaceQuery = queryOptions({queryKey:['workspace'],queryFn:async()=>{
 const {data:{user},error:authError}=await supabase.auth.getUser(); if(authError||!user) throw new Error('Please sign in again.');
 const [profiles,connections,vault,messages,reads]=await Promise.all([
 supabase.from('profiles').select('*'),supabase.from('connections').select('*').order('created_at',{ascending:false}),supabase.rpc('list_vault'),supabase.from('messages').select('*').order('created_at',{ascending:false}).limit(500),supabase.from('chat_reads').select('*')
 ]);
 for(const result of [profiles,connections,vault,messages,reads]) if(result.error) throw result.error;
 return {userId:user.id,profiles:profiles.data??[],connections:connections.data??[],vault:vault.data??[],messages:messages.data??[],reads:reads.data??[]};
}});
export async function uploadMedia(file: Blob, userId: string, extension='jpg') {
 if(file.size>20*1024*1024) throw new Error('Choose a file smaller than 20 MB.');
 const path=`${userId}/${crypto.randomUUID()}.${extension}`;
 const {error}=await supabase.storage.from('private-media').upload(path,file,{contentType:file.type});if(error) throw error;return path;
}
export async function signedMedia(path:string) {const {data,error}=await supabase.storage.from('private-media').createSignedUrl(path,600);if(error) throw error;return data.signedUrl;}
export const pageHead=(title:string,description:string)=>({meta:[{title:`${title} · 7Mins`},{name:'description',content:description},{property:'og:title',content:`${title} · 7Mins`},{property:'og:description',content:description},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]});
