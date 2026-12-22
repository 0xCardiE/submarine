import {isEscort} from './ships'
import {sail,underway} from './handling'
import {remember,decide,steerClear,captain} from './decisions'
import {alertHelm,approachAngle,temperament,wakeTurn} from './seamanship'
import {listenForBoat,trackBoat} from './lookout'
import {barrelReach} from './gunner'
export {projectileSweep as sweep} from './shell'
import {classes,cruise,knot} from './ships'
import {setting,runTime} from './torpedo'
import {dist,move,az,land,clamp,delta,wrap} from './world'
export const hearts=classes.map(c=>c.hp)
export const vitality=s=>s.hp/(s.maxHp||2)
// A damaged ship keeps its own speed limit, independent of player speed.
// Units are metres per second. A half-strength hull can make about 1 kt.
export function shipSpeed(s,requested){
 const hull=clamp(vitality(s),0,1)
 const limp=Math.min(requested,2.4*hull*hull)
 const speed=limp+(requested-limp)*clamp((hull-.50)*2,0,1)
 if(s.disabled)return 0
 const pulse=.76+.24*Math.cos((s.progress||0)*.24)
 return s.engineDamage?speed*(s.failedSide?.32:.54)*pulse:speed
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
 const span=gun?1.8:runTime()
 const from=gun?move(move(p,p.heading,18),p.bearing,barrelReach(p.arc)):{x:p.x,z:p.z}
 return {arc:p.arc??30,damage:gun?1:4*count,when:p.time+span,start:p.time,gun,count,foam:p.foam,from,to:move(from,gun?p.bearing:p.heading,gun?gameReach(p.arc):setting().reach),dud:!gun&&p.unreliable&&Math.random()<.14}
}
export const fraction=(q,time)=>clamp((time-q.start)/(q.when-q.start),0,1)
export function at(q,time){
 const f=fraction(q,time)
 return {x:q.from.x+(q.to.x-q.from.x)*f,z:q.from.z+(q.to.z-q.from.z)*f}
}
// Escort characters take a turn, then retrace their excursion to the route.
export function alertGroup(p,s,fix=p){
 if(p.mode==='training'||p.escort||p.time<(p.coolOff||0))return false
 const guard=p.ships.filter(a=>a.convoy===s.convoy&&isEscort(a)&&a.sunk===null&&!a.disabled&&!a.engineDamage&&!a.docked&&vitality(a)>.28)
 .sort((a,b)=>a===s?-1:b===s?1:dist(fix,a)-dist(fix,b))[0]
 if(!guard)return false
 delete guard.coverReport
 guard.excursion={x:guard.x,z:guard.z}
 guard.docked=false;guard.known=true
 guard.sortie=p.time;delete guard.shear;delete guard.sweepStart
 const relative=delta(guard.course-az(guard,fix))
 guard.flank=Math.abs(relative)>12&&Math.abs(relative)<160?Math.sign(relative):temperament(guard)<.5?-1:1
 if(p.difficulty>=1){
 const rear=p.ships.filter(a=>isEscort(a)&&a!==guard&&a.sunk===null&&!a.disabled&&!a.excursion&&!a.docked&&vitality(a)>.32&&(a.convoy===s.convoy||p.difficulty>=2)&&dist(a,s)<3100)
 .sort((a,b)=>Number(b.convoy===s.convoy)-Number(a.convoy===s.convoy)||dist(a,s)-dist(b,s))[0]
 if(rear){
 rear.excursion={x:rear.x,z:rear.z};rear.flank=-guard.flank
 rear.sortie=p.time;rear.known=true
 p.screen={i:rear.i,convoy:s.convoy}
 }
 }
 p.sensor='Alert';p.suspicion=0;p.salvo=0
 const confirmed=listenForBoat(p,guard)
 p.lock=confirmed?1:0;p.searching=!confirmed;p.reportedSearch=false
 p.lastSignal={x:fix.x,z:fix.z,time:p.time};p.guard=guard.i;p.escort=[138,155,170,185][p.difficulty??1]+clamp((dist(guard,fix)-1400)/14,0,48);p.pulse=0;p.pass=0
 return true
}
export function recall(p){
 // Losing the boat ends the tracking, not the search. The last pursuers sweep the area.
 if(p.escort>0&&p.lastSignal&&p.difficulty)for(const i of [p.guard,p.screen?.i]){
 const s=p.ships[i],fix=p.diversion&&p.time-p.diversion.time<1?p.diversion:p.lastSignal
 if(s&&s.sunk===null&&!s.disabled&&s.excursion)s.hunt={x:fix.x,z:fix.z,time:p.time,until:p.time+[0,30,36,42][p.difficulty]+Math.min(60,dist(s,fix)/9)}
 }
 p.searching=false;p.lock=0;p.reportedSearch=false
 delete p.screen
 p.suspicion=0;delete p.sensor
 for(const s of p.ships)s.alertness=0
 p.incoming=null;p.escort=0;p.coolOff=p.time+45;p.guard=-1
}
// The support ship holds between the report and the weakest merchant.
// Reports take time to reach the pursuer and never grant a firing lock.
function screenGoal(p,s){
 const team=p.screen,lead=p.ships[p.guard]
 if(team.report&&team.report.time+3<=p.time){
 if(team.report.time>p.lastSignal.time){
 p.lastSignal=team.report
 if(lead)delete lead.sweepStart
 }
 delete team.report
 }
 if(!team.report&&p.time-p.lastSignal.time>2&&listenForBoat(p,s))
 team.report={x:p.x,z:p.z,time:p.time,course:p.heading,speed:p.speed}
 const cargo=p.ships.filter(a=>a.convoy===team.convoy&&!isEscort(a)&&a.sunk===null)
 .sort((a,b)=>vitality(a)-vitality(b)||dist(s,a)-dist(s,b))[0]
 team.protect=cargo?.i
 const last=p.lastSignal
 const angle=cargo?az(last,cargo):lead?az(last,lead)+180:s.course
 if(cargo){
 // Never let a fading report pull both guards off the merchant column.
 const gap=dist(last,cargo)
 if(gap>1050||p.searching&&p.time-last.time>6)
 return move(cargo,az(cargo,last)+s.flank*24,Math.min(480,gap*.42))
 }
 const radius=cargo?clamp(dist(last,cargo)*.55,190,690):260
 const sweep=p.searching?65*Math.sin((p.time-s.sortie)/14):0
 const point=move(last,angle+s.flank*(22+sweep),radius)
 if(lead&&dist(point,lead)<200)return move(lead,az(lead,point),250)
 return point
}
export function stepGuard(s,p,dt){
 if(!s.excursion)return false
 const chasing=s.i===p.guard&&p.escort>0
 const top=s.independent>=30*knot?Math.min(s.independent,37*knot):cruise(3,s.line??0)
 const pace=shipSpeed(s,chasing?top:Math.min(top,16))
 // Make room before turning a long hull after a bow impact.
 if(p.time<s.backOffUntil){
 sail(s,s.course,-Math.min(3,pace),dt)
 return true
 }
 // Escort groups outside the active engagement can cover their own ships
 // independently. Only the active pair use the player's attack warning queue.
 if(!chasing&&p.screen?.i!==s.i&&s.coverReport){
 const fix=s.coverReport
 const cargo=p.ships.filter(a=>a.convoy===s.convoy&&!isEscort(a)&&a.sunk===null&&!a.docked)
 .sort((a,b)=>vitality(a)-vitality(b)||dist(s,a)-dist(s,b))[0]
 if(!cargo||p.time>fix.time+105||s.engineDamage||vitality(s)<.3)delete s.coverReport
 else{
 const goal=move(cargo,az(cargo,fix),Math.min(390,dist(cargo,fix)*.42))
 const dodge=wakeTurn(p,s)
 const order=steerClear(p,s,dodge??az(s,goal),pace,[],dodge!=null)
 sail(s,order.angle,order.scale*(dodge!=null?pace:Math.min(pace,dist(s,goal)*.12)),dt)
 decide(s,p,'Cover','Local convoy warning')
 return true
 }
 }
 // Extra hunters circle the last fix instead of guarding a merchant.
 if(!chasing&&p.screen?.i!==s.i&&s.hunt){
 if(p.time>s.hunt.until||s.engineDamage||vitality(s)<.3)delete s.hunt
 else{
 const fix=p.escort&&p.lastSignal?p.lastSignal:s.hunt
 const goal=move(fix,137*s.i+(p.time*6)%360,!p.escort?330:p.searching?190:120)
 const dodge=wakeTurn(p,s)
 const order=steerClear(p,s,dodge??az(s,goal),pace,[],dodge!=null)
 const reach=dodge!=null?pace:Math.max(5,Math.min(shipSpeed(s,top),dist(s,goal)*.09))
 sail(s,order.angle,order.scale*reach,dt)
 decide(s,p,'Search','Joining the hunt')
 return true
 }
 }
 if(p.screen?.i===s.i){
 if(vitality(s)<.29||s.engineDamage)delete p.screen
 else{
 const goal=screenGoal(p,s),d=dist(s,goal)
 const dodge=wakeTurn(p,s)
 const order=steerClear(p,s,dodge??az(s,goal),pace,[],dodge!=null)
 const wanted=order.angle
 decide(s,p,dodge!=null?'Evade':'Cover',dodge!=null?'Wake sighted':'Protect vulnerable merchant')
 sail(s,wanted,order.scale*(dodge!=null?pace:Math.min(pace,d*.12)),dt)
 return true
 }
 }
 const goal=chasing?trackBoat(p,s,dt):s.excursion,d=dist(s,goal)
 const search=chasing&&p.searching
 const evasive=!chasing?wakeTurn(p,s):null
 if(!chasing&&evasive==null&&d<=Math.max(1,Math.abs(underway(s))*dt)){Object.assign(s,s.excursion);delete s.excursion;return true}
 const heading=az(s,goal)
 const run=chasing&&p.incoming?.kind==='Ram'
 // Steer onto the passing arc instead of snapping broadside at close range.
 // Slow through tight turns so a committed run can line up with the boat.
 const passing=chasing&&!search&&!run&&d<245
 const wanted=chasing?approachAngle(p,s,d,heading,search,run):evasive??heading
 const order=steerClear(p,s,wanted,pace,[],run||!!(s.evasion&&p.time<s.evasion.end))
 const aim=order.angle
 decide(s,p,!chasing?'Return':run?'Ram':search?'Search':'Pursue',!chasing?'Regain formation':search?'Last known position':'Local contact')
 const avoid=!chasing&&dist(s,p)<125&&listenForBoat(p,s)&&dist(s.excursion,p)>115
 const rudder=avoid?wrap(az(p,s)+90):aim
 const turn=Math.abs(delta(rudder-s.course))
 const finalPace=!chasing?Math.min(pace,Math.sqrt(Math.max(0,(s.pace||0)**2+.48*d))):pace
 const requested=finalPace*order.scale*(run||passing||!chasing?clamp(1-turn/130,.18,1):1)
 sail(s,rudder,requested,dt)
 return true
}
export function pressure(p,dt){
 if(!p.escort)return 0
 let g=p.ships[p.guard]
 const q=p.incoming
 if(q?.kind==='Ram'&&(!g||g.sunk!==null||g.disabled))p.incoming=null
 else if(q){
 const ram=q.kind==='Ram',charge=q.kind==='Depth charge'
 // Ramming is resolved by hull contact. An expired run only reports a miss.
 if(p.time<q.end)return 0
 const gun=q.kind==='Gun salvo'
 const targets=charge&&q.pattern?q.pattern:[q.to||p]
 const horizontal=Math.min(...targets.map(t=>dist(t,p)))
 const vertical=Math.abs(p.depth-q.level)
 const miss=ram||horizontal>(charge?34:gun?13:24)||vertical>(charge?12:gun?2:6)
 const loss=miss?0:charge?Math.max(1,Math.round(q.loss*(1-.46*horizontal/34-.38*vertical/12))):q.loss
 p.impact={...q,time:p.time,loss}
 if(!ram&&q.to)p.splash={...q.to,time:p.time,miss:!loss,charge}
 p.incoming=null
 if(ram)g.backOffUntil=p.time+4
 return loss
 }
 const rear=p.ships[p.screen?.i]
 if(p.screen&&(!rear||rear.disabled||rear.sunk!==null||rear.engineDamage))delete p.screen
 if(p.screen&&(!g||g.sunk!==null||!p.incoming&&(g.disabled||g.engineDamage||vitality(g)<.3))){
 p.guard=rear.i;g=rear;delete p.screen;delete g.sweepStart
 p.lock=0;p.searching=true;p.pulse=p.time+5
 }
 if(!g||g.sunk!==null||g.disabled&&!p.incoming){recall(p);return 0}
 const withdrawing=!!g.engineDamage||vitality(g)<.3
 const convoy=p.ships.filter(a=>a.convoy===g.convoy&&!isEscort(a)&&a.sunk===null&&!a.disabled)
 const gap=convoy.reduce((d,a)=>Math.min(d,dist(a,g)),Infinity)
 const leash=(p.screen?2600:1550)+[0,300,700,1100][p.difficulty]+(captain(g)==='Bold'?450:captain(g)==='Protective'?-300:0)
 const detached=convoy.length&&gap>leash&&p.time-g.sortie>28
 if(withdrawing||detached&&(p.searching||gap>leash+650)){
 decide(g,p,'Return',withdrawing?'Hull or propulsion damage':'Convoy beyond cover')
 recall(p);return 0
 }
 if(!detached&&p.lastSignal&&p.time-p.lastSignal.time<1&&!p.searching)p.escort=Math.max(p.escort,45)
 p.escort-=dt
 if(p.escort<=0){recall(p);return 0}
 if(p.time<p.pulse||!p.difficulty)return 0
 // Stagger the two ships' attacks so each threat has a readable warning.
 // A report from another ship alone is never a firing solution.
 const pair=p.screen&&rear?[g,rear]:[g]
 if(pair.length===2&&p.salvo%2)pair.reverse()
 for(const ship of pair){
 const lead=ship===g
 if(ship.disabled||p.time<ship.reloadUntil)continue
 if(lead&&(p.searching||p.lock<.55||p.lastSignal&&p.time-p.lastSignal.time>1))continue
 if(!listenForBoat(p,ship))continue
 const d=dist(p,ship),level=p.difficulty
 const forward=Math.abs(delta(az(ship,p)-ship.course))<56
 let kind
 if(p.depth>5){
 if(d>205)continue
 kind='Depth charge'
 }else if(lead&&d<180&&forward&&!ship.engineDamage&&p.depth<4){
 kind='Ram'
 }else if(d<=590&&p.depth<=5&&p.time>=(ship.tubeReady||0)){
 kind='Torpedo'
 }else if(p.depth<=1&&d<1200+level*180&&!ship.bridgeDamage){
 kind='Gun salvo'
 }else continue
 const gun=kind==='Gun salvo',ram=kind==='Ram',charge=kind==='Depth charge'
 const span=ram?15:gun?4+d/550:charge?8+p.depth*.1:6+d/65
 const n=p.salvo||0
 const aim=move(p,p.heading||0,(p.speed||0)*knot*span*(.35+.14*level))
 const spread=gun?(5+d*.013)*(1.36-.21*level):charge?7:4
 const to=move(aim,ship.course||0,spread*Math.sin(n*2.39+temperament(ship)*6.28))
 const pattern=charge?[to,...[-1,1].map(side=>move(to,(ship.course||0)+90,side*27))]:undefined
 const loss=gun?[0,7,10,14][level]:charge?[0,20,28,36][level]:[0,28,36,46][level]
 p.incoming={kind,x:ship.x,z:ship.z,to,pattern,level:p.depth,name:ship.name||'Escort',source:ship.i,start:p.time,end:p.time+span,loss}
 if(kind==='Torpedo')ship.tubeReady=p.time+56
 if(!gun&&!ram&&ship.flank){
 ship.shear={heading:az(ship,p)+ship.flank*(charge?65:85),end:p.time+6+temperament(ship)*4}
 ship.flank*=-1
 }
 ship.reloadUntil=p.time+span+(ship.bridgeDamage?19:gun?11:8)
 p.pulse=p.time+span+(pair.length===2?3:7)
 p.salvo=n+1;p.pass=(p.pass||0)+1
 break
 }
 return 0
}
export function decoy(p){
 if(!p.escort||!p.decoys||p.end)return false
 const q=p.incoming
 if(q&&(q.kind==='Gun salvo'||q.kind==='Depth charge'))return false
 p.decoys--
 p.diversion={x:p.x,z:p.z,time:p.time}
 if(q?.kind==='Torpedo'){
 const u=clamp((p.time-q.start)/(q.end-q.start),0,1),to=q.to||p
 const src=move(q,az(q,to),dist(q,to)*u)
 p.diversion.track={from:src,to:move(p,p.heading+90,74),start:p.time,when:p.time+4}
 }
 recall(p)
 return true
}

export function warnMerchant(p,s,fix,incident){
 const reported={x:fix.x,z:fix.z,time:p.time,difficulty:p.difficulty}
 if(!s.breakAt||p.time>=s.flee)alertHelm(reported,s)
 else{
 s.flee=Math.max(s.flee,p.time+110)
 if(Math.abs(delta(s.escapeCourse-az(fix,s)))>65)s.escapeCourse=az(fix,s)
 }
 remember(s,p,fix,incident)
 decide(s,p,'Alert','Convoy warning')
 s.alarm=true
}
// A hit gives a rough bearing, not the current coordinates of a submerged launcher.
export function impactReport(s,shot){
 const bearing=az(shot.to,shot.from)+(temperament(s)-.5)*26
 return {...move(s,bearing,850),error:440}
}
export function alarm(p,source,record,fix=p){
 if(p.mode==='training'||!source)return
 let fresh=false
 for(const s of p.ships){
 if(s.convoy!==source.convoy||s.sunk!==null||isEscort(s))continue
 if(s.docked||s.disabled)continue
 const local=s===source||dist(s,source)<480
 if(!local&&fix!==p){
 if(!s.radioOrder||s.radioOrder.at<=p.time){
 const delay=2+temperament(s)*4+(s.bridgeDamage?7:0)
 s.radioOrder={issued:p.time,at:p.time+delay,x:fix.x,z:fix.z,error:fix.error||0}
 }
 continue
 }
 fresh||=!s.breakAt
 warnMerchant(p,s,fix,true)
 }
 if(p.escort&&p.ships[p.guard]?.convoy===source.convoy&&p.searching&&p.time-p.lastSignal.time>4){
 p.lastSignal={x:fix.x,z:fix.z,time:p.time}
 delete p.ships[p.guard].sweepStart
 }
 if(p.escort&&p.ships[p.guard]?.convoy!==source.convoy){
 for(const a of p.ships)if(isEscort(a)&&a.convoy===source.convoy&&a.sunk===null&&!a.disabled&&!a.docked&&a.i!==p.screen?.i){
 a.coverReport={x:fix.x,z:fix.z,time:p.time}
 a.excursion??={x:a.x,z:a.z}
 }
 }
 if(alertGroup(p,source,fix)){
 record('Escort closing · '+p.ships[p.guard].name)
 if(p.screen)record('Distress call · '+p.ships[p.screen.i].name+' covering convoy')
 }
 else if(fresh)record('Convoy breaking formation')
}
