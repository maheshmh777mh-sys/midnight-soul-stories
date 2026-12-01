export const validSoulCode = (code: string) => /^\d{4}[A-Z]{3}$/.test(code);
export const validPin = (pin: string) => /^\d{4}$/.test(pin);
export const capsuleLocked = (date: string | null, now = Date.now()) => date !== null && new Date(date).getTime() > now;
export const canDeleteMessage = (senderId: string, userId: string) => senderId === userId;
export function canViewStory(ownerId:string,viewerId:string,connected:boolean,hiddenIds:readonly string[]) {
 return ownerId===viewerId || (connected && !hiddenIds.includes(viewerId));
}
export const canSeeStoryViewers=(ownerId:string,userId:string)=>ownerId===userId;
export interface StoryPhotoTransform {x:number;y:number;scale:number}
export interface StoryOverlayTransform {x:number;y:number;scale:number;rotation:number}
export interface StoryLayout {photo:StoryPhotoTransform;caption:StoryOverlayTransform;lyric:StoryOverlayTransform;sticker:StoryOverlayTransform;stickerText:string|null}
export const createStoryLayout=():StoryLayout=>({photo:{x:0,y:0,scale:1},caption:{x:50,y:86,scale:1,rotation:0},lyric:{x:50,y:66,scale:1,rotation:0},sticker:{x:50,y:30,scale:1,rotation:0},stickerText:null});
const clamp=(value:number,min:number,max:number)=>Math.min(max,Math.max(min,value));
const numberOr=(value:unknown,fallback:number)=>typeof value==='number'&&Number.isFinite(value)?value:fallback;
function overlay(value:unknown,fallback:StoryOverlayTransform):StoryOverlayTransform {
 const v=value&&typeof value==='object'?value as Record<string,unknown>:{};
 return {x:clamp(numberOr(v['x'],fallback.x),0,100),y:clamp(numberOr(v['y'],fallback.y),0,100),scale:clamp(numberOr(v['scale'],fallback.scale),.5,4),rotation:clamp(numberOr(v['rotation'],fallback.rotation),-180,180)};
}
export function parseStoryLayout(value:unknown):StoryLayout {
 const fallback=createStoryLayout();
 const v=value&&typeof value==='object'?value as Record<string,unknown>:{};
 const photo=v['photo']&&typeof v['photo']==='object'?v['photo'] as Record<string,unknown>:{};
 return {photo:{x:clamp(numberOr(photo['x'],0),-4,4),y:clamp(numberOr(photo['y'],0),-4,4),scale:clamp(numberOr(photo['scale'],1),1,4)},caption:overlay(v['caption'],fallback.caption),lyric:overlay(v['lyric'],fallback.lyric),sticker:overlay(v['sticker'],fallback.sticker),stickerText:typeof v['stickerText']==='string'?v['stickerText'].slice(0,80):null};
}
