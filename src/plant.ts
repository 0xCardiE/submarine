import {clamp,rad,dist,wrap,delta,move} from './world'
// Indices are stable in patrol saves. Rooms run stern to bow.
export const parts=['Port motor','Starboard motor','Port screw','Starboard screw','Rudder','Aft planes','Aft tubes','Diesels','Aft cells','Fuel bunker','Pressure hull','Main bus','Hydrophones','Periscope','Radio','Pumps','Air bottles','Ballast','Forward cells','Deck gun','Bow planes','Bow tubes']
export const zone=[0,0,0,0,0,0,0,1,1,1,2,2,2,2,2,2,3,3,3,3,4,4]
export const effects=['Port drive','Starboard drive','Port thrust','Starboard thrust','Turning rate','Depth control','Stern reload','Surface power','Battery endurance','Fuel loss','Safe depth','Electrical load','Listening range','Optical visibility','Forecast messages','Drain rate','Emergency reserve','Trim control','Battery endurance','Gun cycle','Depth control','Bow reload']
export const surfaceJobs=[2,3,4,5,13,14,19,20]
export const electrical=[0,1,8,11,12,13,14,18]
export function plant(p){
 if(!p.systems)p.systems={loss:parts.map(()=>0),air:100,policy:0,orders:[-1,-1],shafts:[p.propPhase||0,p.propPhase||0],tube:-1}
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
export function teams(p){
 const m=plant(p)
 return [0,1].map(t=>{
 if(m.policy===4)return m.orders[t]
 const priority=[[],[10,15,16,17,11],[4,0,1,2,3,7,5,20],[21,6,19,13,12]][m.policy]||[]
 const rank=i=>m.loss[i]+(priority.includes(i)?150:0)
 return parts.map((_,i)=>i).filter(i=>Number(electrical.includes(i))===t&&m.loss[i]>15&&!blocked(p,i)).sort((a,b)=>rank(b)-rank(a))[0]??-1
 })
}
export function upkeep(p,dt,record){
 const m=plant(p)
 m.leakRoom=p.leaks.findIndex(v=>v>.1)
 m.noise=(m.pumps?.34:0)+(m.blow?.48:m.crash?.18:0)
 for(const i of teams(p)){
 if(i<0||m.loss[i]<=15||blocked(p,i))continue
 m.noise+=.065
 m.loss[i]=Math.max(15,m.loss[i]-dt*(p.blackout?.32:.8))
 if(m.loss[i]===15)record(parts[i]+' · Temporary repair')
 }
 if(p.depth===0)m.air=Math.min(100,m.air+dt*1.6*efficiency(p,16))
 m.air=Math.max(0,m.air-dt*damageAt(p,16)*.002)
 p.fuel=Math.max(0,p.fuel-dt*damageAt(p,9)*.0004)
 if(m.pumps&&(!p.battery||!p.flood.some(v=>v>.05)))m.pumps=false
 if(m.pumps)p.battery=Math.max(0,p.battery-dt*.07)
 if(m.blow&&(!p.depth||p.dive>0))m.blow=false
 if(m.crash&&p.depth>=p.dive)m.crash=false
 if(!m.isolate&&Math.max(p.flood[1],p.flood[3])>55){
 m.loss[11]=Math.min(100,m.loss[11]+dt*.65)
 p.blackout=Math.max(2,p.blackout)
 }
 for(let i=0;i<2;i++)m.shafts[i]=(m.shafts[i]+dt*p.speed*.78*shaft(p,i))%(Math.PI*200)
}
export function tubeReady(p,i){return p.flood[i<2?4:0]<10&&efficiency(p,i<2?21:6)>0}
export function compute(t){
 const v=t.fast?3950/38:78
 const theta=delta(t.course-t.bearing)*rad
 const cross=t.speed*.51444*Math.sin(theta)
 const lead=Math.asin(clamp(cross/v,-1,1))/rad
 const seconds=t.range/(v*Math.cos(lead*rad)-t.speed*.51444*Math.cos(theta))
 return {angle:wrap(t.bearing+lead),seconds,reach:t.fast?3950:5100,v}
}
export function adjustShot(p,q,i,j,count){
 const t=plant(p).solution
 const a=t?compute(t):null
 const axis=wrap(p.heading+(i>=2?180:0))
 const bearing=a?a.angle+(j-(count-1)/2)*t.spread:axis
 q.to=move(q.from,bearing,a?.reach||3950)
 if(a){q.when=q.start+a.reach/a.v;q.runDepth=t.depth}
 return q
}

// Older patrols have no plant. Reject malformed optional state before using it in the controls.
export function validPlant(m){
 const range=(v,lo,hi)=>Number.isFinite(v)&&v>=lo&&v<=hi
 const index=(v,hi)=>Number.isInteger(v)&&range(v,-1,hi)
 const array=(xs,n,ok)=>Array.isArray(xs)&&xs.length===n&&xs.every(ok)
 if(!m||!index(m.leakRoom??-1,4)||!array(m.loss,parts.length,x=>range(x,0,100))||!array(m.shafts,2,Number.isFinite)||
 !array(m.orders,2,(i,t)=>index(i,parts.length-1)&&(i===-1||Number(electrical.includes(i))===t))||
 !range(m.air,0,100)||!range(m.trim??0,-10,10)||!index(m.tube,3)||!index(m.policy,4)||m.policy<0||
 !range(m.noise??0,0,1)||!index(m.last??-1,parts.length-1))return false
 const t=m.solution
 return !t||(m.tube>=0&&range(t.bearing,0,360)&&range(t.course,0,360)&&range(t.range,1,20000)&&
 range(t.speed,0,45)&&range(t.depth,1,8)&&range(t.spread,0,12)&&typeof t.fast==='boolean'&&typeof t.pair==='boolean')
}
