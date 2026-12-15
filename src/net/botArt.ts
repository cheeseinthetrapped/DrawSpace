import {Player} from '../model'
export function botArt(p:Player,t:Player){const c=document.createElement('canvas');c.width=300;c.height=200;const x=c.getContext('2d')!,r=(n:number)=>Math.random()*n,j=(n:number)=>(Math.random()-.5)*n
 x.fillStyle=`hsl(${p.hue} 60% 92%)`;x.fillRect(0,0,300,200)
 for(let i=0;i<5;i++){x.strokeStyle=`hsl(${r(360)} 70% 72%)`;x.lineWidth=6;x.beginPath();x.moveTo(r(300),r(200));x.quadraticCurveTo(r(300),r(200),r(300),r(200));x.stroke()}
 x.lineWidth=5;x.lineCap='round';x.strokeStyle='#1a1530';x.fillStyle=`hsl(${t.hue} 85% 62%)`;x.beginPath();x.ellipse(150+j(10),108+j(8),58+j(14),56+j(14),0,0,7);x.fill();x.stroke()
 x.fillStyle='#1a1530';[-22,22].forEach(a=>{x.beginPath();x.arc(150+a+j(6),100+j(8),5+r(4),0,7);x.fill()});x.beginPath();x.arc(150+j(6),118,18+j(8),.1*Math.PI,.9*Math.PI);x.stroke();x.font='34px serif';x.textAlign='center';x.fillText(t.hat||'',150+j(10),52)
 return c.toDataURL('image/jpeg',.8)}
