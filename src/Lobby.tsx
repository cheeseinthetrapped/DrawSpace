import {useState} from 'react';import {net} from './net';import {useApp} from './store';import {Avatar} from './Avatar'
export function Chat(){const room=useApp(s=>s.room)!,[t,setT]=useState('')
 return<><div className="cm">{room.chat.map((m,i)=>{const p=room.players.find(x=>x.id==m.from);return<div key={i}><b style={{color:`hsl(${p?.hue??50} 90% 70%)`}}>{p?.name??'?'}</b> {m.t}</div>})}</div>
 <input type="text" className="ci" maxLength={140} placeholder="Say something kind" aria-label="Chat" value={t} onChange={e=>setT(e.target.value)} onKeyDown={e=>{if(e.key=='Enter'&&t.trim()){net.send({k:'chat',t});setT('')}}}/></>}
export function Lobby(){const room=useApp(s=>s.room)!,go=useApp(s=>s.go),me=room.players.find(p=>p.id==net.me?.id),all=room.players.every(p=>p.ready)
 return<section className="v"><div className="grid" style={{gridTemplateColumns:'1fr 320px'}}><div className="card"><h2>{room.name}</h2>
 <div>Room code <b>{room.code}</b> · {room.players.length}/6 players · {room.pub?'Public':'Private'} · {room.mode.k} {!net.online&&<span className="badge">simulated players</span>}</div>
 <div className="pgrid">{room.players.map(p=><div key={p.id} className={'pc'+(p.ready?' rd':'')}><Avatar p={p} s={72}/><b>{p.name}</b>{p.owner&&<small>👑 Host</small>}<small>{p.ready?'Ready':'Not ready'}{p.bot?' · bot':''}</small></div>)}</div>
 <div className="bar">{me?.owner?<button className="btn pk" disabled={!all||room.players.length<2} onClick={()=>net.send({k:'start'})}>Start game</button>:<button className="btn" onClick={()=>net.send({k:'ready'})}>{me?.ready?'Not ready':'Ready'}</button>}
 <button className="btn cy" onClick={()=>void navigator.clipboard?.writeText(room.code)}>Copy room code</button><button onClick={()=>{net.leave();go('home')}}>Leave room</button></div></div>
 <div className="card chat"><h3>Room chat</h3><Chat/></div></div></section>}
