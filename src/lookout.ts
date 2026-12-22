import {isEscort} from './ships'
import {dist,land,clamp,move} from './world'
import {conditions,visibility} from './conditions'
import {launchRange} from './torpedo'
import {has} from './career'

export function clearWater(a,b){
 const d=dist(a,b)
 for(let j=25;j<d;j+=45)if(land(a.x+(b.x-a.x)*j/d,a.z+(b.z-a.z)*j/d))return false
 return true
}
// Use actual speed in either direction, including while coasting on a new order.
export const quietSpeed=3
export const runningQuiet=p=>Math.abs(p.speed||0)<=quietSpeed
export const quietGain=p=>clamp(1-(Math.abs(p.speed||0)-quietSpeed)/3,0,1)
export function machinery(p){
 const drive=clamp(Math.abs(p.speed||0)/10,0,1)
 return clamp(((.19-.145*quietGain(p))+drive**1.7*.77)*(has(p,'mounts')?.75:1)+(p.fire>=0?.12:0)+(p.systems?.noise||0),0,1)
}
// Game sensor ranges. Radar sees exposed hulls only. Passive listening
// depends on machinery, while a brief active echo can reveal a quiet boat.
export function contactSense(p,g,w=conditions(p.front==null?{...p,front:0,start:p.start??43200}:p)){
 const d=dist(p,g),escort=isEscort(g),level=p.difficulty??1
 // A launch transient is audible even with the motors stopped.
 if(escort&&level&&p.time<p.launchUntil&&d<launchRange(level,p.launchPair)*(1-.22*w.storm)*(g.bridgeDamage?.75:1)&&clearWater(p,g))
 return {kind:'Launch noise',strength:.95}
 const sensors=g.bridgeDamage?.56:1
 const visual=visibility(w).boat*sensors*(p.depth<=1?1:p.depth<=8.5?.105:0)
 const radar=escort&&level&&p.depth<=1&&!g.bridgeDamage&&
 (p.mode!=='career'||(p.dayOffset||0)+p.time/86400>=-730)
 ?(2600+level*270)*(1-w.storm*.26):0
 const hearing=escort&&level?(50+machinery(p)*1820)*(1-.4*w.storm)*
 (1-.35*clamp(p.depth/85,0,1))*(.84+.12*level)*(g.engineDamage?.78:1):0
 const echo=escort&&level&&p.depth>1&&p.time<g.echoUntil?(460+level*95)*sensors*(1-.28*w.storm):0
 if(d>=Math.max(visual,radar,hearing,echo)||!clearWater(p,g))return null
 const kind=d<visual?'Lookout':d<radar?'Radar':d<hearing?'Engines':'Sonar'
 return {kind,strength:1-d/Math.max(visual,radar,hearing,echo)}
}
export function listenForBoat(p,g){return !!contactSense(p,g)}
export function detectionLabel(p){
 if(p.escort)return p.searching?'Searching · last fix':p.lock<.55?'Contact fading':(p.sensor||'Escort')+' · tracking'
 if(p.suspicion>.025)return (p.sensor||'Contact')+' · '+Math.round(p.suspicion*100)+'%'
 return p.depth<=1?'Exposed':runningQuiet(p)?'Silent running':'Undetected'
}
export function searchPoint(p,s){
 const last=p.lastSignal,age=Math.max(0,p.time-last.time)
 // Follow a short dead-reckoned lead, then sweep successively wider legs.
 const centre=move(last,last.course??0,(last.speed||0)*.51444*Math.min(age,10))
 if(age<=5)return centre
 // Start sweeping on arrival. A distant escort must first reach the report.
 if(s.sweepStart==null&&dist(s,centre)>195)return centre
 s.sweepStart??=p.time
 const leg=Math.max(0,p.time-s.sweepStart)/15,i=Math.floor(leg)
 const at=n=>move(centre,87*n+37*s.i,Math.min(360,n*69))
 const a=at(i),b=at(i+1)
 return {x:a.x+(b.x-a.x)*(leg-i),z:a.z+(b.z-a.z)*(leg-i)}
}
export function trackBoat(p,g,dt){
 const heard=contactSense(p,g)
 if(heard)p.sensor=heard.kind
 const old=p.lock??1
 p.lock=clamp(old+dt*(heard?.42:-.16),0,1)
 if(!p.lastSignal||heard&&p.lock>=.55){
 p.lastSignal={x:p.x,z:p.z,time:p.time,course:p.heading,speed:p.speed}
 delete g.sweepStart
 p.searching=false
 }else if(p.lock<.23)p.searching=true
 return searchPoint(p,g)
}
