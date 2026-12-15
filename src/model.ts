export type Mode={k:string;t:number;r:number;d:string}
export type Player={id:string;name:string;hue:number;face:number;hat:string;ready:boolean;owner?:boolean;bot?:boolean}
export type Sub={playerId:string;img:string}
export type Phase='lobby'|'round'|'vote'|'results'
export type RoomState={code:string;name:string;pub:boolean;mode:Mode;players:Player[];chat:{from:string;t:string}[];phase:Phase;round:number;subjectId:string;endsAt:number;subs:Sub[];votes:Record<string,string>;tally:Record<string,number>;winner:string}
export type RoomInfo={code:string;name:string;mode:string;players:number}
export type Intent={k:'join';p:Player}|{k:'leave'}|{k:'ready'}|{k:'start'}|{k:'next'}|{k:'chat';t:string}|{k:'submit';img:string}|{k:'vote';to:string}
export type Listener=(s:RoomState|null)=>void
export interface NetService{online:boolean;me:Player|null;list():Promise<RoomInfo[]>;create(o:{name:string;pub:boolean;mode:Mode;me:Player}):Promise<string>;join(code:string,me:Player):Promise<void>;send(i:Intent):void;leave():void;subscribe(f:Listener):()=>void}
export const MODES:Mode[]=[{k:'Classic',t:90,r:3,d:'90 seconds · 3 rounds'},{k:'Speed',t:45,r:3,d:'45 seconds · 3 rounds'},{k:'Chill',t:150,r:2,d:'150 seconds · 2 rounds'}]
export const HATS=['🎩','🎀','🧢','🌟','👑']
