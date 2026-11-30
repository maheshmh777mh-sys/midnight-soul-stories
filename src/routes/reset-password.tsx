import { createFileRoute,useNavigate } from '@tanstack/react-router';
import { useState,useEffect } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Brand } from '@/components/seven/primitives';
import { supabase } from '@/integrations/supabase/client';
import { pageHead } from '@/lib/seven-data';
export const Route=createFileRoute('/reset-password')({head:()=>pageHead('Reset your password','Set a new password for your private 7Mins account.'),component:Reset});
function Reset(){const [recovery,setRecovery]=useState(false);const [password,setPassword]=useState('');const [busy,setBusy]=useState(false);const navigate=useNavigate();useEffect(()=>{setRecovery(new URLSearchParams(window.location.hash.slice(1)).get('type')==='recovery')},[]);async function save(e:React.FormEvent){e.preventDefault();if(!recovery)return;setBusy(true);const {error}=await supabase.auth.updateUser({password});setBusy(false);if(error)toast.error(error.message);else{toast.success('Password updated.');await navigate({to:'/souls'})}}return <main className="auth-page"><Brand/><h1>A fresh start.</h1>{recovery?<form onSubmit={save}><div className="field"><label htmlFor="new-password">New password</label><input id="new-password" type="password" required minLength={8} autoComplete="new-password" value={password} onChange={e=>setPassword(e.target.value)}/></div><Button className="full-button" disabled={busy}>{busy?'Saving…':'Save new password'}</Button></form>:<><p className="field-note mt-5">Open the password recovery link from your email to continue.</p><Button variant="outline" className="full-button mt-5" onClick={()=>navigate({to:'/auth'})}>Back to sign in</Button></>}</main>}
