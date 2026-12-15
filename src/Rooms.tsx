import {useState} from 'react';import {net} from './net';import {MODES} from './model';import {useApp} from './store';import {toPlayer} from './lib';import {RoomList,joinRoom} from './Home'
export function Rooms(){const{me,go}=useApp(),[name,setName]=useState(''),[mode,setMode]=useState(0),[pub,setPub]=useState(true),[code,setCode]=useState(''),[err,setErr]=useState('')
 const fail=(e:Error)=>setErr(e.message)
 return<section className="v"><div className="grid" style={{gridTemplateColumns:'1fr 1fr'}}><div className="card"><h2>Create a room</h2>
 <label>Room name<input type="text" className="wide" maxLength={24} value={name} placeholder={me.name+"'s room"} onChange={e=>setName(e.target.value)}/></label>
 <label>Mode<select className="wide" value={mode} onChange={e=>setMode(+e.target.value)}>{MODES.map((m,i)=><option key={m.k} value={i}>{m.k} ({m.d})</option>)}</select></label>
 <label>Who can join<select className="wide" value={pub?1:0} onChange={e=>setPub(e.target.value=='1')}><option value={1}>Public</option><option value={0}>Private (code only)</option></select></label>
 <button className="btn big" onClick={()=>net.create({name:name.trim()||me.name+"'s room",pub,mode:MODES[mode],me:toPlayer()}).then(()=>go('play'),fail)}>Create room</button></div>
 <div><div className="card"><h2>Join by code</h2><input type="text" className="wide" maxLength={6} value={code} onChange={e=>setCode(e.target.value.toUpperCase())} aria-label="Room code"/><div className="bar"><button className="btn cy" onClick={()=>joinRoom(code).catch(fail)}>Join</button></div>{err&&<p>{err}</p>}
 <small>{net.online?'Online rooms use Supabase Realtime.':'Offline demo: players are simulated bots. Real online rooms need Supabase (see README).'}</small></div><div className="card"><h2>Open rooms</h2><RoomList/></div></div></div></section>}
