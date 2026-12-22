import {isEscort,knot} from './ships'
import {az,clamp,delta,dist,land,move,wrap} from './world'
import {conditions,visibility} from './conditions'
import {clearWater,contactSense} from './lookout'
import {temperament} from './seamanship'
import {duration,vitality,alarm} from './encounter'
import {lost} from './breakage'

// Everything that shoots at the boat outside the two-ship duel in encounter.ts.
// Each gun, depth charge rack and aircraft keeps its own clock, so attacks overlap.
// mounts are hull stations on the 150-unit model, bow negative.
const main={
 3:{mounts:[-52,58],barrels:1,reload:7,reach:3000,loss:5,bore:0},
 9:{mounts:[-52,-37,46,58],barrels:1,reload:9,reach:3300,loss:5,bore:0},
 8:{mounts:[-49,-34,34,49],barrels:2,reload:14,reach:4400,loss:6,bore:1},
 7:{mounts:[-49,-34,34,49],barrels:3,reload:24,reach:5200,loss:9,bore:2}
}
// Bridge machine guns on merchants, flak batteries on the large warships.
const light={6:{reach:1250,reload:2.1},7:{reach:1050,reload:2.4},8:{reach:1050,reload:2.4},3:{reach:650,reload:2.8},9:{reach:700,reload:2.6}}
const rifle={reach:620,reload:3.8}
const linger=3.8
export const state=p=>p.war??={shells:[],planes:[]}
const peaceful=p=>!p.difficulty||p.mode==='training'||!!p.assignment?.intro||!!p.end||p.time<60&&p.mode==='career'

export function workingMounts(s){
 return (main[s.type]?.mounts||[]).filter(x=>!lost(s,'mount',x))
}
// A sinking crew keeps its guns while the deck is still above water.
export function fighting(s,time){
 if(s.docked)return false
 if(s.sunk===null)return s.type in main||s.type===6||vitality(s)>.2
 return time-s.sunk<duration(s)*.36&&!s.split&&!(s.blastAt&&time-s.sunk>s.blastAt)&&temperament(s)>.22
}
function roused(p,s){
 if(s.sunk!==null)return true
 if(p.escort&&p.ships[p.guard]?.convoy===s.convoy)return true
 return s.hunt||s.danger&&p.time-s.danger.time<260||s.breakAt&&p.time<s.flee||p.escort&&isEscort(s)
}
// Ranging improves with every salvo and starts again when the boat turns or changes speed.
function ranging(p,s){
 const f=s.fireAt
 if(!f||p.time-f.time>50||Math.abs(delta((p.heading||0)-f.heading))>24||Math.abs((p.speed||0)-f.speed)>3)
 s.fireAt={heading:p.heading||0,speed:p.speed||0,time:p.time,bracket:1}
 else{f.time=p.time;f.bracket=Math.max(.2,f.bracket*.76)}
 return s.fireAt.bracket
}
const scatter=(point,r,rng)=>move(point,rng()*360,r*(rng()+rng())*.72)
function fire(p,s,w,hooks,rng){
 const d=dist(p,s),gun=main[s.type],level=p.difficulty
 const small=light[s.type]||(gun?null:rifle)
 const due=gun&&p.time>=(s.nextShot||0),chatter=small&&d<small.reach&&p.time>=(s.nextBurst||0)
 if(!due&&!chatter||d>(gun?.reach||small.reach))return
 const sinking=s.sunk!==null
 // A periscope draws fire only when it is close enough to see.
 const sense=contactSense(p,s,w)
 if(!sense||!['Lookout','Radar'].includes(sense.kind)||p.depth>8.5){
 if(due)s.nextShot=p.time+1.5
 if(chatter)s.nextBurst=p.time+1
 return
 }
 if(!s.gunUntil||p.time>s.gunUntil+20){
 // Crews need a moment to man the guns and train them.
 s.gunUntil=p.time+30;s.nextShot=p.time+3+4*temperament(s);s.nextBurst=p.time+2+3*rng()
 return
 }
 s.gunUntil=p.time+30
 const rel=delta(az(s,p)-s.course),shake=(sinking?1.9:1)*(s.bridgeDamage?1.35:1)*[1,1.5,1.15,.85][level]*(1+.35*w.storm+.25*(1-w.day))
 const flight=1.3+d/540
 if(due){
 const mounts=workingMounts(s).filter(x=>x<0?Math.abs(rel)<135:Math.abs(rel)>45)
 s.nextShot=p.time+gun.reload*(sinking?1.5:1)*(s.bridgeDamage?1.3:1)*(.85+.3*rng())
 if(mounts.length&&!(p.incoming?.kind==='Gun salvo'&&p.incoming.source===s.i)){
 const bracket=ranging(p,s)
 const lead=move(p,p.heading||0,(p.speed||0)*knot*flight*[0,.65,.82,.95][level])
 const centre=scatter(lead,(8+d*.026)*bracket*shake,rng)
 mounts.forEach((x,k)=>{
 for(let b=0;b<gun.barrels;b++){
 const start=p.time+k*.42+b*.09
 state(p).shells.push({kind:'shell',source:s.i,mount:x,barrel:b,bore:gun.bore,x:s.x,z:s.z,h:15,to:scatter(centre,(7+d*.013)*shake,rng),start,end:start+flight,loss:gun.loss,name:s.name||'Warship'})
 }
 })
 s.lastGun=p.time
 hooks.sound('deck',s,gun.bore)
 if(!s.opened||p.time-s.opened>150){
 hooks.record((sinking?'Sinking ship still firing · ':'Under fire · ')+(s.known?s.name:'contact')+' · '+Math.round(az(p,s))+'°')
 if(!s.opened)hooks.alert()
 s.opened=p.time
 }
 }
 }
 if(chatter){
 s.nextBurst=p.time+small.reload*(.7+.6*rng())*(sinking?1.4:1)
 const hit=p.depth<=1.2&&rng()<.22*(1-d/small.reach)/shake
 const aim=hit?move(p,p.heading||0,rng()*40-20):scatter(p,(10+d*.04)*shake,rng)
 state(p).shells.push({kind:'light',source:s.i,mount:small===rifle?18:rng()<.5?-30:30,bore:-1,x:s.x,z:s.z,h:19,to:aim,start:p.time,end:p.time+.35+d/780,loss:hit?1:0,name:s.name||'Ship'})
 hooks.sound('burst',s,0)
 }
}
// More escorts join while the boat is tracked, and all search the last fix.
export function joinHunt(p){
 if(!p.escort||!p.lastSignal||p.time-p.lastSignal.time>8)return
 for(const s of p.ships){
 if(!isEscort(s)||s.i===p.guard||s.i===p.screen?.i||s.sunk!==null||s.disabled||s.docked||s.engineDamage||vitality(s)<.3)continue
 if(dist(s,p.lastSignal)>[0,3200,4800,6500][p.difficulty])continue
 if(!s.hunt&&!s.excursion)s.excursion={x:s.x,z:s.z}
 s.hunt={x:p.lastSignal.x,z:p.lastSignal.z,time:p.time,until:p.time+130}
 }
}
function racks(p,s,hooks,rng){
 if(!isEscort(s)||s.sunk!==null||s.disabled||p.depth<=5||p.time<(s.nextRack||0))return
 const lead=s.i===p.guard&&p.escort>0
 if(!lead&&!s.hunt&&s.i!==p.screen?.i)return
 const fix=p.lastSignal&&p.escort?p.lastSignal:s.hunt
 if(!fix)return
 const d=dist(p,s),heard=d<230&&contactSense(p,s)
 // The duel already gives the lead ship aimed patterns. Its racks fill the search.
 if(lead&&(!p.searching||p.incoming))return
 if(!heard&&dist(s,fix)>(p.escort?330:430))return
 const level=heard?clamp(p.depth+(rng()-.5)*[0,34,26,18][p.difficulty],8,120):12+rng()*48
 const aim=heard?scatter(p,[0,52,42,32][p.difficulty],rng):move(s,s.course+180,20)
 const fall=4.5+level*.1
 for(const side of [-1,1])state(p).shells.push({kind:'charge',source:s.i,bore:1,x:s.x,z:s.z,h:4,to:move(aim,s.course+90,side*24),start:p.time,end:p.time+fall+side*.35,level,loss:heard?11:8,name:s.name||'Escort'})
 s.nextRack=p.time+(heard?19:12)+7*rng()
 if(!s.racked||p.time-s.racked>90)hooks.record(heard?'Second escort attacking · depth charges':'Escort searching blind · depth charges')
 s.racked=p.time
}

// Aircraft. Fast enough to be on the boat in seconds, but blind below 10 m.
const cruise=82,ceiling=210
const flyable=w=>w.day>.3&&w.storm<.72&&w.fog<.7
function launch(p,from,heading,home,mission){
 const planes=state(p).planes
 planes.push({id:p.planes=(p.planes||0)+1,x:from.x,z:from.z,y:home>=0?22:ceiling,heading:wrap(heading),bank:0,pitch:0,home,mission,passes:0,bomb:mission!=='patrol'||planes.length%2===0,born:p.time,leg:'in',legAt:p.time,gun:0,hits:0})
}
function scramble(p,w,hooks,rng){
 const {planes}=state(p),war=p.war,up=planes.filter(a=>a.leg!=='fall').length
 if(!flyable(w))return
 for(const s of p.ships){
 if(s.type!==6||s.sunk!==null||s.docked||dist(p,s)>9000)continue
 s.wing??=8
 if(!s.wing||s.disabled||vitality(s)<.35||p.time<(s.launchedAt??-999)+(p.escort?16:120))continue
 const busy=planes.some(a=>a.home===s.i)
 const alerted=roused(p,s)&&(p.escort||s.danger&&p.time-s.danger.time<260)
 if(alerted?up>=[0,2,3,4][p.difficulty]:busy)continue
 // One fighter circles the carrier. The rest wait for a contact.
 s.wing--;s.launchedAt=p.time
 launch(p,move(s,s.course,80),s.course,s.i,alerted?'strike':'patrol')
 if(alerted)hooks.record('Carrier launching aircraft')
 }
 // Shore squadrons answer a convoy in trouble.
 if(p.escort&&!p.wasHunted&&p.time>=(war.shoreAt??0)&&war.call==null)
 war.call=rng()<[0,.6,.8,1][p.difficulty]?p.time+45+80*rng():Infinity
 if(!p.escort&&war.call===Infinity)delete war.call
 if(war.call<=p.time){
 delete war.call
 war.shoreAt=p.time+420
 const bearing=rng()*360,n=1+(p.difficulty>1||rng()<.4?1:0)
 for(let i=0;i<n&&up+i<4;i++)launch(p,move(p,bearing+i*7,4200+i*320),bearing+180,-1,'strike')
 hooks.record('Radio · aircraft called to the convoy')
 }
}
function flying(p,a,w,dt,hooks,rng){
 const age=p.time-a.legAt
 const to=leg=>{a.leg=leg;a.legAt=p.time}
 if(a.leg==='fall'){
 a.y-=dt*(14+age*16);a.bank+=dt*2.6;a.pitch=Math.min(.9,age*.4)
 Object.assign(a,move(a,a.heading,cruise*dt*.8))
 if(a.y<=0){
 state(p).shells.push({kind:'crash',bore:2,x:a.x,z:a.z,h:0,to:{x:a.x,z:a.z},start:p.time,end:p.time,loss:0,done:true})
 hooks.sound('splash',a,2);return false
 }
 return true
 }
 const home=a.home>=0?p.ships[a.home]:null,d=dist(p,a)
 const eye=visibility(w).boat
 const spotted=p.depth<=1.2?d<eye*1.05:p.depth<=9&&d<460
 if(spotted){
 if(!a.seen){
 hooks.alert();hooks.record('Aircraft attacking · '+Math.round(az(p,a))+'°');hooks.call('Incoming!')
 const guard=p.ships.filter(s=>isEscort(s)&&s.sunk===null&&!s.docked&&dist(s,p)<4200).sort((x,y)=>dist(x,p)-dist(y,p))[0]
 if(guard&&!p.escort)alarm(p,guard,hooks.record,{x:p.x,z:p.z})
 }
 a.seen={x:p.x,z:p.z,time:p.time}
 if(a.mission==='patrol'){a.mission='strike';if(a.leg!=='out')to('in')}
 }
 let goal,height=ceiling
 const target=a.seen&&p.time-a.seen.time<75?a.seen:a.mission==='strike'&&p.escort&&p.lastSignal&&p.time-p.lastSignal.time<90?p.lastSignal:null
 const spent=a.passes>=4||p.time-a.born>420
 if(a.leg==='home'||spent||a.mission==='strike'&&!target&&age>40){
 if(a.leg!=='home')to('home')
 goal=home&&home.sunk===null?home:move(a,a.heading,2000)
 if(home&&home.sunk===null?dist(a,home)<170:age>45&&d>3000){
 if(home&&home.sunk===null)home.wing=(home.wing||0)+1
 return false
 }
 if(age>150)return false
 }else if(a.mission==='patrol'||!target){
 const centre=home||p.lastSignal||p
 goal=move(centre,az(centre,a)+38,1150)
 }else if(a.leg==='out'){
 goal=move(target,a.heading,3000)
 if(age>7+2*(a.id%3))to('in')
 }else{
 const range=dist(a,target),off=delta(az(a,target)-a.heading)
 goal=target
 // Dive at the boat, then flatten out just above the masts.
 height=clamp(38+Math.max(0,range-120)*.2,38,ceiling)
 if(p.depth<=1.2&&range<880&&range>130&&Math.abs(off)<9&&p.time>=a.gun){
 a.gun=p.time+.42
 // Fall of shot walks up the sea and across the deck.
 const walk=(range-130)*.16
 const at=scatter(move(target,az(target,a),walk),7+range*.012,rng)
 const hit=walk<62&&rng()<[0,.14,.2,.27][p.difficulty]
 state(p).shells.push({kind:'strafe',source:-1,bore:-1,x:a.x,z:a.z,h:a.y-1,to:hit?move(p,p.heading||0,rng()*36-18):at,start:p.time,end:p.time+.28+range/900,loss:hit?2:0,name:'Aircraft'})
 hooks.sound('burst',a,1)
 }
 if(range<115||range<330&&Math.abs(off)>80){
 if(range<115){
 a.passes++
 if(a.bomb&&p.depth<14){
 a.bomb=a.passes<2&&rng()<.4
 const lead=move(target,p.heading||0,(p.depth<2?(p.speed||0)*knot*1.6:0))
 state(p).shells.push({kind:'bomb',source:-1,bore:2,x:a.x,z:a.z,h:a.y,to:scatter(lead,[0,46,36,27][p.difficulty],rng),start:p.time,end:p.time+1.7,level:3,loss:14,name:'Aircraft bomb'})
 }
 }
 to('out')
 }
 }
 const want=delta(az(a,goal)-a.heading),turn=clamp(want,-34*dt,34*dt)
 a.heading=wrap(a.heading+turn)
 a.bank+=((dt?clamp(turn/dt/34,-1,1):0)*1.05-a.bank)*Math.min(1,dt*2.5)
 const climb=clamp(height-a.y,-46*dt,26*dt)
 a.y+=climb;a.pitch+=((dt?-climb/dt/cruise:0)-a.pitch)*Math.min(1,dt*3)
 Object.assign(a,move(a,a.heading,cruise*dt))
 return true
}
// The crew's own gun picks the nearest aircraft inside the arc of the aft mount.
function defend(p,hooks,rng){
 const {planes}=state(p)
 const old=p.aa;delete p.aa
 if(p.manned||p.depth||p.dive||p.holdAA||(p.systems?.loss?.[19]||0)>=80)return
 const a=planes.filter(a=>a.leg!=='fall'&&a.leg!=='home'&&dist(a,p)<950&&Math.abs(delta(az(p,a)-p.heading))>50).sort((x,y)=>dist(x,p)-dist(y,p))[0]
 if(!a)return
 const range=dist(a,p)
 p.aa={aiming:true,aaYaw:Math.PI-delta(az(p,a)-p.heading)*Math.PI/180,aaPitch:Math.atan2(a.y,range),burst:old?.burst??-10}
 if(p.time<p.aa.burst+1.5)return
 p.aa.burst=p.time;hooks.sound('aa',p,0)
 if(rng()<[.10,.15,.21][p.model??1]*(1.25-range/1400)){
 a.hits++
 if(a.hits>1||rng()<.55){
 a.leg='fall';a.legAt=p.time;p.downed=(p.downed||0)+1
 hooks.record('Aircraft shot down');hooks.sound('hit',a,1)
 }else{a.leg='home';a.legAt=p.time;a.smoking=true;hooks.record('Aircraft hit · breaking off')}
 }
}
// Distance from the boat's hull, treated as a 58 m line.
export function hullGap(p,q){
 const r=dist(p,q),a=delta(az(p,q)-(p.heading||0))*Math.PI/180
 const along=Math.abs(r*Math.cos(a)),across=Math.abs(r*Math.sin(a))
 return Math.hypot(Math.max(0,along-29),across)
}
function land_(p,q,hooks){
 q.done=true
 const gap=hullGap(p,q.to)
 let loss=0
 if(q.kind==='shell'&&p.depth<=1.8)loss=gap<5?q.loss:q.bore&&gap<13?2:0
 else if((q.kind==='light'||q.kind==='strafe')&&p.depth<=1.2)loss=q.loss
 else if(q.kind==='bomb'&&p.depth<15)loss=gap<34?Math.max(1,Math.round(q.loss*(1-gap/40)*(1-p.depth/22))):0
 else if(q.kind==='charge'){
 const off=Math.abs(p.depth-q.level)
 loss=gap<30&&off<13?Math.max(1,Math.round(q.loss*(1-.5*gap/30-.4*off/13))):0
 }
 q.hit=loss>0
 if(q.kind==='charge')hooks.sound('charge',{...q.to,down:p.depth-q.level},1)
 else if(q.kind==='shell'||q.kind==='bomb')hooks.sound(q.kind==='bomb'?'charge':'splash',{...q.to,down:0},q.bore)
 if(q.kind==='charge'||q.kind==='bomb')p.splash={...q.to,time:p.time,charge:true,miss:!loss}
 if(loss)hooks.hurt(loss,q)
}
export function advanceWar(p,dt,hooks,rng=Math.random){
 const war=state(p)
 for(const q of war.shells)if(!q.done&&p.time>=q.end)land_(p,q,hooks)
 war.shells=war.shells.filter(q=>p.time<q.end+linger)
 if(p.end)return
 if(!peaceful(p)){
 const w=conditions(p)
 joinHunt(p)
 for(const s of p.ships){
 if(war.shells.length>150)break
 if(dist(s,p)>5200||!fighting(s,p.time)||!roused(p,s))continue
 fire(p,s,w,hooks,rng)
 racks(p,s,hooks,rng)
 }
 scramble(p,w,hooks,rng)
 war.planes=war.planes.filter(a=>flying(p,a,w,dt,hooks,rng))
 defend(p,hooks,rng)
 }else{war.planes=[];delete p.aa}
 p.wasHunted=p.escort>0
}
export const attackers=p=>(p.war?.planes||[]).filter(a=>a.seen&&!['fall','home'].includes(a.leg)&&p.time-a.seen.time<20)
// Saves may come from older builds or edited files. Drop anything malformed.
export function restoreWar(p){
 const ok=(q,keys)=>q&&keys.every(k=>Number.isFinite(q[k]))
 const war=p.war
 if(!war||!Array.isArray(war.shells)||!Array.isArray(war.planes)){delete p.war;return}
 war.shells=war.shells.filter(q=>ok(q,['x','z','start','end','loss'])&&ok(q.to,['x','z'])).slice(0,150)
 war.planes=war.planes.filter(a=>ok(a,['id','x','z','y','heading','born','legAt','passes'])&&(a.home<0||p.ships[a.home])).slice(0,6)
 // JSON writes Infinity as null.
 if(war.call===null)delete war.call
}
