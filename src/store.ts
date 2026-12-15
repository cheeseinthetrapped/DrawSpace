import {create} from 'zustand';import {persist} from 'zustand/middleware';import {HATS,RoomState} from './model'
export type View='home'|'rooms'|'play'|'studio'|'gallery'|'profile'
export type Profile={name:string;hue:number;face:number;hat:string;hats:string[];xp:number;coins:number;rounds:number;wins:number}
export type Art={img:string;title:string;likes:number}
type S={view:View;pending:string;room:RoomState|null;me:Profile;gallery:Art[];awarded:string;go:(v:View)=>void;patch:(p:Partial<Profile>)=>void;save:(a:Art)=>void;like:(i:number)=>void;award:(k:string,won:boolean,votes:number)=>string}
export const useApp=create<S>()(persist((set,get)=>({view:'home',pending:'',room:null,awarded:'',gallery:[],
 me:{name:'Player'+(100+Math.floor(Math.random()*900)),hue:265,face:0,hat:'',hats:[],xp:0,coins:0,rounds:0,wins:0},
 go:view=>set({view}),patch:p=>set(s=>({me:{...s.me,...p}})),save:a=>set(s=>({gallery:[a,...s.gallery].slice(0,12)})),like:i=>set(s=>({gallery:s.gallery.map((g,k)=>k==i?{...g,likes:g.likes+1}:g)})),
 award:(k,won,votes)=>{if(get().awarded==k)return '';const m=get().me,xp=20+10*votes+(won?50:0),coins=5+(won?20:0),hat=won?HATS.find(h=>!m.hats.includes(h))||'':'';
  set({awarded:k,me:{...m,xp:m.xp+xp,coins:m.coins+coins,rounds:m.rounds+1,wins:m.wins+(won?1:0),hats:hat?[...m.hats,hat]:m.hats,hat:m.hat||hat}});return `+${xp} XP · +${coins} coins${hat?` · New hat ${hat}`:''}`}}),
 {name:'drawspace',partialize:s=>({me:s.me,gallery:s.gallery,awarded:s.awarded})}))
