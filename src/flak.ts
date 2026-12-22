import {clamp,dist} from './world'
import {effect,strikePlane,surfaced,types} from './airraid'
import {attackers} from './warfare'

// The hand-worked flak gun. Angles are the line of sight and the barrel both.
export const muzzleSpeed=640,drum=40,stock=480
const rad=Math.PI/180
const rate=7.5,change=2.3,life=2
export const lowest=-.09,highest=1.02
export const shells:any[]=[]
let sinceShot=9
export const recoil=()=>Math.exp(-sinceShot*19)
export const mount=p=>{
 const a=p.heading*rad
 return {x:p.x-6.4*Math.sin(a),z:p.z-6.4*Math.cos(a),y:7.9}
}
export function stores(p){
 return p.flak??={rounds:stock,drum,ready:0,pitch:.12}
}
// Everything worth a shot, nearest first: raiders and the fighters of warfare.ts.
export const hostiles=p=>[
 ...(p.raid?.warning?p.raid.planes.filter(q=>q.state!=='falling'&&(q.state!=='home'||q.hurt)):[]),...attackers(p)
].sort((a,b)=>dist(p,a)-dist(p,b))
const before=new WeakMap<any,any>()
function strikeFighter(p,q,hooks,damage){
 q.armour=(q.armour??types.fighter.hp)-damage
 if(q.armour>0){if(q.armour<types.fighter.hp*.6)q.smoking=true;return}
 q.leg='fall';q.legAt=p.time;p.downed=(p.downed||0)+1
 effect(p,'blast',q,q.y,.7);hooks.sound?.('hit',q);hooks.record('Fighter shot down');hooks.down?.(q)
}
export const refill=p=>{p.flak={...stores(p),rounds:stock,drum,ready:0}}
export function aimAt(p,dx,dy){
 const f=stores(p)
 f.pitch=clamp(f.pitch+dy,lowest,highest)
 p.bearing=((p.bearing+dx/rad)%360+360)%360
}
export function changeDrum(p){
 const f=stores(p)
 if(f.ready>p.time||f.drum>=drum||!f.rounds)return false
 f.rounds+=f.drum;f.drum=0;f.ready=p.time+change;return true
}
export function flakTick(p,dt,firing,hooks,efficiency=1){
 const f=stores(p),out={fired:0,hits:0,empty:false}
 sinceShot+=dt
 if(f.drum<=0&&f.rounds>0&&p.time>=f.ready){
 if(!f.ready)f.ready=p.time+change
 else{f.drum=Math.min(drum,f.rounds);f.rounds-=f.drum;f.ready=0;out.empty=false}
 }else if(f.ready&&p.time>=f.ready)f.ready=0
 f.gap=Math.max(-.05,(f.gap||0)-dt)
 if(firing&&surfaced(p)&&efficiency>0){
 while(f.gap<=0&&f.drum>0&&!f.ready){
 f.gap+=1/(rate*Math.max(.4,efficiency));f.drum--;sinceShot=0;out.fired++
 const spray=.0042*(1+(p.model===2?.25:0))
 const n=p.model===2?2:1
 for(let i=0;i<n;i++){
 const a=p.bearing*rad+(Math.random()-.5)*2*spray,e=f.pitch+(Math.random()-.5)*2*spray,o=mount(p)
 const side=.21+i*.14
 shells.push({x:o.x+Math.sin(a)*2.4*Math.cos(e)+side*Math.cos(a),z:o.z+Math.cos(a)*2.4*Math.cos(e)-side*Math.sin(a),y:o.y-.3+2.4*Math.sin(e),
 vx:Math.sin(a)*Math.cos(e)*muzzleSpeed,vz:Math.cos(a)*Math.cos(e)*muzzleSpeed,vy:Math.sin(e)*muzzleSpeed,age:0,damage:n===2?.62:1})
 }
 if(!f.drum&&f.rounds)f.ready=p.time+change
 }
 if(f.drum<=0)out.empty=true
 }
 const fighters=(p.war?.planes||[]).filter(q=>q.leg!=='fall')
 const targets=[...(p.raid?.planes||[]).filter(q=>!q.gone&&q.state!=='falling'&&q.px!==undefined).map(q=>({q,from:{x:q.px,y:q.py,z:q.pz},kind:q.kind}))]
 for(const q of fighters){
 const from=before.get(q)
 if(from&&p.time-from.time<dt+.05)targets.push({q,from,kind:'fighter'})
 before.set(q,{x:q.x,y:q.y,z:q.z,time:p.time})
 }
 for(const s of shells){
 const x=s.x,y=s.y,z=s.z
 s.age+=dt;s.vy-=9.81*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt
 // Closest approach during this step, with the aircraft moving as well.
 for(const {q,from,kind} of targets){
 if(q.state==='falling'||q.leg==='fall')continue
 const ax=x-from.x,ay=y-from.y,az=z-from.z,bx=s.x-q.x-ax,by=s.y-q.y-ay,bz=s.z-q.z-az
 const u=clamp(-(ax*bx+ay*by+az*bz)/(bx*bx+by*by+bz*bz||1),0,1)
 const size=types[kind].span*[1.25,1,.86,.74][clamp(Math.round(p.difficulty||0),0,3)]
 if(Math.hypot(ax+bx*u,(ay+by*u)*1.5,az+bz*u)<size*.62){
 s.gone=true;out.hits++
 effect(p,'hit',{x:q.x+(Math.random()-.5)*5,z:q.z+(Math.random()-.5)*5},q.y+(Math.random()-.5)*2,1)
 kind==='fighter'?strikeFighter(p,q,hooks,s.damage):strikePlane(p,q,hooks,s.damage);break
 }
 }
 if(s.gone)continue
 if(s.y<=0){s.gone=true;if(dist(p,s)<1100)effect(p,'fleck',s,0,.5)}
 else if(s.age>life){s.gone=true;effect(p,'puff',s,s.y,1)}
 }
 for(let i=shells.length;i--;)if(shells[i].gone)shells.splice(i,1)
 return out
}
