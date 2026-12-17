import {classes,cruise,knot} from './ships'
import {dist,move,az,land,clamp,delta,wrap} from './world'
export const hearts=classes.map(c=>c.hp)
export const vitality=s=>s.hp/(s.maxHp||2)
// A damaged ship keeps its own speed limit, independent of player speed.
// Units are metres per second. A half-strength hull can make about 1 kt.
export function shipSpeed(s,requested){
 const hull=clamp(vitality(s),0,1)
 return hull===1?requested:Math.min(requested,2.4*hull*hull)
}
export function outfit(s){
 if(!s.maxHp){s.maxHp=hearts[s.type];s.hp=Math.ceil(s.hp*s.maxHp/2)}
}
// Arcade courses are fixed in the world. They never store a contact or follow one.
export const sinkTime=70
export const gameReach=(arc=30)=>Math.round(180+16.2*arc)
export function play(p,gun,count){
 const span=gun?1.8:38
 return {arc:p.arc??30,damage:gun?1:4*count,when:p.time+span,start:p.time,gun,count,foam:p.foam,from:{x:p.x,z:p.z},to:move(p,gun?p.bearing:p.heading,gun?gameReach(p.arc):3950),dud:!gun&&p.unreliable&&Math.random()<.14}
}
export const fraction=(q,time)=>clamp((time-q.start)/(q.when-q.start),0,1)
export function at(q,time){
 const f=fraction(q,time)
 return {x:q.from.x+(q.to.x-q.from.x)*f,z:q.from.z+(q.to.z-q.from.z)*f}
}
// Sweep in small steps even on the fast chart clock, using the silhouette of each game piece.
export function sweep(q,p,dt){
 const a=at(q,p.time-dt),b=at(q,p.time)
 const steps=Math.max(1,Math.ceil(dist(a,b)/9))
 const actors=p.ships.filter(s=>s.sunk===null&&Math.abs(s.x-b.x)+Math.abs(s.z-b.z)<(q.gun?270:660))
 for(let i=1;i<=steps;i++){
 const x=a.x+(b.x-a.x)*i/steps,z=a.z+(b.z-a.z)*i/steps
 if(land(x,z))return {x:a.x+(b.x-a.x)*(i-1)/steps,z:a.z+(b.z-a.z)*(i-1)/steps,reason:'Shore'}
 if(q.gun&&(p.time<q.when||i<steps))continue
 for(const s of actors){
 const size=classes[s.type].span/.92,angle=s.course*Math.PI/180
 const dx=x-s.x,dz=z-s.z,along=dx*Math.sin(angle)+dz*Math.cos(angle),side=dx*Math.cos(angle)-dz*Math.sin(angle)
 if(Math.hypot(Math.max(0,Math.abs(along)-56*size),side)<(q.gun?28:17)*size+5)return {x,z,ship:s,reason:q.dud?'Dud':''}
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
 p.guard=guard.i;p.escort=138;p.pulse=0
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
 const goal=chasing?p:s.excursion,d=dist(s,goal)
 if(!chasing&&d<=pace*dt){Object.assign(s,s.excursion);delete s.excursion;return true}
 const heading=az(s,goal)
 s.course=!chasing&&d<25?heading:wrap(s.course+clamp(delta(heading-s.course),-dt*12,dt*12))
 if(chasing&&d<215){
 // Leave the escort visible during its close pass.
 s.course=wrap(s.course+dt*27)
 if(d<145)s.course=wrap(heading+123)
 }
 const step=dt*pace
 let pos=move(s,s.course,step)
 if(chasing&&dist(pos,p)<145&&dist(pos,p)<d)pos=move(s,heading+123,step)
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
 if(p.incoming){
 if(p.time<p.incoming.end)return 0
 p.impact={...p.incoming,time:p.time}
 p.incoming=null
 return p.impact.loss
 }
 if(dist(p,g)>510||p.time<p.pulse||!p.difficulty)return 0
 p.pulse=p.time+15
 p.incoming={x:g.x,z:g.z,name:g.name||'Escort',start:p.time,end:p.time+4,loss:[0,11,18,24][p.difficulty]}
 return 0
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
