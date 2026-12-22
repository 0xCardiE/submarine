import {az,clamp,delta,dist,move,wrap} from './world'
import {conditions} from './conditions'
import {isEscort} from './ships'

// Air raids. Aircraft search, attack in turn and leave. Ordnance is flown in
// game space, so a turn, a dive or a burst of flak changes where it lands.
export const types={
 bomber:{name:'Bomber',speed:68,turn:20,hp:11,load:6,run:92,span:9},
 torpedo:{name:'Torpedo plane',speed:59,turn:24,hp:8,load:1,run:23,span:7},
 // Carrier fighters fly in warfare.ts. The flak gun needs their size and speed.
 fighter:{name:'Fighter',speed:82,turn:34,hp:5,load:0,run:38,span:7}
}
export const fishSpeed=21
const rad=Math.PI/180
const grade=p=>clamp(Math.round(p.difficulty||0),0,3)
const sigma=()=>Math.random()+Math.random()+Math.random()-1.5
export const surfaced=p=>p.depth===0&&!p.dive
// Drawn effects only. Nothing here is saved with the patrol.
export const sky={fx:[] as any[]}
export function effect(p,kind,at,y=0,size=1){
 sky.fx.push({kind,x:at.x,z:at.z,y,size,time:p.time})
 if(sky.fx.length>60)sky.fx.shift()
}

export function exposed(p){
 if(p.end||p.assignment?.intro)return false
 if(p.mode==='career')return p.patrol>=3
 return grade(p)>=1&&['patrol','free','battle'].includes(p.mode)
}
const pause=p=>(300+Math.random()*240)*[1.3,1,.85,.7][grade(p)]

export function launchRaid(p,count=0,kinds:string[]=[]){
 const season=p.mode==='career'?Math.min(2,p.patrol/6):.6
 count||=clamp(1+Math.floor(Math.random()*(.9+.55*grade(p)+season)),1,4)
 const from=Math.random()*360
 const start=move(p,from,2900)
 // A search line, not a homing beacon. A boat that hides can be missed.
 const goal=move(p,Math.random()*360,Math.random()*320)
 p.raid={start:p.time,sun:Math.random()<.35,mark:{x:p.x,z:p.z},lost:0,bombs:[],fish:[],planes:Array.from({length:count},(_,i)=>{
 const kind=kinds[i]||(Math.random()<.42?'torpedo':'bomber')
 const at=move(move(start,from+90,(i-(count-1)/2)*75),from,i*55)
 return {id:i,kind,...at,y:185+i*14,heading:az(at,goal),bank:0,pitch:0,hp:types[kind].hp,load:types[kind].load,state:'search',goal,wait:i*9,err:null}
 })}
 return p.raid
}
const steer=(q,want,rate,dt)=>{
 const turn=clamp(delta(want-q.heading),-rate*dt,rate*dt)
 q.heading=wrap(q.heading+turn)
 q.bank+=(clamp(turn/Math.max(dt,.001)/rate,-1,1)*.95-q.bank)*(1-Math.exp(-dt*3))
}
const climb=(q,want,dt)=>{
 const d=clamp(want-q.y,-24*dt,15*dt)
 q.y+=d;q.pitch+=(clamp(d/Math.max(dt,.001)/70,-.4,.25)-q.pitch)*(1-Math.exp(-dt*4))
}
const velocity=p=>({x:Math.sin(p.heading*rad)*(p.speed||0)*.514,z:Math.cos(p.heading*rad)*(p.speed||0)*.514})
// Distance from a point to the pressure hull, seen from above.
export function hullGap(p,q){
 const a=p.heading*rad,x=q.x-p.x,z=q.z-p.z
 const along=x*Math.sin(a)+z*Math.cos(a),across=x*Math.cos(a)-z*Math.sin(a)
 return Math.hypot(Math.max(0,Math.abs(along)-32),Math.max(0,Math.abs(across)-2.4))
}
export function intercept(from,mark,v,speed){
 const x=mark.x-from.x,z=mark.z-from.z
 let t=Math.hypot(x,z)/speed
 for(let i=0;i<5;i++)t=Math.hypot(x+v.x*t,z+v.z*t)/speed
 return {x:mark.x+v.x*t,z:mark.z+v.z*t,t}
}
// One hit from either gun. True when the aircraft is finished.
export function strikePlane(p,q,hooks,damage=1){
 if(q.state==='falling')return false
 q.hp-=damage;q.shaken=p.time
 if(q.hp<=0){
 q.state='falling';q.fall=0;q.spin=Math.random()<.5?-1:1;q.load=0
 p.downed=(p.downed||0)+1
 effect(p,'blast',q,q.y,.8);hooks.sound?.('hit',q)
 hooks.record(types[q.kind].name+' shot down');hooks.down?.(q);return true
 }
 if(q.hp<=types[q.kind].hp*.3&&!q.hurt){
 q.hurt=true
 if(q.load&&Math.random()<.35){q.state='home';hooks.record(types[q.kind].name+' damaged · breaking off')}
 }
 return false
}

function flyPlane(p,q,dt,hooks){
 const raid=p.raid,k=types[q.kind],v=raid.lost?{x:0,z:0}:velocity(p),mark=raid.mark
 q.px=q.x;q.py=q.y;q.pz=q.z
 if(q.state==='falling'){
 q.fall+=dt;q.pitch=Math.max(-1.1,q.pitch-dt*.42);q.bank+=q.spin*dt*(.9+q.fall*.5)
 q.heading=wrap(q.heading+q.spin*dt*16)
 q.y-=dt*(4+17*q.fall);Object.assign(q,move(q,q.heading,k.speed*.92*dt))
 if(q.y<=0){
 q.gone=true;effect(p,'crash',q,0,1.5);hooks.sound?.('crash',q)
 if(surfaced(p)&&hullGap(p,q)<7)hooks.hit(14,'Aircraft crash',q)
 }
 return
 }
 const d=dist(q,mark)
 if(q.state==='search'){
 steer(q,dist(q,q.goal)<90?q.heading:az(q,q.goal),k.turn,dt)
 if(dist(q,q.goal)<90)q.state='home'
 }else if(q.state==='hold'){
 q.wait-=dt
 // Circle out of easy reach until the aircraft ahead has made its run.
 steer(q,az(q,move(mark,az(mark,q)+(q.id%2?-28:28),1250)),k.turn,dt);climb(q,150+q.id*16,dt)
 if(q.wait<=0){q.state='attack';q.err=null}
 }else if(q.state==='attack'){
 const level=grade(p),shaken=p.time-(q.shaken??-99)<2.5
 q.err??={x:sigma()*[52,36,26,19][level],z:sigma()*[52,36,26,19][level],a:sigma()*[4.4,2.8,1.8,1.1][level]}
 if(q.kind==='bomber'){
 const fall=Math.sqrt(2*Math.max(1,q.y)/9.81),eta=Math.max(0,d/k.speed)
 const aim={x:mark.x+v.x*eta+q.err.x,z:mark.z+v.z*eta+q.err.z}
 const left=dist(q,aim),want=az(q,aim),reach=k.speed*fall
 steer(q,want,k.turn,dt);climb(q,d<1150?k.run:150,dt)
 if(left<=reach+24){
 if(Math.abs(delta(want-q.heading))<13){
 q.drops=3;q.next=0;q.state='release'
 if(!q.told){q.told=true;hooks.record('Bombs falling · '+deg(az(p,q)))}
 }else{q.state='away';q.out=0}
 }
 }else{
 const goal=intercept(q,mark,v,fishSpeed),want=az(q,goal)
 steer(q,want,k.turn,dt);climb(q,d<1500?k.run:120,dt)
 if(d<760&&d>430&&q.y<42&&Math.abs(delta(want-q.heading))<4){
 q.load=0;q.state='away';q.out=0
 raid.fish.push({x:q.x,z:q.z,y:q.y,vy:0,air:k.speed,heading:wrap(q.heading+q.err.a+(shaken?sigma()*7:0)),run:0})
 hooks.record('Torpedo in the water · '+deg(az(p,q)));hooks.warn?.('Torpedo',q)
 }else if(d<=430){q.state='away';q.out=0}
 }
 }else if(q.state==='release'){
 climb(q,k.run,dt);steer(q,q.heading,k.turn,dt);q.next-=dt
 if(q.next<=0&&q.drops>0){
 // Accurate flak throws the last corrections off.
 const shake=p.time-(q.shaken??-99)<2.5?22:0
 q.drops--;q.load--;q.next=.34
 raid.bombs.push({x:q.x+sigma()*shake,z:q.z+sigma()*shake,y:q.y-2,vy:0,speed:k.speed,heading:q.heading})
 hooks.sound?.('whistle',q)
 }
 if(!q.drops){q.state='away';q.out=0}
 }else if(q.state==='away'){
 q.out+=dt;climb(q,q.kind==='torpedo'?70:120,dt)
 steer(q,q.out>2.2&&d<850?az(mark,q)+(q.id%2?18:-18):q.heading,k.turn,dt)
 if(d>1000||q.out>26){q.state=q.load?'attack':'home';q.err=null}
 }else{
 steer(q,az(p,q),k.turn*.7,dt);climb(q,q.hurt?70:170,dt)
 if(dist(q,p)>2900)q.gone=true
 }
 Object.assign(q,move(q,q.heading,k.speed*(q.hurt?.88:1)*dt))
}
const deg=n=>String(Math.round(wrap(n))%360).padStart(3,'0')+'°'

// Damage from an explosion near the hull. Water above the boat protects it.
export function blastLoss(p,gap){
 const cover=clamp(1-p.depth/28,0,1)
 const raw=gap<3?21:gap<27?10*(1-(gap-3)/24):0
 return Math.round(raw*cover*[.4,.8,1,1.2][grade(p)])
}
function ordnance(p,dt,hooks){
 const raid=p.raid
 for(const b of raid.bombs){
 b.vy+=9.81*dt;b.y-=b.vy*dt;Object.assign(b,move(b,b.heading,b.speed*dt))
 if(b.y>0)continue
 b.gone=true
 const gap=hullGap(p,b),loss=blastLoss(p,gap)
 effect(p,gap<3&&p.depth<1?'blast':'bomb',b,0,1);p.splash={x:b.x,z:b.z,time:p.time,charge:true};hooks.sound?.('bomb',b)
 if(loss>0)hooks.hit(loss,gap<3?'Bomb hit':'Near miss',b)
 else raid.missed=true
 }
 raid.bombs=raid.bombs.filter(b=>!b.gone)
 for(const f of raid.fish){
 if(f.y>0){
 f.vy+=9.81*dt;f.y-=f.vy*dt;Object.assign(f,move(f,f.heading,f.air*dt))
 if(f.y<=0){f.y=0;effect(p,'splash',f,0,.7);hooks.sound?.('splash',f);f.from={x:f.x,z:f.z}}
 continue
 }
 // Small steps, so a fast clock cannot carry it through the boat.
 for(let left=fishSpeed*dt;left>0&&!f.gone;left-=1.5){
 const step=Math.min(1.5,left);Object.assign(f,move(f,f.heading,step));f.run+=step
 if(p.depth<6.5&&f.run>60&&hullGap(p,f)<1.2){
 f.gone=true;effect(p,'blast',f,0,1.6);hooks.hit(Math.round([14,27,34,41][grade(p)]),'Torpedo hit',f)
 }
 }
 if(f.run>1500)f.gone=true
 if(f.gone)continue
 // Tell the crew once the danger has passed.
 const off=Math.abs(delta(az(f,p)-f.heading))
 if(!f.past&&off>95&&dist(f,p)>70){f.past=true;hooks.record('Torpedo passed clear')}
 }
 raid.fish=raid.fish.filter(f=>!f.gone)
}
// The crew fights the mount when nobody else is at it.
function crewFire(p,dt,hooks){
 const raid=p.raid,q=nearest(p)
 raid.aiming=false
 if(!q||p.aa||p.holdAA||p.manned||!surfaced(p)||(p.systems?.loss?.[19]||0)>=80)return
 const range=Math.hypot(dist(p,q),q.y)
 if(range>950)return
 raid.aiming=true
 raid.aaYaw=Math.PI-delta(az(p,q)-p.heading)*rad;raid.aaPitch=Math.atan2(q.y,dist(p,q))
 if(p.time<(raid.burst??-9)+1.6)return
 raid.burst=p.time;hooks.sound?.('burst',p)
 if(!raid.opened){raid.opened=true;hooks.record('AA crew engaging')}
 const odds=[.17,.2,.27][p.model??1]*(1.15-range/1100)
 for(let i=0;i<4;i++)if(Math.random()<odds&&strikePlane(p,q,hooks))break
}
export function nearest(p){
 return p.raid?.planes.filter(q=>q.state!=='falling'&&q.state!=='home').sort((a,b)=>dist(p,a)-dist(p,b))[0]
}
export const threat=p=>!!p.raid?.seen&&(!!nearest(p)||p.raid.fish.some(f=>!f.past)||p.raid.bombs.length>0)

// rate is the clock speed. A long fast passage must not become one endless raid.
export function airWatch(p,dt,hooks,rate=1){
 if(!p.raid){
 if(!exposed(p))return
 p.raidIn??=200+Math.random()*120
 p.raidIn-=dt*Math.min(1,3/Math.max(1,rate))
 if(p.raidIn>0)return
 const weather=conditions(p)
 if(weather.day<.4||weather.storm>.72||p.depth>12||p.ground){p.raidIn=60;return}
 // Fighters from a carrier or the shore already have the boat busy.
 if(p.war?.planes?.some(a=>a.seen||a.mission==='strike')){p.raidIn=45;return}
 launchRaid(p)
 }
 const raid=p.raid
 if(p.depth<3){raid.mark={x:p.x,z:p.z};raid.lost=0}
 else raid.lost+=dt
 const q=nearest(p)
 if(!raid.warning&&q&&p.depth<=9&&dist(q,p)<(raid.sun?1450:2400)){
 raid.warning=true;hooks.slow();hooks.record((raid.sun?'Out of the sun · ':'')+(raid.planes.length>1?raid.planes.length+' aircraft':'Aircraft')+' approaching · '+deg(az(p,q)));hooks.warn?.('Aircraft',q);hooks.call('Incoming!')
 }
 if(!raid.seen&&q){
 const see=p.depth<1?1550:p.depth<=9?330:0
 if(raid.planes.some(v=>v.state==='search'&&dist(v,p)<see)){
 raid.seen=true;hooks.slow();hooks.record('Aircraft attacking · man the flak or dive');hooks.call('We have been spotted!')
 raid.planes.forEach(v=>{if(v.state==='search')v.state=v.wait?'hold':'attack'})
 const escort=p.ships?.find(s=>isEscort(s)&&s.sunk===null&&!s.disabled&&!s.docked&&dist(s,p)<3500)
 if(escort)hooks.alarm?.(escort)
 }
 }
 for(const v of raid.planes)flyPlane(p,v,dt,hooks)
 raid.planes=raid.planes.filter(v=>!v.gone)
 ordnance(p,dt,hooks);crewFire(p,dt,hooks)
 if(raid.seen&&raid.lost>26&&raid.planes.some(v=>!['home','falling'].includes(v.state))){
 raid.planes.forEach(v=>{if(v.state!=='falling')v.state='home'})
 hooks.record('Aircraft lost contact')
 }
 if(!raid.planes.length&&!raid.bombs.length&&!raid.fish.length){
 if(raid.warning)hooks.record('Skies clear')
 delete p.raid;p.raidIn=pause(p)
 }
}
