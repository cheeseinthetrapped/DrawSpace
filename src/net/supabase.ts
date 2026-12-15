// Real online rooms. The room creator's browser is the host and runs the state machine; peers send intents over Supabase Realtime Broadcast.
import {createClient,RealtimeChannel,SupabaseClient} from '@supabase/supabase-js'
import {Intent,Listener,Mode,NetService,Player,RoomInfo,RoomState} from '../model'
import {apply,blank,tick} from './machine'
export const url=import.meta.env.VITE_SUPABASE_URL as string|undefined
export const key=import.meta.env.VITE_SUPABASE_ANON_KEY as string|undefined
const code5=()=>Array.from({length:5},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random()*32)]).join('')
export class SupabaseNet implements NetService{
 online=true;me:Player|null=null;private s:RoomState|null=null;private host=false;private ch:RealtimeChannel|null=null;private fs=new Set<Listener>();private imgs=new Map<string,string>();private sentKey='';private sb:SupabaseClient
 constructor(u:string,k:string){this.sb=createClient(u,k)
  setInterval(()=>{if(this.host&&this.s&&tick(this.s,Date.now()))this.push()},1000)
  setInterval(()=>{if(this.host&&this.s)void this.sb.from('rooms').update({players:this.s.players.length,updated_at:new Date().toISOString()}).eq('code',this.s.code)},20000)
  addEventListener('pagehide',()=>this.leave())}
 private async uid(){const g=await this.sb.auth.getSession();if(g.data.session)return g.data.session.user.id;const r=await this.sb.auth.signInAnonymously();if(r.error||!r.data.user)throw new Error('Anonymous sign-in failed. Enable it under Authentication in Supabase.');return r.data.user.id}
 async list():Promise<RoomInfo[]>{const{data,error}=await this.sb.from('rooms').select('code,name,mode,players').eq('pub',true).gt('updated_at',new Date(Date.now()-90000).toISOString()).order('updated_at',{ascending:false}).limit(20);if(error)throw new Error(error.message);return data as RoomInfo[]}
 async create(o:{name:string;pub:boolean;mode:Mode;me:Player}){const id=await this.uid(),code=code5();this.leave();this.me={...o.me,id};const{error}=await this.sb.from('rooms').insert({code,name:o.name,mode:o.mode.k,pub:o.pub,players:1});if(error)throw new Error(error.message)
  this.s=blank(code,o.name,o.pub,o.mode,this.me);this.host=true;this.open(code);this.emit();return code}
 async join(code:string,me:Player){this.leave();this.me={...me,id:await this.uid()};this.host=false;this.s=null
  await new Promise<void>((res,rej)=>{const off=this.subscribe(s=>{if(s){off();clearTimeout(t);res()}}),t=window.setTimeout(()=>{off();this.leave();rej(new Error('Room not found, full, or its host is offline.'))},5000);this.open(code.trim().toUpperCase())})}
 subscribe(f:Listener){this.fs.add(f);return()=>{this.fs.delete(f)}}
 private emit(){const v=this.s?structuredClone(this.s):null;this.fs.forEach(f=>f(v))}
 private take(s:RoomState){s.subs.forEach(x=>{const k=x.playerId+s.round;if(x.img)this.imgs.set(k,x.img);else x.img=this.imgs.get(k)||''});this.s=s;this.emit()}
 private push(){const s=this.s!,k=s.code+s.round,first=(s.phase=='vote'||s.phase=='results')&&this.sentKey!=k;if(first)this.sentKey=k
  void this.ch?.send({type:'broadcast',event:'state',payload:{s:{...s,subs:s.subs.map(x=>({playerId:x.playerId,img:first?x.img:''}))}}});this.emit()}
 private open(code:string){const ch=this.ch=this.sb.channel('room:'+code)
  ch.on('broadcast',{event:'intent'},({payload}:any)=>{if(this.host&&this.s){apply(this.s,payload.i,payload.from);this.push()}})
   .on('broadcast',{event:'state'},({payload}:any)=>{if(!this.host)this.take(payload.s)})
   .on('broadcast',{event:'closed'},()=>{if(!this.host){this.s=null;this.emit()}})
   .subscribe(st=>{if(st=='SUBSCRIBED'&&!this.host)this.dispatch({k:'join',p:this.me!})})}
 private dispatch(i:Intent){void this.ch?.send({type:'broadcast',event:'intent',payload:{from:this.me!.id,i}})}
 send(i:Intent){if(this.host&&this.s){apply(this.s,i,this.me!.id);this.push()}else this.dispatch(i)}
 leave(){if(!this.ch)return;if(this.host&&this.s){void this.ch.send({type:'broadcast',event:'closed',payload:{}});void this.sb.from('rooms').delete().eq('code',this.s.code)}else this.dispatch({k:'leave'})
  void this.sb.removeChannel(this.ch);this.ch=null;this.s=null;this.host=false;this.emit()}}
