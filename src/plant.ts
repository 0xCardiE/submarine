import {clamp,rad,dist,wrap,delta,move} from './world'
import {setting} from './torpedo'
// Indices are stable in patrol saves. Rooms run stern to bow.
export const parts=['Port motor','Starboard motor','Port screw','Starboard screw','Rudder','Aft planes','Aft tubes','Diesels','Aft cells','Fuel bunker','Pressure hull','Main bus','Hydrophones','Periscope','Radio','Pumps','Air bottles','Ballast','Forward cells','Deck gun','Bow planes','Bow tubes']
export const zone=[0,0,0,0,0,0,0,1,1,1,2,2,2,2,2,2,3,3,3,3,4,4]
export const surfaceJobs=[2,3,4,5,13,14,19,20]
export function plant(p){
 if(!p.systems)p.systems={loss:parts.map(()=>0),air:100,work:-1,shafts:[p.propPhase||0,p.propPhase||0]}
 return p.systems
}
export const damageAt=(p,i)=>p.systems?.loss?.[i]||0
export const efficiency=(p,i)=>Math.max(0,1-damageAt(p,i)/80)
export function shaft(p,j){return efficiency(p,j+2)*(p.depth>0?efficiency(p,j):efficiency(p,7))}
export function drivePower(p){return (shaft(p,0)+shaft(p,1))/2}
export function hullLimit(p){return Math.min(p.hull<65||p.flood[2]>10?50:100,100-Math.round(damageAt(p,10)*.65))}
export function impactZone(p,q){
 const at=(q.pattern||[q.to||p]).slice().sort((a,b)=>dist(p,a)-dist(p,b))[0]
 const angle=p.heading*rad
 const along=(at.x-p.x)*Math.sin(angle)+(at.z-p.z)*Math.cos(angle)
 return clamp(Math.round(2+along/10),0,4)
}
export function strike(p,room,amount,record,rng=Math.random){
 const m=plant(p),ids=parts.map((_,i)=>i).filter(i=>zone[i]===room&&m.loss[i]<100)
 for(let j=0;j<(amount>=14?2:1)&&ids.length;j++){
 const i=ids.splice(Math.floor(rng()*ids.length),1)[0]
 m.loss[i]=Math.min(100,m.loss[i]+Math.round(16+amount*(1.5+rng())))
 m.last=i;m.at=p.time
 record(parts[i]+' · '+condition(m.loss[i]))
 }
}
export const condition=n=>n>=100?'Destroyed':n>=80?'Disabled':n>=55?'Critical':n>15?'Damaged':n>0?'Patched':'Ready'
export const blocked=(p,i)=>damageAt(p,i)>=100?'Shipyard only':p.flood[zone[i]]>=35?'Drain first':p.fire===zone[i]?'Fire first':p.depth>0&&surfaceJobs.includes(i)?'Surface first':''
// A repair at sea leaves a patch. Full condition needs a port.
export const patched=15
export const repairRate=p=>p.blackout?.65:1.6
// Three tubes forward and one aft. Torpedoes cannot be moved between the ends.
export const endOf=i=>i<3?0:1
export const tubes=[[0,1,2],[3]]
export const stow=n=>{const aft=Math.round(n/4);return [n-aft,aft]}
export const load=bank=>[0,1,2,3].map(i=>bank[endOf(i)]>tubes[endOf(i)].indexOf(i)?0:-1)
export function upkeep(p,dt,record){
 const m=plant(p)
 m.leakRoom=p.leaks.findIndex(v=>v>.1)
 m.noise=(m.pumps?.34:0)+(m.blow?.48:m.crash?.18:0)
 const i=m.work??-1
 if(i>=0&&m.loss[i]>patched&&!blocked(p,i)){
 m.noise+=.1
 m.loss[i]=Math.max(patched,m.loss[i]-dt*repairRate(p))
 if(m.loss[i]===patched)record(parts[i]+' · Repaired')
 }
 if(p.depth===0)m.air=Math.min(100,m.air+dt*1.6*efficiency(p,16))
 m.air=Math.max(0,m.air-dt*damageAt(p,16)*.002)
 p.fuel=Math.max(0,p.fuel-dt*damageAt(p,9)*.0004)
 if(m.pumps&&(!p.battery||!p.flood.some(v=>v>.05)))m.pumps=false
 if(m.pumps)p.battery=Math.max(0,p.battery-dt*.07)
 if(m.blow&&(!p.depth||p.dive>0))m.blow=false
 if(m.crash&&p.depth>=p.dive)m.crash=false
 if(Math.max(p.flood[1],p.flood[3])>55){
 m.loss[11]=Math.min(100,m.loss[11]+dt*.65)
 p.blackout=Math.max(2,p.blackout)
 }
 for(let i=0;i<2;i++)m.shafts[i]=(m.shafts[i]+dt*p.speed*.78*shaft(p,i))%(Math.PI*200)
}
export const tubePart=i=>endOf(i)?6:21
export function tubeReady(p,i){return p.flood[endOf(i)?0:4]<10&&efficiency(p,tubePart(i))>0}
export const axis=p=>wrap(p.heading+(p.aft?180:0))
export function aimShot(p,q){q.to=move(q.from,axis(p),setting().reach);return q}

// Older patrols have no plant. Reject malformed optional state before using it in the controls.
export function validPlant(m){
 const range=(v,lo,hi)=>Number.isFinite(v)&&v>=lo&&v<=hi
 const index=(v,hi)=>Number.isInteger(v)&&range(v,-1,hi)
 const array=(xs,n,ok)=>Array.isArray(xs)&&xs.length===n&&xs.every(ok)
 if(!m||!index(m.leakRoom??-1,4)||!array(m.loss,parts.length,x=>range(x,0,100))||!array(m.shafts,2,Number.isFinite)||
 !range(m.air,0,100)||!range(m.trim??0,-10,10)||!index(m.work??-1,parts.length-1)||
 !range(m.noise??0,0,1)||!index(m.last??-1,parts.length-1))return false
 // Orders from the old control room no longer exist.
 for(const k of ['policy','orders','tube','solution','red','vent','isolate','crash'])delete m[k]
 delete m.trim
 return true
}
