import {barrelReach} from './gunner'
import {shellSweep} from './shell'
import {classes,cruise,knot} from './ships'
import {dist,move,az,land,clamp,delta,wrap} from './world'
export const hearts=classes.map(c=>c.hp)
export const vitality=s=>s.hp/(s.maxHp||2)
// A damaged ship keeps its own speed limit, independent of player speed.
// Units are metres per second. A half-strength hull can make about 1 kt.
export function shipSpeed(s,requested){
 const hull=clamp(vitality(s),0,1)
 const speed=hull===1?requested:Math.min(requested,2.4*hull*hull)
 return s.engineDamage?speed*.42:speed
}
export function outfit(s){
 if(!s.maxHp){s.maxHp=hearts[s.type];s.hp=Math.ceil(s.hp*s.maxHp/2)}
}
// Arcade courses are fixed in the world. They never store a contact or follow one.
export const sinkTime=70
export const duration=s=>s.duration||sinkTime
export const sceneTime=s=>duration(s)+(s.people&&!s.rescued?155:0)
export function lossScene(s,rng=Math.random){
 s.duration=88+Math.floor(rng()*35)
 s.people=4+Math.floor(rng()*5)
 s.oil=s.type===1&&rng()<.72
 s.split=s.oil&&rng()<.65
 s.blastAt=s.oil?3+rng()*6:0
 s.seed=rng()*100
}
export function splashReport(p,shot,point){
 const vessel=p.ships[shot.watch]
 if(!vessel||vessel.sunk!==null)return null
 const off=delta(az(shot.from,vessel)-az(shot.from,point))
 const range=dist(shot.from,vessel)
 const side=range*Math.sin(off*Math.PI/180),short=range*Math.cos(off*Math.PI/180)-dist(shot.from,point)
 const along=Math.abs(short)>30?(short>0?'Short of the ship':'Beyond the ship'):'Level with ship'
 return {along,message:along+(Math.abs(short)>30?' · ≈ '+Math.round(Math.abs(short)/10)*10+' m':'')+(Math.abs(side)>35?(side>0?' · left':' · right'):'')+' · '+(vessel.known?vessel.name:'contact')}
}
export const gameReach=(arc=30)=>Math.round(180+16.2*arc)
export function play(p,gun,count){
 const span=gun?1.8:38
 const from=gun?move(move(p,p.heading,18),p.bearing,barrelReach(p.arc)):{x:p.x,z:p.z}
 return {arc:p.arc??30,damage:gun?1:4*count,when:p.time+span,start:p.time,gun,count,foam:p.foam,from,to:move(from,gun?p.bearing:p.heading,gun?gameReach(p.arc):3950),dud:!gun&&p.unreliable&&Math.random()<.14}
}
export const fraction=(q,time)=>clamp((time-q.start)/(q.when-q.start),0,1)
export function at(q,time){
 const f=fraction(q,time)
 return {x:q.from.x+(q.to.x-q.from.x)*f,z:q.from.z+(q.to.z-q.from.z)*f}
}
// Sweep in small steps even on the fast chart clock, using the silhouette of each game piece.
export function sweep(q,p,dt,previous=null,poses=null){
 if(q.gun)return shellSweep(q,p,dt,previous,poses)
 const a=at(q,p.time-dt),b=at(q,p.time)
 const steps=Math.max(1,Math.ceil(dist(a,b)/9))
 const actors=p.ships.filter(s=>s.sunk===null&&Math.abs(s.x-b.x)+Math.abs(s.z-b.z)<660)
 for(let i=1;i<=steps;i++){
 const x=a.x+(b.x-a.x)*i/steps,z=a.z+(b.z-a.z)*i/steps
 if(land(x,z))return {x:a.x+(b.x-a.x)*(i-1)/steps,z:a.z+(b.z-a.z)*(i-1)/steps,reason:'Shore'}
 for(const s of actors){
 const size=classes[s.type].span/.92,angle=s.course*Math.PI/180
 const dx=x-s.x,dz=z-s.z,along=dx*Math.sin(angle)+dz*Math.cos(angle),side=dx*Math.cos(angle)-dz*Math.sin(angle)
 if(Math.hypot(Math.max(0,Math.abs(along)-56*size),side)<17*size+5)return {x,z,ship:s,reason:q.dud?'Dud':''}
 }
 }
 return p.time>=q.when?{...b,reason:'Open water'}:null
}
// Escort characters take a turn, then retrace their excursion to the route.
export function alertGroup(p,s){
 if(p.mode==='training'||p.escort||p.time<(p.coolOff||0))return false
 const guard=p.ships.find(a=>a.convoy===s.convoy&&a.type===3&&a.sunk===null&&!a.excursion)
 if(!guard)return false
 guard.excursion={x:guard.x,z:guard.z}
 guard.docked=false;guard.known=true
 p.lastSignal={x:p.x,z:p.z,time:p.time};p.guard=guard.i;p.escort=138;p.pulse=0;p.pass=0
 return true
}
export function recall(p){
 p.incoming=null;p.escort=0;p.coolOff=p.time+45;p.guard=-1
}
export function stepGuard(s,p,dt){
 if(!s.excursion)return false
 const chasing=s.i===p.guard&&p.escort>0
 const top=s.independent>=30*knot?Math.min(s.independent,37*knot):cruise(3,s.line??0)
 const pace=shipSpeed(s,chasing?top:Math.min(top,16))
 // Make room before turning a long hull after a bow impact.
 if(p.time<s.backOffUntil){
 const astern=move(s,s.course,-dt*Math.min(6,pace))
 if(!land(astern.x,astern.z))Object.assign(s,astern)
 return true
 }
 const hidden=chasing&&p.depth>11&&p.quiet&&Math.abs(p.speed)<4
 if(chasing&&(!hidden||!p.lastSignal))p.lastSignal={x:p.x,z:p.z,time:p.time}
 const lost=hidden?Math.max(0,p.time-p.lastSignal.time):0
 const search=lost>5?move(p.lastSignal,wrap(27*s.i+lost*3),Math.min(390,lost*4)):null
 const goal=chasing?(search||p):s.excursion,d=dist(s,goal)
 if(!chasing&&d<=pace*dt){Object.assign(s,s.excursion);delete s.excursion;return true}
 const heading=az(s,goal)
 const run=chasing&&p.incoming?.kind==='Ram'
 // Steer onto the passing arc instead of snapping broadside at close range.
 // Slow through tight turns so a committed run can line up with the boat.
 const passing=chasing&&!search&&!run&&d<245
 const aim=passing?heading+clamp((245-d)*1.12,0,124):heading
 s.course=!chasing&&d<25?heading:wrap(s.course+clamp(delta(aim-s.course),-dt*12,dt*12))
 const turn=Math.abs(delta(aim-s.course))
 const step=dt*pace*(run||passing?clamp(1-turn/95,.22,1):1)
 let pos=move(s,s.course,step)
 if(!chasing&&dist(pos,p)<115&&dist(s.excursion,p)>115){
 s.course=wrap(az(p,s)+90);pos=move(s,s.course,step)
 }
 if(!land(pos.x,pos.z))Object.assign(s,pos)
 else{
 const detour=move(s,s.course+90,dt*shipSpeed(s,10))
 if(!land(detour.x,detour.z))Object.assign(s,detour)
 else if(!chasing)s.course=wrap(s.course+90)
 }
 return true
}
export function pressure(p,dt){
 if(!p.escort)return 0
 const g=p.ships[p.guard]
 if(!g||g.sunk!==null){recall(p);return 0}
 p.escort-=dt
 if(p.escort<=0){recall(p);return 0}
 const range=dist(p,g)
 const q=p.incoming
 if(q){
 const ram=q.kind==='Ram',charge=q.kind==='Depth charge'
 // Ramming is resolved by hull contact. An expired run only reports a miss.
 if(p.time<q.end)return 0
 const miss=ram||q.to&&(dist(p,q.to)>(charge?52:26)||Math.abs(p.depth-q.level)>(charge?16:9))
 const loss=miss?0:q.loss
 p.impact={...q,time:p.time,loss}
 if(!ram&&q.to)p.splash={...q.to,time:p.time,miss:!loss,charge}
 p.incoming=null
 if(ram)g.backOffUntil=p.time+4
 return loss
 }
 if(p.depth>11&&p.quiet&&Math.abs(p.speed)<4&&p.lastSignal&&p.time-p.lastSignal.time>5)return 0
 if(range>510||p.time<p.pulse||p.difficulty===0)return 0
 const turn=p.pass||0
 const kind=p.depth>10||p.depth>2&&turn%2?'Depth charge':turn%2?'Ram':'Torpedo'
 if(kind==='Ram'&&range>190||kind==='Depth charge'&&range>220)return 0
 p.pass=turn+1
 const span=kind==='Ram'?14:kind==='Torpedo'?8:9
 p.pulse=p.time+span+(g.bridgeDamage?19:9)
 p.incoming={kind,x:g.x,z:g.z,to:{x:p.x,z:p.z},level:p.depth,name:g.name||'Escort',start:p.time,end:p.time+span,loss:[0,11,18,24][p.difficulty]+(kind==='Ram'?6:0)}
 return 0
}
export function decoy(p){
 if(!p.escort||!p.decoys||p.end)return false
 p.decoys--
 const q=p.incoming
 p.diversion={x:p.x,z:p.z,time:p.time}
 if(q?.kind==='Torpedo'){
 const u=clamp((p.time-q.start)/(q.end-q.start),0,1),to=q.to||p
 const src=move(q,az(q,to),dist(q,to)*u)
 p.diversion.track={from:src,to:move(p,p.heading+90,74),start:p.time,when:p.time+4}
 }
 recall(p)
 return true
}

export function alarm(p,source,record){
 if(p.mode==='training'||!source)return
 let fresh=false
 for(const s of p.ships){
 if(s.convoy!==source.convoy||s.sunk!==null||s.type===3)continue
 if(!s.breakAt||p.time>=s.flee){s.breakAt=p.time;s.breakOrigin=s.course;fresh=true}
 s.flee=p.time+110;s.alarm=true
 }
 if(alertGroup(p,source))record('Escort closing · '+p.ships[p.guard].name)
 else if(fresh)record('Convoy breaking formation')
}
