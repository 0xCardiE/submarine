import {isEscort} from './ships'
import {clearWater,machinery,quietGain} from './lookout'
import {az,delta,dist,clamp} from './world'
import {conditions} from './conditions'

export function regional(p,prev){
 p.paint=prev?.paint||0
 p.fronts={...prev?.fronts}
 if(prev?.end==='Patrol complete'){
 const days=prev.leave??14
 for(const port in p.fronts){
 p.fronts[port]-=Math.floor(days/30)
 if(p.fronts[port]<=0)delete p.fronts[port]
 }
 }
 for(const s of p.ships)if(s.convoy>0){
 s.normalStay??=s.layover||1500
 s.layover=s.normalStay+900*(p.fronts[s.destination]||0)
 }
}
export function disruption(p,s){
 if(p.mode!=='career'||!s.destination||isEscort(s))return
 p.fronts??={}
 p.fronts[s.destination]=Math.min(4,1+(p.fronts[s.destination]||0))
}
export function hydro(p){
 const dial=p.listenAt??p.heading,sea=conditions(p),mask=(p.systems?.loss[12]||0)/80+machinery(p)*.49+sea.storm*.13
 return p.ships.filter(s=>s.sunk===null&&!s.docked&&dist(p,s)<5400).map(s=>{
 const offset=delta(az(p,s)-dial),d=dist(p,s)
 const shaft=clamp(Math.abs(s.lastDrive??s.pace??5)/6,0,1)
 const source=s.disabled?.19:.54+.52*shaft
 const strength=clamp((1-d/5600)*source-mask+.13*quietGain(p),0,1)*(clearWater(p,s)?1:.12)
 return {s,offset,strength,signal:strength*Math.exp(-(offset*offset)/180)}
 }).filter(q=>q.strength>.08).sort((a,b)=>b.signal-a.signal)
}
