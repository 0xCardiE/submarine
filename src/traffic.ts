import {stepGuard,shipSpeed,alarm,recall} from './encounter'
import {land,dist,az,clamp,delta,wrap,move} from './world'
import lanes from './lanes.json'
export const docks=lanes.docks
const routes=lanes.lines.map(r=>{
 let ends=[0]
 for(let j=1;j<r.points.length;j++)ends.push(ends[j-1]+dist(r.points[j],r.points[j-1]))
 return {...r,ends,length:ends.at(-1)}
})
export const shipTypes=['Cargo steamer','Coastal tanker','Passenger liner','Escort']
export const tonnages=[6200,3800,7600,1400]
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
 pace=shipSpeed(s,5.4+s.pace*.58)
 s.returning=true;s.docked=false
 }else{
 const dest={...s};locate(dest,0)
 pace=shipSpeed(s,Math.max(s.pace*1.65,7))
 if(dist(s,dest)<=pace*dt){s.breakAt=0;s.returning=false;s.alarm=false;s.warned=false;return false}
 wanted=az(s,dest);if(dist(s,dest)<26)s.course=wanted
 }
 s.course=wrap(s.course+clamp(delta(wanted-s.course),-dt*5,dt*5))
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
function locate(s,dt){
 const r=routes[s.line],length=r.length,dwell=500*s.pace
 const x=repeat(s.progress,(length+dwell)*2)
 const reverse=x>=length+dwell
 const pos=reverse?Math.max(0,2*length+dwell-x):Math.min(length,x)
 const at=lineAt(s.line,pos)
 s.docked=x>=length&&x<length+dwell||x>=length*2+dwell
 s.destination=reverse?r.origin:r.destination
 s.x=at.x;s.z=at.z
 const direction=wrap(at.course+(reverse?180:0))
 s.course=dt?wrap(s.course+clamp(delta(direction-s.course),-dt*4,dt*4)):direction
 s.goal=direction
}
export function populate(p,prev=null){
 let small=['training','battle'].includes(p.mode)
 p.ships.forEach((s,i)=>{
 Object.assign(s,{name:fleetName(s),type:i%4,known:p.mode==='training'||i===0&&p.mode!=='career',line:lanes.groups[p.zone][i%4],progress:0,observed:0,convoy:0})
 if(!small&&p.mode!=='career')s.pace=4.4+i*.34
 if(p.mode==='career'){
 const a=sector(p.zone)
 s.line=a.index;s.progress=a.d+520+i*410;s.pace=2.8
 locate(s,0)
 }
 })
 if(small)return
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
 let i=p.ships.length,pace=3.7+(line%5)*.49
 const s={i,hp:2,course:0,goal:0,pace,flee:0,change:0,sunk:null,flash:-25,name:roll[line*3+j],type:j===2?3:(line+j)%3,convoy:line+1,line,known:false,observed:0,progress:(line%4===0?10:((line*.618+0.12)%1)*r.length)+j*420+pace*p.time}
 locate(s,0);p.ships.push(s)
 }}
}
export function advanceTraffic(p,dt,record){
 if(p.mode==='training')return
 for(let s of p.ships){
 if(s.sunk!==null)continue
 // During an excursion the rendezvous must move slower than the ship.
 const offRoute=s.excursion||s.returning||s.breakAt
 const cruise=shipSpeed(s,s.pace)
 s.progress+=dt*(offRoute&&cruise<s.pace?cruise*.5:cruise)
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
export function shippingBoard(p){
 return p.ships.filter(s=>s.line!=null&&s.sunk===null&&(s.known||s.docked)).slice(0,12).map(s=>{
 const r=routes[s.line],m=s.pace*500
 let at=repeat(s.progress,(r.length+m)*2)
 let next=[r.length,r.length+m,2*r.length+m,2*(r.length+m)].find(v=>v>at)
 return [identity(s),s.docked?'Moored':'Under way',s.destination,Math.ceil((next-at)/(s.docked?s.pace:shipSpeed(s,s.pace))/60)]
 })
}
export function routesOnChart(c,X,Y){
 c.save();c.setLineDash([2,5]);c.strokeStyle='#9dcacb4f';c.lineWidth=1
 for(const r of routes.slice(0,lanes.services)){c.beginPath();for(let point of r.points)c.lineTo(X(point.x),Y(point.z));c.stroke()}
 c.restore()
}

// Fictional encounter states. Practice is isolated from live patrols.
export function updateWatch(p,dt,record,speak){
 if(p.mode==='training'||p.end)return false
 if(p.depth>0){
 if(p.exposed){
 p.exposed=false
 if(p.surfaceAlert){p.surfaceAlert=false;recall(p);speak('Back under cover.');record('Submerged · contact broken')}
 }
 return false
 }
 p.exposed=true
 if(p.escort||p.time<(p.coolOff||0))return false
 const visitor=p.ships.filter(s=>s.sunk===null&&!s.docked&&dist(p,s)<2400).sort((a,b)=>dist(p,a)-dist(p,b))[0]
 if(!visitor)return false
 alarm(p,visitor,record)
 if(!p.escort)return false
 p.surfaceAlert=true
 speak('We have been spotted!')
 record('Spotted · '+identity(p.ships[p.guard])+' responding')
 return true
}
