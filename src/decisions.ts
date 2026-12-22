import {isEscort} from './ships'
import {dist,move,az,wrap,delta,clamp,land,bottom,rad} from './world'
import {temperament,setback} from './seamanship'
import {classes} from './ships'
import {clearWater} from './lookout'
import {radius} from './spill'

// Captain identity is stable across saves. Risk is assessed from reports, never player coordinates.
const traits=['Cautious','Protective','Disciplined','Independent','Nervous','Experienced','Bold','Inexperienced']
export const captain=s=>traits[Math.floor(temperament(s)*traits.length)]
export const condition=s=>clamp(s.hp/(s.maxHp||2),0,1)
export function margin(s,p){
 const trait=captain(s)
 return [1330,1690,1530,600,1110,1260,1850,2100,1800,680][s.type]+(trait==='Cautious'||trait==='Nervous'?170:trait==='Bold'?-100:0)+
 (p.difficulty||0)*85+(s.burning||condition(s)<.6?180:0)
}
export function remember(s,p,fix,event=false){
 const memory=s.reports??=[]
 const previous=memory.findIndex(q=>!q.wreck&&dist(q,fix)<260)
 const hits=Math.min(4,(previous<0?0:memory.splice(previous,1)[0].hits)+Number(event))
 const q={x:fix.x,z:fix.z,time:p.time,hits,error:fix.error||0}
 memory.unshift(q);memory.length=Math.min(5,memory.length)
 s.danger=q
 delete s.join;delete s.pilot;delete s.intent
}
export function risks(s,p){
 const base=margin(s,p)
 const result=[]
 for(const q of s.reports??(s.danger?[s.danger]:[])){
 const life=1150+240*(p.difficulty||0)+(q.hits||0)*125
 const age=Math.max(0,p.time-q.time)
 if(age>=life)continue
 const radius=q.wreck?420*clamp(1-age/540,0,1):(base+Math.min(age*.6,280)+(q.hits||0)*95+(q.error||0))*clamp((life-age)/(life*.35),0,1)
 if(radius>0)result.push({...q,radius})
 }
 return result
}
export function decide(s,p,order,reason){
 if(s.decision?.order===order&&s.decision.reason===reason)return
 s.decision={order,reason,time:p.time}
 const log=s.decisions??=[]
 log.unshift(s.decision);log.length=Math.min(6,log.length)
}
export function safeLeg(a,b,risks){
 return risks.every(q=>setback(a,b,q)>=Math.min(dist(a,q)-3,q.radius)&&dist(b,q)>=q.radius)
}
export function draftFor(s){return [6,8,8,4,3,7,8,10,8,5][s.type]}
export function seaLeg(s,a,b){
 if(!clearWater(a,b)||land(b.x,b.z))return false
 const length=dist(a,b),min=Math.min(draftFor(s),bottom(a.x,a.z))
 for(let i=40;i<length;i+=80){
 const f=i/length
 if(bottom(a.x+(b.x-a.x)*f,a.z+(b.z-a.z)*f)<min)return false
 }
 return bottom(b.x,b.z)>=min
}
// Check projected hull clearance and shoals well before the turn. Reuse an order
// between helm updates to prevent alternating port/starboard decisions each frame.
export function steerClear(p,s,wanted,pace,hazards=[],urgent=false){
 if(s.pilot&&s.pilot.until>p.time&&Math.abs(delta(wanted-s.pilot.wanted))<9&&s.pilot.urgent===urgent)return s.pilot
 const nearby=p.ships.filter(b=>b!==s&&b.x!=null&&(b.sunk==null||p.time-b.sunk<75)&&dist(s,b)<850)
 const pools=(p.slicks||[]).filter(v=>v.lit!=null&&dist(s,v)<750)
 const reach=Math.max(105,pace*38),minimum=Math.min(draftFor(s),bottom(s.x,s.z))
 let best=-Infinity,angle=s.course,scale=0
 for(const offset of [0,18,-18,36,-36,60,-60,85,-85,110,-110,145,-145,180]){
 const course=wrap(wanted+offset),end=move(s,course,reach)
 let score=-Math.abs(offset)-.28*Math.abs(delta(course-s.course)),throttle=1
 for(const f of [.18,.38,.65,1]){
 const point=move(s,course,reach*f)
 const water=bottom(point.x,point.z)
 if(!water||water<minimum){score-=420*(1.2-f);throttle=f<.4?.12:.65;break}
 }
 for(const v of pools){
 const clearance=setback(s,end,v)-radius(v,p.time)
 if(clearance<65)score-=(s.type===1?4:2)*(65-clearance)
 }
 for(const q of hazards){
 const before=dist(s,q),after=dist(end,q)
 const cost=Math.min(before,q.radius)-setback(s,end,q)
 if(cost>0)score-=cost*1.6
 if(before<q.radius)score+=Math.min(reach,after-before)*.31
 }
 for(const b of nearby){
 const v=b.disabled||b.docked||b.sunk!=null?0:b.lastDrive??b.pace??0
 const x=b.x-s.x,z=b.z-s.z
 const dx=Math.sin(course*rad)*pace-Math.sin(b.course*rad)*v
 const dz=Math.cos(course*rad)*pace-Math.cos(b.course*rad)*v
 const time=clamp((x*dx+z*dz)/(dx*dx+dz*dz||1),0,38)
 if(!time)continue
 const room=72*(classes[s.type].span+classes[b.type].span)+20
 const gap=Math.hypot(x-time*dx,z-time*dz)
 if(gap<room){
 score-=(room-gap)*2.5
 if(gap<room*.7&&Math.abs(delta(az(s,b)-s.course))<75)throttle=Math.min(throttle,.42)
 }
 }
 if(score>best){best=score;angle=course;scale=throttle}
 if(!offset&&score>=-3)break
 }
 return s.pilot={wanted,angle,scale,urgent,until:p.time+(urgent?.45:1.75)}
}
export function escapeIntent(p,s,heading,threats){
 const danger=threats[0]
 if(!danger)return heading
 const trait=captain(s)
 const convoy=p.ships.filter(b=>b!==s&&b.convoy===s.convoy&&b.sunk===null&&!b.disabled)
 const cover=convoy.find(b=>isEscort(b)&&b.i!==p.guard&&dist(b,s)<2200)
 const leader=convoy.find(b=>!isEscort(b)&&b.i<s.i&&b.breakAt&&dist(b,s)<1100)
 const damaged=condition(s)<.55||s.engineDamage||s.burning
 const away=az(danger,s)
 if(trait==='Inexperienced')heading+=Math.sin(p.time*.1)*13
 if(trait==='Experienced')heading=s.escapeCourse+delta(heading-s.escapeCourse)*.45
 let goal=heading
 if(damaged){
 decide(s,p,'Seek shelter',s.burning?'Fire aboard':'Reduced mobility')
 goal=away+delta(heading-away)*.5
 }else if(s.type===2){
 decide(s,p,'Run clear','Preserve speed in open water')
 goal=s.escapeCourse
 }else if(s.type===4){
 decide(s,p,'Coastal escape','Prefer sheltered water')
 let best=-Infinity
 for(const shift of [0,28,-28,52,-52]){
 const probe=move(s,away+shift,440)
 if(!seaLeg(s,s,probe))continue
 const score=-Math.abs(delta(away+shift-heading))*.35-Math.min(60,bottom(probe.x,probe.z))
 if(score>best){best=score;goal=away+shift}
 }
 }else if(leader&&(s.type===5||trait==='Disciplined'||trait==='Protective')){
 decide(s,p,'Keep station','Follow convoy lead')
 goal=leader.goal??leader.course
 }else if(cover&&s.type!==1&&trait!=='Independent'){
 decide(s,p,'Seek cover','Stay on protected side of escort')
 goal=az(s,move(cover,away,800))
 }else{
 decide(s,p,s.type===1?'Protect cargo':'Break away',s.type===1?'Avoid fire and contact area':'Reported danger')
 }
 // Keep a useful outward component even when a companion is behind us.
 return wrap(away+clamp(delta(goal-away),-65,65))
}
