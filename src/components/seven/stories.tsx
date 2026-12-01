import { useEffect,useRef,useState } from 'react';
import { useQuery,useQueryClient } from '@tanstack/react-query';
import { Plus,Settings2,ArrowLeft,ArrowRight,Trash2,ImagePlus,Type,EyeOff,Check,Video,Eye,Sticker,ChevronUp } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Avatar,Modal,Media,moodAura } from './primitives';
import { supabase } from '@/integrations/supabase/client';
import { signedMedia,uploadMedia,type Profile } from '@/lib/seven-data';
import type { Soul } from './chat';
import { TrackPicker,VinylPlayer,StoryVideo,asTrack,type SoulTrack } from './soundtrack';
import { DraggableStoryOverlay,StoryOverlayControls,StoryOverlayView,StoryPhotoEditor } from './story-editor';
import { canSeeStoryViewers,canViewStory,createStoryLayout,parseStoryLayout,type StoryLayout,type StoryOverlayTransform } from '@/lib/seven-rules';
import type { Database,Json } from '@/integrations/supabase/types';

type Story=Database['public']['Tables']['stories']['Row'];
type OverlayKind='caption'|'lyric'|'sticker';
const asLayoutJson=(layout:StoryLayout)=>layout as unknown as Json;
const previewStories:Story[]=[
 {id:'s1',owner_id:'aanya',body:'Some people feel like a soft place to land. 🌙',media_path:null,media_kind:'photo',track:null,lyric:null,layout:asLayoutJson(createStoryLayout()),created_at:'2026-11-30T11:00:00Z',expires_at:'2026-12-01T11:00:00Z'},
 {id:'s2',owner_id:'aryan',body:'Same sky. Same stars. Different windows. ✨',media_path:null,media_kind:'photo',track:null,lyric:null,layout:asLayoutJson(createStoryLayout()),created_at:'2026-11-30T11:00:00Z',expires_at:'2026-12-01T11:00:00Z'}
];

export function Stories({souls,profile,demo=false}:{souls:Soul[];profile:Profile;demo?:boolean}){
 const queryClient=useQueryClient();
 const [modal,setModal]=useState<'post'|'settings'|null>(null);
 const [viewer,setViewer]=useState<string|null>(null);
 const [viewersOpen,setViewersOpen]=useState(false);
 const [index,setIndex]=useState(0);
 const [body,setBody]=useState('');
 const [mode,setMode]=useState<'text'|'photo'|'video'>('text');
 const [file,setFile]=useState<File|null>(null);
 const [mediaUrl,setMediaUrl]=useState('');
 const [hidden,setHidden]=useState<string[]>([]);
 const [busy,setBusy]=useState(false);
 const [track,setTrack]=useState<SoulTrack|null>(null);
 const [lyric,setLyric]=useState('');
 const [layout,setLayout]=useState<StoryLayout>(createStoryLayout);
 const [selectedOverlay,setSelectedOverlay]=useState<OverlayKind|null>(null);
 const [previewLocal,setPreviewLocal]=useState(previewStories);
 const swipeStart=useRef<number|null>(null);

 const storiesQuery=useQuery({queryKey:['stories'],enabled:!demo,refetchInterval:15000,queryFn:async()=>{const {data,error}=await supabase.from('stories').select('*').order('created_at');if(error)throw error;return data??[]}});
 const settings=useQuery({queryKey:['story-settings',profile.id],enabled:!demo,queryFn:async()=>{const {data,error}=await supabase.from('story_settings').select('hidden_friend_ids').eq('owner_id',profile.id).maybeSingle();if(error)throw error;return data?.hidden_friend_ids??[]}});
 useEffect(()=>{if(settings.data)setHidden(settings.data)},[settings.data]);
 useEffect(()=>{if(!file){setMediaUrl('');return}const url=URL.createObjectURL(file);setMediaUrl(url);return()=>URL.revokeObjectURL(url)},[file]);

 const stories=demo?previewLocal.filter(s=>canViewStory(s.owner_id,profile.id,souls.some(friend=>friend.id===s.owner_id),[])):storiesQuery.data??[];
 const viewing=stories.filter(s=>s.owner_id===viewer);
 const active=viewing[index];
 const activeId=active?.id;
 const activeOwner=active?.owner_id;
 const viewerSoul=viewer===profile.id?null:souls.find(s=>s.id===viewer);
 const hasOwn=stories.some(s=>s.owner_id===profile.id);
 const activeLayout=parseStoryLayout(active?.layout);

 const viewersQuery=useQuery({queryKey:['story-viewers',activeId],enabled:!demo&&!!activeId&&activeOwner===profile.id,refetchInterval:10000,queryFn:async()=>{
  if(!activeId)return [];
  const {data:views,error}=await supabase.from('story_views').select('*').eq('story_id',activeId).order('viewed_at',{ascending:false});
  if(error)throw error;
  const ids=(views??[]).map(view=>view.viewer_id);
  if(!ids.length)return [];
  const {data:viewerProfiles,error:profilesError}=await supabase.from('profiles').select('id,display_name,avatar_path,mood').in('id',ids);
  if(profilesError)throw profilesError;
  return (views??[]).map(view=>({...view,profile:(viewerProfiles??[]).find(person=>person.id===view.viewer_id)}));
 }});
 const storyViewers=demo?[]:viewersQuery.data??[];

 useEffect(()=>{
  if(demo||!activeId||!activeOwner||activeOwner===profile.id)return;
  void supabase.rpc('mark_story_viewed',{story:activeId}).then(({error})=>{if(error)toast.error('This view couldn’t be counted.')});
 },[activeId,activeOwner,demo,profile.id]);

 function toggle(id:string){setHidden(current=>current.includes(id)?current.filter(x=>x!==id):[...current,id])}
 function openViewer(owner:string){setViewer(owner);setIndex(0);setViewersOpen(false)}
 function closeViewer(){setViewer(null);setIndex(0);setViewersOpen(false)}
 function changeMode(next:'text'|'photo'|'video'){setMode(next);setFile(null);setLayout(createStoryLayout());setSelectedOverlay(null)}
 function chooseFile(next:File|null){setFile(next);setLayout(createStoryLayout());setSelectedOverlay(null)}
 function updateOverlay(kind:OverlayKind,value:StoryOverlayTransform){setLayout(current=>({...current,[kind]:value}))}
 function resetOverlay(kind:OverlayKind){const defaults=createStoryLayout();setLayout(current=>({...current,[kind]:defaults[kind]}))}
 function addSticker(){setLayout(current=>({...current,stickerText:current.stickerText??'Little moments worth sharing ✨'}));setSelectedOverlay('sticker')}
 const selectedText=selectedOverlay==='caption'?body.trim():selectedOverlay==='lyric'?lyric.trim():selectedOverlay==='sticker'?layout.stickerText:null;

 async function savePrivacy(){if(demo)return;const {error}=await supabase.from('story_settings').upsert({owner_id:profile.id,hidden_friend_ids:hidden});if(error)throw error;await queryClient.invalidateQueries({queryKey:['story-settings',profile.id]})}
 async function post(e:React.FormEvent){
  e.preventDefault();
  if((mode==='text'&&!body.trim())||(mode!=='text'&&!file))return void toast.error(mode==='text'?'Write a little something.':`Choose a ${mode} first.`);
  setBusy(true);
  try{
   await savePrivacy();
   if(demo){
    if(file)return void toast('Sign in to share photo and video stories.');
    setPreviewLocal(current=>[...current,{id:crypto.randomUUID(),owner_id:profile.id,body:body.trim(),media_path:null,media_kind:'photo',track:null,lyric:null,layout:asLayoutJson(layout),created_at:new Date().toISOString(),expires_at:new Date(Date.now()+86400000).toISOString()}]);
   }else{
    const media_path=mode!=='text'&&file?await uploadMedia(file,profile.id,mode==='video'?(file.name.split('.').pop()||'mp4').toLowerCase():'jpg'):null;
    const {error}=await supabase.from('stories').insert({owner_id:profile.id,body:body.trim(),media_path,media_kind:mode==='video'?'video':'photo',track:mode!=='text'&&track?{...track}:null,lyric:mode!=='text'&&track&&lyric.trim()?lyric.trim():null,layout:asLayoutJson(layout)});
    if(error)throw error;
    await queryClient.invalidateQueries({queryKey:['stories']});
   }
   setBody('');setFile(null);setTrack(null);setLyric('');setLayout(createStoryLayout());setSelectedOverlay(null);setModal(null);
   toast.success(demo?'Story added to preview.':'Your story is shared for 24 hours.');
  }catch{toast.error('Could not post your story. Please try again.')}finally{setBusy(false)}
 }
 async function saveSettings(){setBusy(true);try{await savePrivacy();setModal(null);toast.success(demo?'Preview privacy updated.':'Story privacy saved.')}catch{toast.error('Could not save Story Settings.')}finally{setBusy(false)}}
 async function remove(){
  if(!active||active.owner_id!==profile.id)return;
  if(!window.confirm('Delete this story?'))return;
  if(demo)setPreviewLocal(current=>current.filter(story=>story.id!==active.id));
  else{const {error}=await supabase.from('stories').delete().eq('id',active.id);if(error)return void toast.error('Could not delete story.');if(active.media_path)await supabase.storage.from('private-media').remove([active.media_path]);await storiesQuery.refetch()}
  closeViewer();
 }

 const hideSelector=<fieldset className="story-privacy"><legend><EyeOff size={14}/>Hide Story From</legend>{souls.length?souls.map(s=><label key={s.id} className="hide-friend"><Avatar small name={s.name} path={s.path??null} {...(s.portrait!==undefined?{portrait:s.portrait}:{})} aura={moodAura(s.mood)}/><span>{s.name}<small>{s.code}</small></span><input type="checkbox" checked={hidden.includes(s.id)} onChange={()=>toggle(s.id)} aria-label={`Hide stories from ${s.name}`}/></label>):<p className="field-note">Your connected friends will appear here.</p>}</fieldset>;

 return <>
  <div className="stories-toolbar"><span>LITTLE MOMENTS</span><Button variant="ghost" className="icon-control" aria-label="Story Settings" title="Story Settings" onClick={()=>setModal('settings')}><Settings2/></Button></div>
  <div className="soul-rail story-rail"><div className="soul-rail-item"><Button variant="ghost" className={`rail-avatar story-ring ${hasOwn?'story-active':'story-own'}`} aria-label="Add your story" onClick={()=>setModal('post')}><Avatar name={profile.display_name} path={profile.avatar_path} aura={moodAura(profile.mood)}/><span className="story-plus"><Plus size={12}/></span></Button><span>+ Your Story</span>{hasOwn&&<Button variant="link" className="view-own" onClick={()=>openViewer(profile.id)}>View</Button>}</div>{souls.map(s=>{const hasStory=stories.some(story=>story.owner_id===s.id);return <div key={s.id} className="soul-rail-item"><Button variant="ghost" className={`rail-avatar story-ring ${hasStory?'story-active':'story-inactive'}`} aria-label={hasStory?`View ${s.name}'s story`:`${s.name} has no active stories`} onClick={()=>{if(hasStory)openViewer(s.id);else toast(`${s.name} hasn’t shared a story yet.`)}}><Avatar name={s.name} path={s.path??null} {...(s.portrait!==undefined?{portrait:s.portrait}:{})} aura={moodAura(s.mood)}/></Button><span>{s.name}</span></div>})}</div>
  {storiesQuery.isError&&<p className="field-note mb-4">Stories couldn’t load. Try again when connected.</p>}

  {modal==='post'&&<Modal title="Your little moment" close={()=>setModal(null)}>
   <div className="story-modes"><Button variant={mode==='text'?'secondary':'ghost'} onClick={()=>changeMode('text')}><Type/>Text</Button><Button variant={mode==='photo'?'secondary':'ghost'} onClick={()=>changeMode('photo')}><ImagePlus/>Photo</Button><Button variant={mode==='video'?'secondary':'ghost'} onClick={()=>changeMode('video')}><Video/>Video</Button></div>
   <form onSubmit={post}>
    {mode!=='text'&&<div className="field"><label htmlFor="story-photo">{mode==='video'?'Story video':'Story photo'}</label><input key={mode} id="story-photo" type="file" accept={mode==='video'?'video/*':'image/*'} onChange={e=>chooseFile(e.target.files?.[0]??null)}/></div>}
    {mode!=='text'&&mediaUrl&&<>
     <div className="story-view story-editor-canvas mt-3">
      {mode==='video'?<StoryVideo url={mediaUrl}/>:<StoryPhotoEditor url={mediaUrl} value={layout.photo} onChange={photo=>setLayout(current=>({...current,photo}))}/>}
      {track&&<VinylPlayer track={track} aura={moodAura(profile.mood)}/>}
      {body.trim()&&<DraggableStoryOverlay kind="caption" text={body.trim()} value={layout.caption} selected={selectedOverlay==='caption'} onSelect={()=>setSelectedOverlay('caption')} onChange={value=>updateOverlay('caption',value)}/>}
      {track&&lyric.trim()&&<DraggableStoryOverlay kind="lyric" text={lyric.trim()} value={layout.lyric} selected={selectedOverlay==='lyric'} onSelect={()=>setSelectedOverlay('lyric')} onChange={value=>updateOverlay('lyric',value)}/>}
      {layout.stickerText&&<DraggableStoryOverlay kind="sticker" text={layout.stickerText} value={layout.sticker} selected={selectedOverlay==='sticker'} onSelect={()=>setSelectedOverlay('sticker')} onChange={value=>updateOverlay('sticker',value)}/>}
     </div>
     <p className="field-note mt-2">{mode==='photo'?'Pinch to zoom and drag the photo. ':''}Tap any text, then drag or pinch it to move, resize and rotate.</p>
     {selectedOverlay&&selectedText&&<StoryOverlayControls name={selectedOverlay==='caption'?'Caption':selectedOverlay==='lyric'?'Floating lyric':'Sticker'} value={layout[selectedOverlay]} onChange={value=>updateOverlay(selectedOverlay,value)} onReset={()=>resetOverlay(selectedOverlay)} {...(selectedOverlay==='sticker'?{onRemove:()=>{setLayout(current=>({...current,stickerText:null}));setSelectedOverlay(null)}}:{})}/>}
    </>}
    {mode!=='text'&&<TrackPicker value={track} onChange={setTrack}/>}
    {mode!=='text'&&track&&<div className="field"><label htmlFor="story-lyric">Floating lyric (optional)</label><input id="story-lyric" maxLength={140} value={lyric} onChange={e=>{setLyric(e.target.value);setSelectedOverlay('lyric')}} placeholder="A line that feels like you…"/></div>}
    <div className="field"><label htmlFor="story-text">{mode==='text'?'What’s on your soul?':'A little caption (optional)'}</label><textarea id="story-text" maxLength={2000} required={mode==='text'} value={body} onChange={e=>{setBody(e.target.value);if(mode!=='text')setSelectedOverlay('caption')}} placeholder="A little moment worth sharing…"/></div>
    {mode!=='text'&&<div className="sticker-tools"><Button type="button" variant="outline" size="sm" onClick={addSticker}><Sticker/>{layout.stickerText?'Select sticker':'Add little moments sticker'}</Button>{layout.stickerText!==null&&<input aria-label="Sticker text" maxLength={80} value={layout.stickerText} onChange={e=>{setLayout(current=>({...current,stickerText:e.target.value}));setSelectedOverlay('sticker')}} placeholder="Little moments worth sharing"/>}</div>}
    {hideSelector}
    <Button className="full-button mt-5" disabled={busy}><Plus/>{busy?'Sharing…':demo?'Post preview story':'Share story'}</Button><p className="field-note text-center mt-3">Visible for 24 hours · only to your chosen souls</p>
   </form>
  </Modal>}

  {modal==='settings'&&<Modal title="Story Settings" close={()=>setModal(null)}>{hideSelector}<Button className="full-button mt-5" disabled={busy} onClick={saveSettings}><Check/>{busy?'Saving…':'Save story privacy'}</Button></Modal>}

  {viewer&&active&&!viewersOpen&&<Modal title={viewer===profile.id?'Your Story':`${viewerSoul?.name??'A soul'}’s Story`} close={closeViewer}>
   <div className="story-progress">{viewing.map((s,i)=><span key={s.id} className={i<=index?'seen':''}/>)}</div>
   <div className="story-view story-playback" onPointerDown={e=>{if(canSeeStoryViewers(active.owner_id,profile.id))swipeStart.current=e.clientY}} onPointerUp={e=>{if(swipeStart.current!==null&&swipeStart.current-e.clientY>60)setViewersOpen(true);swipeStart.current=null}}>
    {active.media_path?active.media_kind==='video'?<SignedVideo path={active.media_path}/>:<Media path={active.media_path} alt="Story photo" className="story-positioned-photo" style={{transform:`translate(${activeLayout.photo.x*100}%,${activeLayout.photo.y*100}%) scale(${activeLayout.photo.scale})`}}/>:null}
    {(()=>{const t=asTrack(active.track);return t?<VinylPlayer key={active.id} track={t} aura={moodAura(viewer===profile.id?profile.mood:viewerSoul?.mood??'')}/>:null})()}
    {active.lyric&&<StoryOverlayView kind="lyric" text={active.lyric} value={activeLayout.lyric}/>}
    {activeLayout.stickerText&&<StoryOverlayView kind="sticker" text={activeLayout.stickerText} value={activeLayout.sticker}/>}
    {active.body&&(active.media_path?<StoryOverlayView kind="caption" text={active.body} value={activeLayout.caption}/>:<p className="story-text">{active.body}</p>)}
   </div>
   {canSeeStoryViewers(active.owner_id,profile.id)&&<Button variant="ghost" className="story-viewers-button" onClick={()=>setViewersOpen(true)}><Eye/><span>Seen by {storyViewers.length}</span><ChevronUp/></Button>}
   <div className="story-view-controls"><Button variant="ghost" className="icon-control" aria-label="Previous story" disabled={index===0} onClick={()=>setIndex(index-1)}><ArrowLeft/></Button><span>{index+1} / {viewing.length}</span>{active.owner_id===profile.id&&<Button variant="ghost" className="icon-control" aria-label="Delete story" onClick={remove}><Trash2/></Button>}<Button variant="ghost" className="icon-control" aria-label="Next story" disabled={index>=viewing.length-1} onClick={()=>setIndex(index+1)}><ArrowRight/></Button></div>
  </Modal>}

  {viewer&&active&&viewersOpen&&<Modal title={`Seen by · ${storyViewers.length}`} close={()=>setViewersOpen(false)}>
   {viewersQuery.isPending&&!demo&&<p className="field-note">Gathering your little audience…</p>}
   {viewersQuery.isError&&!demo&&<p className="field-note">Viewers couldn’t load. Please try again.</p>}
   <div className="story-viewer-list">{storyViewers.map(view=><div className="request-row" key={view.viewer_id}><Avatar name={view.profile?.display_name??'A soul'} path={view.profile?.avatar_path??null} aura={moodAura(view.profile?.mood??'')} small/><div className="request-details">{view.profile?.display_name??'A soul'}<p>{new Date(view.viewed_at).toLocaleString([],{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})}</p></div></div>)}</div>
   {!storyViewers.length&&!viewersQuery.isPending&&<div className="empty-state"><Eye/><p>No views yet. Your chosen souls will appear here.</p></div>}
  </Modal>}
 </>;
}

function SignedVideo({path}:{path:string}){const [url,setUrl]=useState('');useEffect(()=>{let live=true;signedMedia(path).then(u=>{if(live)setUrl(u)}).catch(()=>{});return()=>{live=false}},[path]);return url?<StoryVideo url={url}/>:<span className="text-muted-foreground text-xs">Loading…</span>}
