import {useEffect,useState} from 'react';import {net} from './net';import {MODES,RoomInfo} from './model';import {useApp} from './store';import {Avatar} from './Avatar';import {lvl,toPlayer} from './lib'
export const joinRoom=(code:string)=>net.join(code,toPlayer()).then(()=>useApp.getState().go('play'))
export const quick=(i=0)=>net.create({name:'Quick Match',pub:true,mode:MODES[i],me:toPlayer()}).then(()=>useApp.getState().go('play'))
export const playNow=async()=>{const r=await net.list();return r.length?joinRoom(r[0].code):quick()}
export function RoomList(){const[rs,set]=useState<RoomInfo[]>([]),[err,setErr]=useState('');useEffect(()=>{net.list().then(set).catch(e=>setErr(String(e.message||e)))},[])
 return<div>{rs.map(r=><div className="pl" key={r.code}><span>{r.name}<br/><small>{r.mode} · {r.players}/6</small></span><button className="btn" onClick={()=>joinRoom(r.code).catch(e=>setErr(e.message))}>Join</button></div>)}{!rs.length&&!err&&<small>No open rooms yet.</small>}{err&&<small>{err}</small>}</div>}
export function Home(){const{me,go,gallery}=useApp();return<section className="v"><div className="grid home">
 <div><div className="card" style={{textAlign:'center'}}><Avatar p={me} s={110}/><h2>{me.name}</h2>Level {lvl(me.xp)} · {me.coins} coins<div className="xp" style={{width:'100%',margin:'8px 0'}}><i style={{width:me.xp%100+'%'}}/></div><small>{me.wins} wins · {me.rounds} rounds</small></div></div>
 <div><div className="card hero"><h1>Draw. Vote. Win.</h1><p>Everyone draws the same player. The best drawing takes the crown.</p><button className="btn big" onClick={()=>void playNow()}>Play now</button> <button className="btn cy big" onClick={()=>go('rooms')}>Create room</button></div>
 <div className="modes">{MODES.map((m,i)=><div className="card" key={m.k}><h3>{m.k}</h3><small>{m.d}</small><div className="bar"><button className="btn cy" onClick={()=>void quick(i)}>Play</button></div></div>)}</div>
 <div className="card"><h3>Recent artwork</h3><div className="strip">{gallery.slice(0,4).map((g,i)=><img key={i} src={g.img} alt={g.title}/>)}{!gallery.length&&<small>Your drawings show up here after your first round.</small>}</div></div></div>
 <div><div className="card"><h3>Open rooms {!net.online&&<span className="badge">simulated</span>}</h3><RoomList/></div></div></div></section>}
