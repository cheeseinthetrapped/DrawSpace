import {useEffect,useRef,useState} from 'react';import {createPortal} from 'react-dom';import {net} from './net';import {useApp} from './store';import {Avatar} from './Avatar';import {Chat} from './Lobby';import {thumb} from './lib';import {getEngine} from './engine';import {EditorSlot} from './Misc'
const PAL='#1a1530 #ffffff #ff5d8f #ff8a3d #ffd23f #7bd957 #3ee0d0 #4da3ff #8b7cff #b05cff #8b5a2b #f2c9a0 #9aa0aa #e03b3b #ffb3c7 #bdf0e8'.split(' ')
const BR:[string,string][]=[['pencil','Pencil'],['pen','Pen'],['ink','Ink'],['marker','Marker'],['air','Airbrush'],['water','Watercolor']]
let lastKey=''
export function Play(){const room=useApp(s=>s.room)!,save=useApp(s=>s.save),en=getEngine(),subj=room.players.find(p=>p.id==room.subjectId)!,mine=room.subs.some(x=>x.playerId==net.me?.id),sent=useRef(mine),
 [left,setLeft]=useState(room.mode.t),[size,setSize]=useState<number>(en.S.size),[op,setOp]=useState<number>(en.S.op)
 const submit=()=>{if(sent.current)return;sent.current=true;const c=en.canvas();net.send({k:'submit',img:thumb(c)});save({img:thumb(c,600,400,.8),title:'Draw '+subj.name,likes:0})}
 useEffect(()=>{const k=room.code+room.round,fresh=k!=lastKey;lastKey=k;en.enter('game',fresh);if(fresh)sent.current=false},[room.round])
 useEffect(()=>{const t=setInterval(()=>{const l=Math.max(0,Math.ceil((room.endsAt-Date.now())/1000));setLeft(l);if(!l)submit()},250);return()=>clearInterval(t)},[room.endsAt])
 return<section className="v" id="v-play"><div className="hudbar"><b>Round {room.round}/{room.mode.r}</b><span>Draw {subj.name}!</span><b className={'timer'+(left<=10?' low':'')}>{Math.floor(left/60)}:{String(left%60).padStart(2,'0')}</b></div>
 <EditorSlot game id="edslot"/>{createPortal(<div id="subj"><Avatar p={subj} s={110}/><br/>{subj.name}</div>,en.root)}
 <div id="gs" className="card"><h3>Players</h3>{room.players.map(p=><div className="pl" key={p.id}><Avatar p={p} s={32}/><span>{p.name}</span><small>{room.subs.some(x=>x.playerId==p.id)?'Submitted ✓':'Drawing…'}</small></div>)}<small>{room.mode.k} mode{!net.online&&' · simulated players'}</small><h3 style={{marginTop:10}}>Chat</h3><Chat/></div>
 <div id="pal"><div id="qb">{BR.map(([k,n])=><button key={k} onClick={()=>en.selB(k)}>{n}</button>)}</div><div id="sw">{PAL.map(c=><button key={c} style={{background:c}} title={c} aria-label={c} onClick={()=>en.setCol(c)}/>)}</div>
 <label>Size<input type="range" min={1} max={80} value={size} onChange={e=>{en.S.size=+e.target.value;setSize(+e.target.value);en.sync()}}/></label>
 <label>Opacity<input type="range" min={10} max={100} value={op} onChange={e=>{en.S.op=+e.target.value;setOp(+e.target.value);en.sync()}}/></label>
 <button className="btn big pk" id="sub" disabled={mine} onClick={submit}>Submit drawing</button></div></section>}
export function Results(){const room=useApp(s=>s.room)!,award=useApp(s=>s.award),meId=net.me!.id,done=room.phase=='results',voted=!!room.votes[meId],isHost=room.players.find(p=>p.owner)?.id==meId,[note,setNote]=useState('')
 useEffect(()=>{if(done){const n=award(room.code+room.round,room.winner==meId,room.tally[meId]||0);if(n)setNote(n)}},[done])
 const subj=room.players.find(p=>p.id==room.subjectId)
 return<section className="v"><h2>Round {room.round}/{room.mode.r}: who drew {subj?.name} best?</h2>{!done&&<p><small>{voted?'Vote locked in. Waiting for everyone else…':'Pick your favourite. You cannot vote for yourself.'}</small></p>}{note&&<div className="card">{note}</div>}
 <div className="rgrid">{room.subs.map(s=>{const p=room.players.find(x=>x.id==s.playerId)!;return<div className="card art" key={s.playerId}><img src={s.img} alt={'Drawing by '+p.name}/><div className="pl"><Avatar p={p} s={36}/><span>{p.name}{p.id==meId&&' (you)'}</span>{done&&<b>{room.tally[p.id]||0} votes</b>}</div>
 <div className="bar">{!done&&!voted&&p.id!=meId&&<button className="btn" onClick={()=>net.send({k:'vote',to:p.id})}>Vote</button>}<button onClick={()=>useApp.setState({pending:s.img,view:'studio'})}>Open in Studio</button></div>{done&&room.winner==p.id&&<div className="crown">🏆 Winner</div>}</div>})}</div>
 {done&&(isHost?<div className="bar"><button className="btn big" onClick={()=>net.send({k:'next'})}>{room.round<room.mode.r?'Next round':'Finish game'}</button></div>:<p><small>Waiting for the host…</small></p>)}</section>}
