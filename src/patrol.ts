import {isEscort} from './ships'
import {clearWater,machinery,quietGain} from './lookout'
import {az,delta,move,dist,wrap,clamp} from './world'
import {conditions} from './conditions'
import {alarm} from './encounter'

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
export function airWatch(p,record,slow,call,burst=()=>{}){
 if(p.mode!=='career'||p.patrol<3||p.end||p.assignment?.intro)return
 p.nextFlight??=p.time+280
 if(!p.flight&&p.time>=p.nextFlight){
 const weather=conditions(p)
 p.nextFlight=p.time+780+Math.floor(p.time%8)*51
 if(weather.day<.52||weather.storm>.72)return
 const heading=wrap(51+Math.floor(p.time/43)*73)
 p.flight={...move(p,heading+180,2900),heading,start:p.time}
 }
 const q=p.flight
 if(!q)return
 const age=p.time-q.start
 if(age>95){delete p.flight;return}
 const at=move(q,q.heading,age*63)
 q.at=at
 if(!q.warning&&p.depth<=9&&dist(at,p)<2350){
 q.warning=true;slow();record('Aircraft approaching · '+Math.round(az(p,at))+'°');call('Incoming!')
 }
 if(!q.seen&&p.depth<1&&dist(at,p)<1150){
 q.seen=true;slow();record('Air patrol sighted us · dive');call('We have been spotted!')
 const escort=p.ships.find(s=>isEscort(s)&&s.sunk===null&&dist(s,p)<3500)
 if(escort)alarm(p,escort,record)
 }
 // Automatic crew defence. Keep the forward sector clear of the bridge.
 const range=dist(at,p)
 const relative=delta(az(p,at)-p.heading)
 q.aiming=q.seen&&!q.broken&&!p.holdAA&&!p.depth&&!p.dive&&range<970&&Math.abs(relative)>64&&(p.systems?.loss?.[19]||0)<80
 if(q.aiming){
 q.aaYaw=Math.PI-relative*Math.PI/180
 q.aaPitch=Math.atan2(187,range)
 if(!q.drop&&p.time>=(q.burst??-10)+1.85){
 q.burst=p.time;burst()
 if(!q.opened){q.opened=true;record('AA crew engaging')}
 if(Math.random()<[.075,.115,.16][p.model??1]){
 q.broken=true
 record('Aircraft breaking off · AA fire')
 }
 }
 }
 if(q.broken){
 q.heading=wrap(q.heading+Math.min(1.5,(age-(q.lastAge??age))*7))
 q.lastAge=age
 Object.assign(q,move(at,q.heading+180,age*63))
 return
 }
 if(q.seen&&!q.drop&&age>43&&p.depth<10){
 q.drop=move(at,q.heading,188);q.when=p.time+4
 record('Aircraft overhead · bombs falling')
 }
 if(q.drop&&!q.ended&&p.time>=q.when){
 q.ended=true
 p.splash={...q.drop,time:p.time,charge:true}
 if(dist(q.drop,p)<95&&p.depth<12&&p.difficulty>0){
 p.hull-=8;record('Air strike · hull −8%');return true
 }
 record('Air patrol passed · clear')
 }
}
