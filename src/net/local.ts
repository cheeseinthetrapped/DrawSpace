// Offline demo: the same state machine, with simulated bot players. Never talks to a server.
import {Intent,Listener,MODES,Mode,NetService,Player,RoomInfo,RoomState} from '../model'
import {apply,blank,tick} from './machine';import {botArt} from './botArt'
const BOTS:Player[]=[{id:'b1',name:'Mochi',hue:340,face:0,hat:'🎀'},{id:'b2',name:'PixelPal',hue:190,face:2,hat:''},{id:'b3',name:'Scribbles',hue:45,face:1,hat:'🎩'},{id:'b4',name:'Noodle',hue:130,face:3,hat:''},{id:'b5',name:'Zap',hue:20,face:0,hat:'🧢'}].map(b=>({...b,ready:false,bot:true}))
const ROOMS=[{code:'MOCHI',name:"Mochi's Doodle Den",mode:MODES[0],host:0,n:3},{code:'ZAPZAP',name:'Speed Scribbles',mode:MODES[1],host:4,n:2},{code:'NOODL',name:'Chill Corner',mode:MODES[2],host:3,n:4}]
export class LocalNet implements NetService{
 online=false;me:Player|null=null;private s:RoomState|null=null;private fs=new Set<Listener>();private key='';private starting=false;private timers:number[]=[]
 constructor(){setInterval(()=>{if(this.s&&tick(this.s,Date.now()))this.changed()},1000)}
 async list():Promise<RoomInfo[]>{return ROOMS.map(r=>({code:r.code,name:r.name,mode:r.mode.k,players:r.n+1}))}
 private open(code:string,name:string,pub:boolean,mode:Mode,host:Player,me:Player,others:Player[]){this.leave();this.me=me;const s=this.s=blank(code,name,pub,mode,host);[me,...others].filter(p=>p.id!=host.id).forEach(p=>apply(s,{k:'join',p},p.id));this.key='';this.changed()}
 async create(o:{name:string;pub:boolean;mode:Mode;me:Player}){const me={...o.me,id:'me'},code=Math.random().toString(36).slice(2,7).toUpperCase();this.open(code,o.name,o.pub,o.mode,me,me,BOTS.slice().sort(()=>Math.random()-.5).slice(0,3));return code}
 async join(code:string,me:Player){const r=ROOMS.find(x=>x.code==code.trim().toUpperCase());if(!r)throw new Error('No room with that code in the offline demo.');const host=BOTS[r.host];this.open(r.code,r.name,true,r.mode,host,{...me,id:'me'},BOTS.filter(b=>b.id!=host.id).slice(0,r.n-1))}
 subscribe(f:Listener){this.fs.add(f);return()=>{this.fs.delete(f)}}
 leave(){this.timers.forEach(clearTimeout);this.timers=[];if(this.s){this.s=null;this.changed()}}
 send(i:Intent){this.run(i,this.me!.id)}
 private sched(f:()=>void,ms:number){this.timers.push(window.setTimeout(()=>{if(this.s)f()},ms))}
 private run(i:Intent,from:string){if(!this.s)return;apply(this.s,i,from);const host=this.s.players.find(p=>p.owner);
  if(host?.bot&&this.s.phase=='lobby'&&this.s.players.every(p=>p.ready)&&this.s.players.length>1&&!this.starting){this.starting=true;this.sched(()=>{this.starting=false;this.run({k:'start'},host.id)},1500)}
  this.changed()}
 private changed(){this.plan();const v=this.s?structuredClone(this.s):null;this.fs.forEach(f=>f(v))}
 private plan(){const s=this.s;if(!s)return;const k=s.phase+s.round;if(k==this.key)return;this.key=k;const bots=s.players.filter(p=>p.bot)
  if(s.phase=='lobby')bots.forEach(b=>!b.ready&&this.sched(()=>this.run({k:'ready'},b.id),1500+Math.random()*3500))
  if(s.phase=='round'){const subj=s.players.find(p=>p.id==s.subjectId)!;bots.forEach(b=>this.sched(()=>this.run({k:'submit',img:botArt(b,subj)},b.id),s.mode.t*1000*(.2+Math.random()*.5)))}
  if(s.phase=='vote')bots.forEach(b=>this.sched(()=>{const o=this.s!.subs.filter(x=>x.playerId!=b.id);if(o.length)this.run({k:'vote',to:o[Math.floor(Math.random()*o.length)].playerId},b.id)},1500+Math.random()*3000))
  const hb=bots.find(b=>b.owner);if(s.phase=='results'&&hb)this.sched(()=>this.run({k:'next'},hb.id),8000)}}
