import {createEngine} from './core';import {markup} from './markup'
export type Engine={root:HTMLElement;S:{size:number;op:number;[k:string]:unknown};sync():void;fit():void;setCol(c:string):void;selB(k:string):void;enter(m:'game'|'studio',fresh?:boolean):void;setGame(on:boolean):void;canvas():HTMLCanvasElement;addImage(src:string):void}
let e:Engine|null=null,holder:HTMLElement
export function getEngine():Engine{if(e)return e;holder=document.createElement('div');holder.style.display='none';holder.innerHTML=markup;document.body.append(holder);document.body.append(holder.querySelector('#modal')!);e=createEngine() as unknown as Engine;return e}
export function mountEditor(el:HTMLElement,game:boolean){const en=getEngine();el.append(en.root);en.setGame(game);return()=>{holder.append(en.root)}}
