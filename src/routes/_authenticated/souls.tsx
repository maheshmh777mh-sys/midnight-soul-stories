import { createFileRoute } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { Workspace } from '@/components/seven/workspace';
import { ProfileSetup } from '@/components/seven/profile-setup';
import { workspaceQuery,pageHead } from '@/lib/seven-data';
export const Route=createFileRoute('/_authenticated/souls')({head:()=>pageHead('Your Soul Chats','Your private connections, voice whispers, personal vault and time capsules.'),loader:({context})=>context.queryClient.ensureQueryData(workspaceQuery),component:Souls});
function Souls(){const {data}=useSuspenseQuery(workspaceQuery);const profile=data.profiles.find(p=>p.id===data.userId);return profile?.soul_code?<Workspace data={data}/>:<ProfileSetup/>;}
