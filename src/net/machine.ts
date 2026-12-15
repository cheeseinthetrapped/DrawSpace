// Host-authoritative room state machine. Used in-process by LocalNet and on the host's browser by SupabaseNet.
import {Intent,Mode,Player,RoomState} from '../model'
const BAD=/\b(stupid|idiot|hate|ugly|dumb)\b/gi
export const blank=(code:string,name:string,pub:boolean,mode:Mode,host:Player):RoomState=>({code,name,pub,mode,players:[{...host,owner:true,ready:true}],chat:[],phase:'lobby',round:0,subjectId:'',endsAt:0,subs:[],votes:{},tally:{},winner:''})
const begin=(s:RoomState)=>{s.round++;s.phase='round';s.subjectId=s.players[(s.round-1)%s.players.length].id;s.endsAt=Date.now()+s.mode.t*1000;s.subs=[];s.votes={};s.tally={};s.winner=''}
const toVote=(s:RoomState)=>{s.phase='vote';s.endsAt=Date.now()+40000}
function count(s:RoomState){s.tally={};Object.values(s.votes).forEach(t=>{s.tally[t]=(s.tally[t]||0)+1});const best=Math.max(0,...s.subs.map(x=>s.tally[x.playerId]||0));s.winner=s.subs.find(x=>(s.tally[x.playerId]||0)==best)?.playerId||'';s.phase='results'}
export function apply(s:RoomState,i:Intent,from:string):RoomState{
 const me=s.players.find(p=>p.id==from),host=s.players.find(p=>p.owner)?.id
 if(i.k=='join'){if(!me&&s.players.length<6&&s.phase=='lobby')s.players.push({...i.p,id:from,ready:false,owner:false});return s}
 if(!me)return s
 switch(i.k){
  case 'leave':s.players=s.players.filter(p=>p.id!=from);break
  case 'ready':if(s.phase=='lobby')me.ready=!me.ready;break
  case 'chat':{const t=i.t.trim().slice(0,140).replace(BAD,'###');if(t)s.chat=[...s.chat.slice(-39),{from,t}];break}
  case 'start':if(from==host&&s.phase=='lobby'&&s.players.length>1&&s.players.every(p=>p.ready))begin(s);break
  case 'submit':if(s.phase=='round'&&!s.subs.some(x=>x.playerId==from)){s.subs.push({playerId:from,img:i.img.slice(0,200000)});if(s.subs.length>=s.players.length)toVote(s)}break
  case 'vote':if(s.phase=='vote'&&i.to!=from&&!s.votes[from]&&s.subs.some(x=>x.playerId==i.to)){s.votes[from]=i.to;if(Object.keys(s.votes).length>=s.players.length)count(s)}break
  case 'next':if(from==host&&s.phase=='results'){if(s.round<s.mode.r)begin(s);else{s.phase='lobby';s.round=0;s.players.forEach(p=>{p.ready=!!p.owner})}}break
 }
 return s}
export function tick(s:RoomState,now:number){if(s.phase=='round'&&now>s.endsAt+3000){toVote(s);return true}if(s.phase=='vote'&&now>s.endsAt){count(s);return true}return false}
