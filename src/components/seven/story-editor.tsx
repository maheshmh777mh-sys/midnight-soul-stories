import { useEffect,useRef,type CSSProperties,type KeyboardEvent,type PointerEvent as ReactPointerEvent } from 'react';
import { RotateCcw,Trash2 } from 'lucide-react';
import { TransformComponent,TransformWrapper } from 'react-zoom-pan-pinch';
import { Button } from '@/components/ui/button';
import type { StoryOverlayTransform,StoryPhotoTransform } from '@/lib/seven-rules';

export function StoryPhotoEditor({url,value,onChange}:{url:string;value:StoryPhotoTransform;onChange:(value:StoryPhotoTransform)=>void}){
 const container=useRef<HTMLDivElement>(null);
 return <div className="story-photo-editor" ref={container}>
  <TransformWrapper key={url} minScale={1} maxScale={4} initialScale={value.scale} centerOnInit limitToBounds doubleClick={{disabled:true}} panning={{velocityDisabled:true}} wheel={{step:.08}} onTransform={(_ref,state)=>{const rect=container.current?.getBoundingClientRect();if(!rect?.width||!rect.height)return;onChange({x:state.positionX/rect.width,y:state.positionY/rect.height,scale:state.scale})}}>
   <TransformComponent wrapperClass="story-photo-transform" contentClass="story-photo-transform-content">
    <img src={url} alt="Pinch to zoom and drag to reposition your story photo" draggable={false}/>
   </TransformComponent>
  </TransformWrapper>
 </div>;
}

export const storyOverlayStyle=(value:StoryOverlayTransform):CSSProperties=>({left:`${value.x}%`,top:`${value.y}%`,transform:`translate(-50%,-50%) rotate(${value.rotation}deg) scale(${value.scale})`});

type Point={x:number;y:number};
type Gesture={initial:StoryOverlayTransform;distance:number;angle:number;midpoint:Point};
const angleBetween=(a:Point,b:Point)=>Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI;
const distanceBetween=(a:Point,b:Point)=>Math.hypot(b.x-a.x,b.y-a.y);
const midpointBetween=(a:Point,b:Point)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2});
const bounded=(value:number,min:number,max:number)=>Math.min(max,Math.max(min,value));
const angleDelta=(value:number)=>((value+540)%360)-180;

export function DraggableStoryOverlay({kind,text,value,selected,onSelect,onChange}:{kind:'caption'|'lyric'|'sticker';text:string;value:StoryOverlayTransform;selected:boolean;onSelect:()=>void;onChange:(value:StoryOverlayTransform)=>void}){
 const pointers=useRef(new Map<number,Point>());
 const gesture=useRef<Gesture|null>(null);
 const latest=useRef(value);
 useEffect(()=>{latest.current=value},[value]);
 function begin(){
  const points=[...pointers.current.values()];
  const first=points[0];const second=points[1];
  if(!first){gesture.current=null;return}
  gesture.current={initial:latest.current,distance:first&&second?distanceBetween(first,second):0,angle:first&&second?angleBetween(first,second):0,midpoint:first&&second?midpointBetween(first,second):first};
 }
 function update(next:StoryOverlayTransform){latest.current=next;onChange(next)}
 function down(e:ReactPointerEvent<HTMLDivElement>){
  e.preventDefault();onSelect();e.currentTarget.setPointerCapture(e.pointerId);pointers.current.set(e.pointerId,{x:e.clientX,y:e.clientY});begin();
 }
 function move(e:ReactPointerEvent<HTMLDivElement>){
  if(!pointers.current.has(e.pointerId))return;
  e.preventDefault();pointers.current.set(e.pointerId,{x:e.clientX,y:e.clientY});
  const start=gesture.current;if(!start)return;
  const rect=e.currentTarget.parentElement?.getBoundingClientRect();if(!rect?.width||!rect.height)return;
  const points=[...pointers.current.values()];const first=points[0];const second=points[1];if(!first)return;
  if(first&&second&&start.distance>0){
   const midpoint=midpointBetween(first,second);
   update({x:bounded(start.initial.x+(midpoint.x-start.midpoint.x)/rect.width*100,0,100),y:bounded(start.initial.y+(midpoint.y-start.midpoint.y)/rect.height*100,0,100),scale:bounded(start.initial.scale*distanceBetween(first,second)/start.distance,.5,4),rotation:bounded(start.initial.rotation+angleDelta(angleBetween(first,second)-start.angle),-180,180)});
  }else{
   update({...start.initial,x:bounded(start.initial.x+(first.x-start.midpoint.x)/rect.width*100,0,100),y:bounded(start.initial.y+(first.y-start.midpoint.y)/rect.height*100,0,100)});
  }
 }
 function up(e:ReactPointerEvent<HTMLDivElement>){pointers.current.delete(e.pointerId);begin()}
 function key(e:KeyboardEvent<HTMLDivElement>){
  const current=latest.current;let next:StoryOverlayTransform|null=null;
  if(e.key==='ArrowLeft')next={...current,x:bounded(current.x-2,0,100)};
  if(e.key==='ArrowRight')next={...current,x:bounded(current.x+2,0,100)};
  if(e.key==='ArrowUp')next={...current,y:bounded(current.y-2,0,100)};
  if(e.key==='ArrowDown')next={...current,y:bounded(current.y+2,0,100)};
  if(e.key==='+'||e.key==='=')next={...current,scale:bounded(current.scale+.1,.5,4)};
  if(e.key==='-')next={...current,scale:bounded(current.scale-.1,.5,4)};
  if(e.key==='[')next={...current,rotation:bounded(current.rotation-5,-180,180)};
  if(e.key===']')next={...current,rotation:bounded(current.rotation+5,-180,180)};
  if(next){e.preventDefault();onSelect();update(next)}
 }
 return <div className={`story-overlay story-${kind} ${selected?'selected':''}`} style={{...storyOverlayStyle(value),zIndex:selected?5:3}} role="button" tabIndex={0} aria-label={`Move ${kind}. Drag to reposition, pinch to resize and rotate.`} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onKeyDown={key}>{text}</div>;
}

export function StoryOverlayView({kind,text,value}:{kind:'caption'|'lyric'|'sticker';text:string;value:StoryOverlayTransform}){
 return <span className={`story-overlay story-${kind}`} style={storyOverlayStyle(value)}>{text}</span>;
}

export function StoryOverlayControls({name,value,onChange,onReset,onRemove}:{name:string;value:StoryOverlayTransform;onChange:(value:StoryOverlayTransform)=>void;onReset:()=>void;onRemove?:()=>void}){
 return <div className="overlay-controls"><p><b>{name}</b><span>Drag · pinch to resize & rotate</span></p><label htmlFor={`${name}-size`}>Size · {Math.round(value.scale*100)}%</label><input id={`${name}-size`} type="range" min={.5} max={4} step={.05} value={value.scale} onChange={e=>onChange({...value,scale:Number(e.target.value)})}/><label htmlFor={`${name}-rotation`}>Rotation · {Math.round(value.rotation)}°</label><input id={`${name}-rotation`} type="range" min={-180} max={180} step={1} value={value.rotation} onChange={e=>onChange({...value,rotation:Number(e.target.value)})}/><div><Button type="button" variant="ghost" size="sm" onClick={onReset}><RotateCcw/>Reset position</Button>{onRemove&&<Button type="button" variant="ghost" size="sm" onClick={onRemove}><Trash2/>Remove sticker</Button>}</div></div>;
}
