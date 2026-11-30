import { createFileRoute,useNavigate } from '@tanstack/react-router';
import { useEffect } from 'react';
import { Workspace } from '@/components/seven/workspace';
import { supabase } from '@/integrations/supabase/client';
import { pageHead } from '@/lib/seven-data';
export const Route=createFileRoute('/')({head:()=>pageHead('Soul Chats','A little private world for your souls. Permanent chats, voice whispers and memories worth keeping.'),component:Index});
function Index(){const navigate=useNavigate();useEffect(()=>{supabase.auth.getUser().then(({data})=>{if(data.user)void navigate({to:'/souls',replace:true})})},[navigate]);return <Workspace demo/>;}
