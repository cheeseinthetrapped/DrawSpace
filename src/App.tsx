import {useEffect} from 'react';import {net} from './net';import {useApp,View} from './store';import {Avatar} from './Avatar';import {lvl} from './lib'
import {Home,playNow} from './Home';import {Rooms} from './Rooms';import {Lobby} from './Lobby';import {Play,Results} from './Play';import {Studio,Gallery,Profile} from './Misc'
const TABS:[View,string][]=[['home','Home'],['play','Play'],['rooms','Rooms'],['studio','Studio'],['gallery','Gallery'],['profile','Profile']]
export function App(){const{view,go,me,room}=useApp()
 useEffect(()=>net.subscribe(r=>useApp.setState({room:r})),[])
 const body=view=='rooms'?<Rooms/>:view=='studio'?<Studio/>:view=='gallery'?<Gallery/>:view=='profile'?<Profile/>:view=='play'&&room?(room.phase=='lobby'?<Lobby/>:room.phase=='round'?<Play/>:<Results/>):<Home/>
 return<><nav id="nav"><b className="logo">DrawSpace</b>{TABS.map(([v,n])=><button key={v} className={'tab'+(view==v?' on':'')} onClick={()=>v=='play'&&!room?void playNow():go(v)}>{n}</button>)}
 <div id="hud"><span className="badge">{net.online?'Online':'Offline demo'}</span><Avatar p={me} s={34}/><b>{me.name}</b>Lv {lvl(me.xp)}<div className="xp"><i style={{width:me.xp%100+'%'}}/></div>🪙 {me.coins}</div></nav>{body}</>}
