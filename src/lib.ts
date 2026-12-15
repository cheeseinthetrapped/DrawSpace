import {Player} from './model';import {useApp} from './store'
export const lvl=(xp:number)=>1+Math.floor(xp/100)
export const toPlayer=():Player=>{const m=useApp.getState().me;return{id:'me',name:m.name.trim()||'Player',hue:m.hue,face:m.face,hat:m.hat,ready:false}}
export function thumb(c:HTMLCanvasElement,w=600,h=400,q=.7){const t=document.createElement('canvas');t.width=w;t.height=h;t.getContext('2d')!.drawImage(c,0,0,w,h);return t.toDataURL('image/jpeg',q)}
