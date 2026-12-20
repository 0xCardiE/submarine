import {classes,cruise,knot} from './ships'
import {stepGuard,shipSpeed,alarm,recall} from './encounter'
import {land,dist,az,clamp,delta,wrap,move} from './world'
import lanes from './lanes.json'
export const docks=lanes.docks

const routes=lanes.lines.map(r=>{
 let ends=[0]
 for(let j=1;j<r.points.length;j++)ends.push(ends[j-1]+dist(r.points[j],r.points[j-1]))
 return {...r,ends,length:ends.at(-1)}
})
export const shipTypes=classes.map(c=>c.name)
export const tonnages=classes.map(c=>c.tons)
const roll='Marelia Aster Cigno Onda Argento StellaMaris Verena Cresta Novara Elara Eos Nerea Calypso Illyria PortoVenere Oriana Etruria Corallo Mirta Libeccio Dalia Indigo Altair Oceana Sabina Nives Doria Livia Aurora Castello Riva Kvarner Adriana Rialto Vega Selene Neva Estella Zephyr Elba Delfino Adria Esmeralda Volta Rosa Miramar Tramontana Allegra Luz Marina Nora Marlin Fiora Danica Bianca Sereno Cetina Dugi Liburna Nika Korana Skala Lavanda Medusa Amalfi Perla Nera Borea Chiara Neptunia Iris Allegro Lido Mirna Jadran Dalma Tisa Isola Tramonto Azzurro Silvia'.split(' ')
export const identity=(s)=>s.known?s.name:'Contact '+String(s.i+1).padStart(2,'0')
export const fleetName=(s)=>s.name||['Orione','Alba','Levante','Stella'][s.i]
const repeat=(n,m)=>(n%m+m)%m
export function lineAt(index,d){
 const r=routes[index],q=clamp(d,0,r.length)
 let j=1
 while(j<r.ends.length-1&&q>r.ends[j])j++
 const a=r.points[j-1],b=r.points[j],k=(q-r.ends[j-1])/(r.ends[j]-r.ends[j-1]||1)
 return {x:a.x+(b.x-a.x)*k,z:a.z+(b.z-a.z)*k,course:az(a,b),j}
}
export const laneFor=(area)=>routes.findIndex((r,i)=>i<lanes.services&&r.origin===['Komiža','Trieste','Pula','Dubrovnik','Bari','Otranto'][area])
export function sector(area){
 let index=laneFor(area)
 if(index<0)index=0
 const r=routes[index],d=Math.min(r.length*.4,4500),v=lineAt(index,d)
 // The inner Dubrovnik leg crosses a shoal. Use the outer anchorage.
 const offset=area===3?1050:0
 return {offset,base:lineAt(index,offset),name:r.origin,objective:v,out:[...r.points.slice(1,v.j),{x:v.x,z:v.z}],index,d}
}
// A displaced merchant turns back toward a moving point on its own route.
function breakAway(p,s,dt){
 if(s.type===3||(!s.breakAt&&!s.returning))return false
 const elapsed=p.time-s.breakAt
 let wanted,pace
 if(p.time<s.flee){
 const side=[-32,29,7,44][s.i%4]
 const turn=clamp((elapsed-s.i%3*1.6)/13,0,1)
 const escape=az(p,s)+side+17*Math.sin(elapsed*.083+s.i)
 wanted=wrap(s.breakOrigin+delta(escape-s.breakOrigin)*turn)
 pace=shipSpeed(s,s.independent??s.pace)
 s.returning=true;s.docked=false
 }else{
 const dest={...s};locate(dest,0)
 pace=shipSpeed(s,s.independent??s.pace*1.14)
 if(dist(s,dest)<=pace*dt){s.breakAt=0;s.returning=false;s.alarm=false;s.warned=false;return false}
 wanted=az(s,dest);if(dist(s,dest)<26)s.course=wanted
 }
 const turnRate=[4,3,3.8,5,7,3.2][s.type]*dt
 s.course=wrap(s.course+clamp(delta(wanted-s.course),-turnRate,turnRate))
 s.goal=wanted
 for(const v of [0,35,-35,85,-85,140,-140,180]){
 const next=move(s,s.course+v,pace*dt),look=move(s,s.course+v,50)
 if(!land(next.x,next.z)&&!land(look.x,look.z)){
 Object.assign(s,next);s.course=wrap(s.course+v);if(v)s.breakOrigin=wrap(s.breakOrigin+v)
 break
 }
 }
 return true
}
// Progress uses metres throughout the round trip, including the two port calls.
const dwell=s=>(s.layover??500)*s.pace
function locate(s,dt){
 const r=routes[s.line],length=r.length,stay=dwell(s)
 const x=repeat(s.progress,(length+stay)*2)
 const reverse=x>=length+stay
 const pos=reverse?Math.max(0,2*length+stay-x):Math.min(length,x)
 const at=lineAt(s.line,pos)
 s.docked=x>=length&&x<length+stay||x>=length*2+stay
 s.destination=reverse?r.origin:r.destination
 s.x=at.x;s.z=at.z
 const direction=wrap(at.course+(reverse?180:0))
 s.course=dt?wrap(s.course+clamp(delta(direction-s.course),-dt*4,dt*4)):direction
 s.goal=direction
}
// Fictional service timetables. Each column sails at the speed of its
// slowest merchant. Independent speeds apply once the column scatters.
const pairs=[[4,0],[1,0],[2,2],[4,4],[1,1],[0,2],[0,0],[4,1]]
function serviceSpeed(line,type){
 return cruise(type,line*7+Math.floor(line/8)+type)
}
export function populate(p,prev=null){
 const year=new Date(Date.UTC(1944,8,16)+((p.dayOffset||0)*86400+(p.start||0)+p.time)*1000).getUTCFullYear()
 const local=year>=1942?[5,1,0]:[4,0,1]
 let small=['training','battle'].includes(p.mode)
 p.ships.forEach((s,i)=>{
 Object.assign(s,{name:fleetName(s),type:i%4,known:p.mode==='training'||i===0&&p.mode!=='career',line:lanes.groups[p.zone][i%4],progress:0,observed:0,convoy:0})
 if(!small&&p.mode!=='career')s.pace=4.4+i*.34
 if(p.mode==='career'){
 const a=sector(p.zone)
 s.type=i===3?3:local[(i+(p.patrol||1)-1)%3]
 s.independent=cruise(s.type,p.zone+i+(p.patrol||1))
 s.name=classes[s.type].example
 s.line=a.index;s.progress=a.d+520+i*410;s.pace=s.independent
 locate(s,0)
 }
 })
 if(small)return
 if(p.mode==='career'&&p.ships.length){
 const pace=Math.min(...p.ships.map(s=>s.independent))
 for(const s of p.ships){s.pace=pace;locate(s,0)}
 }
 if(prev){
 for(const old of prev.ships.filter(s=>s.convoy>0)){
 const s={...old,excursion:null,breakAt:0,returning:false,alarm:false,warned:false,i:p.ships.length,flash:-20,flee:0,known:false,observed:0}
 if(s.sunk!==null)s.sunk=-100
 else{s.progress+=shipSpeed(s,s.pace)*(p.time-prev.time);locate(s,0)}
 p.ships.push(s)
 }
 return
 }
 for(let line=0;line<lanes.services;line++){
 const r=routes[line]
 for(let j=0;j<3;j++){
 const pair=pairs[line%pairs.length],type=j===2?3:pair[j]
 const i=p.ships.length,pace=Math.min(serviceSpeed(line,pair[0]),serviceSpeed(line,pair[1]))
 const independent=serviceSpeed(line,type),layover=1200+600*(line%4)
 const s={i,hp:2,course:0,goal:0,pace,flee:0,change:0,sunk:null,flash:-25,name:roll[line*3+j],type,independent,layover,convoy:line+1,line,known:false,observed:0,progress:(line%4===0?10:((line*.618+0.12)%1)*r.length)+j*420+pace*p.time}
 locate(s,0);p.ships.push(s)
 }}
}
export function convoyLimits(ships){
 const caps=new Map()
 for(const s of ships){
 if(s.sunk!==null||s.disabled||s.excursion||s.returning||s.breakAt||s.docked)continue
 caps.set(s.convoy,Math.min(caps.get(s.convoy)??Infinity,shipSpeed(s,s.pace)))
 }
 return caps
}
export function advanceTraffic(p,dt,record){
 if(p.mode==='training')return
 const caps=convoyLimits(p.ships)
 for(let s of p.ships){
 if(s.sunk!==null||s.disabled)continue
 // During an excursion the rendezvous must move slower than the ship.
 const offRoute=s.excursion||s.returning||s.breakAt
 const cruise=Math.min(shipSpeed(s,s.pace),caps.get(s.convoy)??Infinity)
 s.progress+=dt*(s.docked?s.pace:offRoute?cruise*.5:cruise)
 if(s.excursion){
 const back={...s};locate(back,0)
 s.excursion={x:back.x,z:back.z}
 if(stepGuard(s,p,dt))continue
 }
 if(s.line==null){s.line=lanes.groups[p.zone][s.i%4];s.progress=0}
 if(breakAway(p,s,dt))continue
 locate(s,dt)
 }
}
export function observe(s,p,dt){
 if(s.known)return
 s.observed=(s.observed||0)+dt
 if(s.observed>=3.2)s.known=true
}
function transition(s,caps){
 const r=routes[s.line],m=dwell(s)
 const at=repeat(s.progress,(r.length+m)*2)
 const next=[r.length,r.length+m,2*r.length+m,2*(r.length+m)].find(v=>v>at)
 const speed=s.docked?s.pace:Math.min(shipSpeed(s,s.pace),caps.get(s.convoy)??Infinity)
 return {seconds:(next-at)/speed,speed}
}
export function portNotice(p){
 if(p.mode!=='career')return ''
 const caps=convoyLimits(p.ships)
 const report=p.ships.filter(s=>s.convoy>0&&s.sunk===null&&!s.disabled&&!s.excursion&&!s.returning&&!s.breakAt)
 .map(s=>({s,...transition(s,caps)}))
 .sort((a,b)=>a.seconds+dist(p,a.s)/6-b.seconds-dist(p,b.s)/6)[0]
 if(!report)return ''
 const {s,seconds,speed}=report
 const eta=new Date((p.start+p.time+seconds)*1000).toISOString().slice(11,16)
 return s.destination+' · Convoy '+s.convoy+(s.docked?' sailing ':' due ')+eta+' · '+Math.round(speed/knot)+' kt'
}
export function shippingBoard(p){
 const caps=convoyLimits(p.ships)
 return p.ships.filter(s=>s.line!=null&&s.sunk===null&&(s.known||s.docked)).slice(0,12).map(s=>{
 const {seconds}=transition(s,caps)
 if(s.disabled)return [identity(s),'Disabled',s.destination,'Stopped']
 if(s.excursion||s.breakAt||s.returning)return [identity(s),'Diverted',s.destination,'Delayed']
 return [identity(s),s.docked?'Departs':'Arrives',s.destination,Math.ceil(seconds/60)]
 })
}
export function routesOnChart(c,X,Y){
 c.save();c.setLineDash([2,5]);c.strokeStyle='#9dcacb4f';c.lineWidth=1
 for(const r of routes.slice(0,lanes.services)){c.beginPath();for(let point of r.points)c.lineTo(X(point.x),Y(point.z));c.stroke()}
 c.restore()
}

// Fictional encounter states. Practice is isolated from live patrols.
export function updateWatch(p,dt,record,speak){
 if(p.mode==='training'||p.end||p.assignment?.service!=null&&(p.assignment.service!==1||p.assignment.arrived))return false
 if(p.depth>0){
 if(p.exposed){
 p.exposed=false
 if(p.surfaceAlert){
 p.surfaceAlert=false
 if(p.incoming||p.pass){record('Submerged · escort still searching')}
 else{recall(p);speak('Back under cover.');record('Submerged · contact broken')}
 }
 }
 return false
 }
 p.exposed=true
 if(p.escort||p.time<(p.coolOff||0))return false
 const visitor=p.ships.filter(s=>(!p.assignment?.intro||!s.convoy)&&s.sunk===null&&!s.docked&&dist(p,s)<2400).sort((a,b)=>dist(p,a)-dist(p,b))[0]
 if(!visitor)return false
 alarm(p,visitor,record)
 if(!p.escort)return false
 p.surfaceAlert=true
 speak('We have been spotted!')
 record('Spotted · '+identity(p.ships[p.guard])+' responding')
 return true
}

// Scenario layouts on the same port-to-port tracks shown by the chart.
// [service, distance along route, side, gap to lane, opening lead, merchant knots, class IDs]
const crossings=[
 [9,9100,1,890,490,[7],[0]],
 [0,64500,-1,1250,720,[8,10],[4,1]],
 [3,17200,1,1340,805,[10,11,16],[1,5,2]],
 [12,13300,-1,1050,615,[8,11],[0,5]],
 [11,9400,1,790,445,[6],[4]],
 [15,23000,-1,1130,730,[9,12],[0,1]],
 [7,43700,1,1020,550,[7,10,15],[0,1,2]],
 [15,30600,1,1410,865,[9,11,16],[1,5,2]],
 [9,9100,-1,965,390,[5,8],[4,4]],
 [0,64500,1,1120,1390,[20],[2]],
 [3,17200,-1,1170,870,[11,13],[5,1]]
] as const
// Patrols one and two start after the outbound passage on a surveyed lane.
// Reserve the exercise area so unrelated traffic cannot trigger an early alarm.
export function firstWatch(p){
 const first=p.patrol===1
 const [line,along,side]=crossings[p.zone]
 const point=lineAt(line,along),heading=wrap(point.course+side*90)
 const gap=first?580:760,lead=first?25:44,knots=first?5:7
 Object.assign(p,move(point,heading+180,gap))
 Object.assign(p,{depth:8,dive:8,speed:0,throttle:0,heading,course:heading,front:first?0:1,way:null,route:[],ground:null})
 const a=p.assignment
 Object.assign(a,{intro:true,point,route:[],task:first?4:5,done:false,opened:p.time})
 const r=routes[line]
 p.crossing={x:point.x,z:point.z,at:p.time+lead/(knots*knot),side:side===1?'right to left':'left to right',route:r.origin+' → '+r.destination,knots}
 for(const s of p.ships.filter(s=>!s.convoy)){
 const type=s.type===3?3:first?(s.i?0:4):(s.i?1:0)
 Object.assign(s,{line,type,name:classes[type].example,known:s.i===0,pace:knots*knot,independent:cruise(type,p.zone+s.i),progress:along-lead+(type===3?710:-s.i*285),lesson:true})
 locate(s,0)
 }
 p.bearing=az(p,p.ships[0])
 p.climateX=p.x;p.climateZ=p.z
}
export function openCrossing(p){
 const [line,along,side,gap,lead,knots,types]=crossings[p.episode]
 const centre=lineAt(line,along)
 const heading=wrap(centre.course+side*90)
 Object.assign(p,move(centre,heading+180,gap))
 p.course=p.heading=heading
 const pace=Math.min(...knots)*knot
 let slot=0
 for(const s of p.ships){
 if(s.type!==3)s.type=types[slot]
 s.name=classes[s.type].example
 if(slot>0&&s.type===types[0])s.name='Vela'
 s.independent=s.type===3?cruise(3,p.episode):knots[slot]*knot
 const offset=s.type===3?285:-slot++*325
 s.line=line;s.pace=pace;s.progress=along-lead+offset
 locate(s,0)
 }
 p.bearing=az(p,p.ships[0])
 const r=routes[line]
 p.crossing={x:centre.x,z:centre.z,at:p.time+lead/pace,side:side===1?'right to left':'left to right',route:r.origin+' → '+r.destination,knots:Math.min(...knots)}
}


// Bring the inspection assignment's traffic inbound past the rendezvous.
// Use the service's return leg so the ships keep moving after the meeting.
export function inspectionRun(p,subSpeed){
 const a=sector(p.zone),r=routes[a.index],pace=Math.min(7*knot,...p.ships.filter(s=>s.convoy===0).map(s=>s.independent??7*knot))
 const delay=(a.d-a.offset)/(subSpeed*knot)+125
 for(const s of p.ships.filter(v=>v.convoy===0)){
 s.line=a.index;s.pace=pace
 const offset=s.type===3?285:-s.i*325
 s.progress=2*r.length+dwell(s)-a.d-pace*delay+offset
 locate(s,0)
 }
 p.assignment.eta=p.time+delay
}

// Civilian sailings use charted island services and keep independent time.
export function ferries(time){
 return [7,8,22,10,4].map((id,i)=>{
 const r=routes[id],duration=r.length/5.5
 const clock=repeat(time-19800-i*700,86400)
 const phase=repeat(clock,2*duration+1200)
 const inbound=phase>duration+600
 const pos=Math.min(duration,inbound?phase-duration-600:phase)
 const away=clock<55000
 const q=lineAt(id,away?(inbound?duration-pos:pos)*5.5:0)
 return {...q,course:q.course+(inbound?180:0),moving:away&&pos<duration}
 })
}
