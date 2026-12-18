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
 if(p.mode!=='career'||!s.destination||s.type===3)return
 p.fronts??={}
 p.fronts[s.destination]=Math.min(4,1+(p.fronts[s.destination]||0))
}
export function hydro(p){
 const dial=p.listenAt??p.heading
 return p.ships.filter(s=>s.sunk===null&&!s.docked&&dist(p,s)<5400).map(s=>{
 const offset=delta(az(p,s)-dial),d=dist(p,s)
 const strength=clamp(1-d/5600-Math.abs(p.speed)*.038+(p.quiet?.15:0),0,1)
 return {s,offset,strength,signal:strength*Math.exp(-(offset*offset)/180)}
 }).filter(q=>q.strength>.08).sort((a,b)=>b.signal-a.signal)
}
export function airWatch(p,record,slow,call){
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
 const escort=p.ships.find(s=>s.type===3&&s.sunk===null&&dist(s,p)<3500)
 if(escort)alarm(p,escort,record)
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
