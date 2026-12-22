import {has} from './career'
import {dist,move,az,wrap,clamp,sounding,draft} from './world'
import {discharge} from './endurance'
import {knot} from './ships'
import {conditions} from './conditions'

// Stable within one listening window. Repeated clicks cannot reroll the estimate.
export function listenReport(p,q,label){
 const {s,signal}=q,level=p.difficulty??1
 const seed=(s.i+1)*42.19+Math.floor(p.time/18)*1.375
 const error=(.06+.055*level)*(1.55-signal)
 const bearing=wrap(Math.round(az(p,s)+Math.sin(seed)*error*14))
 const range=Math.max(50,Math.round(dist(p,s)*(1+Math.cos(seed*2.7)*error)/50)*50)
 const fix=move(p,bearing,range)
 const prior=p.reports.find(r=>r.i===s.i&&r.range&&p.time-r.time>=18&&p.time-r.time<300)
 const trend=prior?range-prior.range:0
 const uncertainty=Math.round(35+range*error*1.2)
 return {...fix,time:p.time,i:s.i,label,bearing,range,uncertainty,
 trend:prior?(Math.abs(trend)<uncertainty+prior.uncertainty?'steady':trend<0?'closing':'opening'):'',
 previous:prior?{x:prior.x,z:prior.z,time:prior.time}:null}
}
export function logReports(p,found,identify){
 const fresh=found.map(q=>listenReport(p,q,identify(q.s)))
 p.reports=[...fresh,...p.reports.filter(r=>p.time-r.time<900&&!fresh.some(f=>f.i===r.i))].slice(0,12)
}
export function demand(p,b,speed,under){
 const load=Math.min(1,Math.abs(speed)/b.max)**3
 return {burn:under||!p.fuel?0:(.18+1.35*load+(p.battery<100?.2:0))*(p.ships.some(s=>s.flee>p.time)?4:1)/(b.cap*(has(p,'tank')?1.3:1)),charge:under?-discharge(b,speed,has(p,'cells')):p.fuel&&p.battery<100?22*(1-load)/(b.cap*(has(p,'cells')?1.35:1)):0}
}
export function passagePlan(p,b,speed){
 let prev=p,depth=p.dive,hours=0,fuel=p.fuel,battery=p.battery,air=p.air
 const legs=[]
 for(const point of [p.way,...p.route]){
 if(!point)continue
 if(point.surface)depth=0
 const length=dist(prev,point),knots=Math.min(speed,depth?b.sub:b.max)
 const duration=length/(knot*knots*3600)
 hours+=duration
 const power=demand(p,b,knots,depth>0)
 fuel-=duration*power.burn
 battery=Math.min(100,battery+duration*power.charge)
 air=Math.min(100,air+duration*3600*(depth?(p.fire>=0?-.12:-.0024):.48))
 let room=Infinity
 const steps=clamp(Math.ceil(length/60),1,500)
 for(let j=0;j<=steps;j++){
 const u=j/steps
 room=Math.min(room,sounding(prev.x+(point.x-prev.x)*u,prev.z+(point.z-prev.z)*u)-depth-draft)
 }
 const weather=conditions({...p,x:point.x,z:point.z,time:p.time+hours*3600})
 legs.push({length,knots,hours,room,weather:weather.name,course:az(prev,point),fuel,battery,air})
 prev=point
 }
 return legs
}
