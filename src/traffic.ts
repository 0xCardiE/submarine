import {isEscort} from './ships'
import {helm as steer,engine,underway} from './handling'
import {captain,condition,decide,escapeIntent,remember,risks,safeLeg,seaLeg,steerClear} from './decisions'
import {escapeHelm,wakeTurn,alertHelm,temperament} from './seamanship'
import {approach,passingOrders,passAlongside} from './passing'
import {clearWater,contactSense} from './lookout'
import {conditions,visibility} from './conditions'
import {classes,cruise,knot} from './ships'
import {stepGuard,shipSpeed,alarm,recall,warnMerchant} from './encounter'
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
// Pick a fixed intercept on a safe outbound leg. Do not chase a moving point
// behind the ship. Validate the approach AND the lane after joining.
function rejoin(p,s,threats){
 const r=routes[s.line],stay=dwell(s),period=2*(r.length+stay)
 const at=repeat(s.progress,period),reverse=at>=r.length+stay
 const pos=reverse?Math.max(0,2*r.length+stay-at):Math.min(at,r.length)
 const damage=condition(s)<.6||s.engineDamage||s.burning
 const choices=[]
 const radius=dist(s,lineAt(s.line,pos))
 for(const sign of [reverse?-1:1,reverse?1:-1]){
 const divert=sign!==(reverse?-1:1)
 const left=sign>0?r.length-pos:pos
 const along=Math.min(left,Math.max(4500,radius+4200))
 const stride=Math.max(300,along/26)
 for(let offset=Math.min(left,300);;offset=Math.min(along,offset+stride)){
 const mark=pos+offset*sign
 const dest=lineAt(s.line,mark)
 const ahead=lineAt(s.line,mark+sign*900)
 if(safeLeg(s,dest,threats)&&safeLeg(dest,ahead,threats)&&seaLeg(s,s,dest)){
 const turn=Math.abs(delta(az(s,dest)-s.course))
 const remaining=left-offset
 const portBias=damage||s.type===4?Math.min(9000,remaining)*.37:0
 const cost=dist(s,dest)+turn*(s.type===2?10:4)+portBias+
 (divert?(damage?350:s.type===1?950:2000):0)
 choices.push({x:dest.x,z:dest.z,cost,divert,progress:sign>0?mark:2*r.length+stay-mark,
 destination:sign>0?r.destination:r.origin})
 }
 if(offset>=along)break
 }
 }
 choices.sort((a,b)=>a.cost-b.cost)
 s.options=choices.filter((a,i)=>!i||a.divert!==choices[0].divert).slice(0,2)
 const best=choices[0]
 if(!best)return null
 decide(s,p,best.divert?'Divert':'Rejoin',best.divert?'Safer return leg':'Clear approach and onward lane')
 best.damaged=!!damage
 s.destination=best.destination
 return best
}
function breakAway(p,s,dt){
 if(isEscort(s)||(!s.breakAt&&!s.returning))return false
 const elapsed=p.time-s.breakAt
 if(s.danger&&p.depth<=1&&p.time-s.danger.time>=12&&dist(s,p)<Math.min(1450,visibility(conditions(p)).boat)&&clearWater(s,p)){
 remember(s,p,p)
 s.flee=Math.max(s.flee,p.time+48)
 if(Math.abs(delta(s.escapeCourse-az(p,s)))>65)s.escapeCourse=az(p,s)
 }
 const threats=risks(s,p)
 const evade=wakeTurn(p,s)
 if(s.join&&!safeLeg(s,s.join,threats))delete s.join
 if(s.join&&(s.join.damaged!==!!(condition(s)<.6||s.engineDamage||s.burning)))delete s.join
 if(!s.join&&p.time>=s.flee&&p.time>=(s.checkLane||0)){
 s.checkLane=p.time+18
 s.join=rejoin(p,s,threats)
 }
 const dest=s.join
 let pace=shipSpeed(s,s.independent??s.pace*(dest?1.14:1))
 let wanted
 if(evade!=null){
 wanted=evade
 decide(s,p,'Evade','Wake sighted')
 }else if(!dest){
 s.escapeCourse??=s.danger?az(s.danger,s):s.course
 wanted=escapeHelm(s,p,elapsed)
 if(p.time>=s.respondAt){
 if(!s.intent||p.time>=s.intent.until){
 s.intent={until:p.time+2,heading:escapeIntent(p,s,wanted,threats)}
 }
 wanted=s.intent.heading
 }
 const ramp=clamp((p.time-(s.respondAt??s.breakAt))/9,0,1)
 const variation=1-(s.type===2?.01:.04+.04*(p.difficulty??1))*(.5+.5*Math.sin(elapsed*.119+temperament(s)*6))
 pace=Math.min(pace,shipSpeed(s,s.pace)*(1-ramp)+pace*ramp*variation)
 }else{
 if(dist(s,dest)<=Math.abs(underway(s))*dt+.15){
 s.progress=dest.progress;s.breakAt=0;s.returning=false;s.alarm=false;s.warned=false
 s.diverted=dest.divert
 delete s.join;delete s.pilot;delete s.evasion
 decide(s,p,'Recovering','Reached safe lane')
 return false
 }
 wanted=az(s,dest)
 }
 // One nearby master can stand by a damaged merchant after the threat
 // recedes. Break off on a new alarm or when the casualty is beyond help.
 if((p.difficulty>=2||captain(s)==="Protective")&&s.type!==2&&s.danger&&p.time-s.danger.time>55&&dist(s,s.danger)>950&&s.hp>.75*s.maxHp){
 const casualty=p.ships.find(a=>a.convoy===s.convoy&&!isEscort(a)&&a.sunk===null&&a.hp<.48*a.maxHp&&
 a.hp>.16*a.maxHp&&dist(s,a)<510&&!a.burning&&(!a.helperUntil||a.helperUntil>p.time&&a.helper===s.i))
 if(casualty){
 casualty.helper=s.i;casualty.helperUntil??=p.time+24+24*temperament(s)
 if(dist(s,casualty)<300&&!s.burning&&dist(s,s.danger)>1250)casualty.aidUntil=p.time+2
 if(dist(s,casualty)>160){pace*=.55;decide(s,p,"Stand by","Damaged convoy member")}
 }
 }
 if(dest&&evade==null&&s.decision?.order==='Evade')decide(s,p,dest.divert?'Divert':'Rejoin','Wake passed')
 const near=dest&&evade==null&&dist(s,dest)<Math.max(22,pace*10)
 const order=steerClear(p,s,wanted,pace,evade==null?threats:[],evade!=null)
 pace*=order.scale
 const helm=near?wanted:order.angle
 s.goal=helm
 const error=Math.abs(delta(helm-s.course))
 if(dest&&evade==null){
 // Begin slowing before the intercept, leaving room to swing onto the lane.
 const distance=dist(s,dest)
 pace=Math.min(pace,Math.sqrt(.11*distance+(error<10?s.pace*s.pace:0)))
 if(error>12)pace=Math.min(pace,distance*.008)
 }
 if(error>60)pace*=.4
 steer(s,helm,dt)
 const next=move(s,s.course,engine(s,pace,dt)*dt)
 if(!land(next.x,next.z))Object.assign(s,next)
 else {s.motionSpeed=0;delete s.pilot}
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
 if(!dt)s.course=direction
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
 const s={...old,motionSpeed:undefined,motionYaw:0,coverReport:null,radioOrder:null,nextReport:0,reviewLane:0,checkLane:0,reports:[],pilot:null,join:null,decision:null,decisions:[],options:[],alertness:0,pingAt:null,echoUntil:0,danger:null,evasion:null,seenWake:null,excursion:null,breakAt:0,returning:false,alarm:false,warned:false,i:p.ships.length,flash:-20,flee:0,known:false,observed:0}
 if(s.sunk!==null)s.sunk=-100
 else{s.progress+=shipSpeed(s,s.pace)*(p.time-prev.time);locate(s,0)}
 p.ships.push(s)
 }
 return
 }
 for(let line=0;line<lanes.services;line++){
 const r=routes[line]
 for(let j=0;j<3;j++){
 const pair=line===15?[8,1]:pairs[line%pairs.length]
 const type=j===2?(line%4===3?9:3):pair[j]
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
 const orders=passingOrders(p.ships,p.time)
 for(let s of p.ships){
 if(s.sunk!==null)continue
 if(s.disabled){decide(s,p,'Stopped','Propulsion lost');continue}
 // During an excursion the rendezvous must move slower than the ship.
 if(s.radioOrder&&s.radioOrder.at<=p.time){
 const msg=s.radioOrder;delete s.radioOrder
 if(!s.docked&&(!s.danger||s.danger.time<msg.issued))warnMerchant(p,s,msg,true)
 }
 const offRoute=s.excursion||s.returning||s.breakAt
 const order=orders.get(s)
 if(offRoute){delete s.offset;delete s.passingUntil;s.hold=0}
 const cruise=Math.min(shipSpeed(s,s.pace),caps.get(s.convoy)??Infinity)*approach(s,order,dt)
 if(!offRoute&&!s.docked){
 const evade=wakeTurn(p,s)
 if(evade!=null){
 const wake=s.evasion.origin??s
 if(isEscort(s)){
 s.excursion={x:s.x,z:s.z}
 decide(s,p,'Evade','Incoming wake')
 }else{
 alertHelm({x:wake.x,z:wake.z,time:p.time,difficulty:p.difficulty},s)
 remember(s,p,wake,true)
 }
 }
 }
 if(s.excursion)s.progress+=dt*cruise*.5
 if(s.excursion){
 const back={...s}
 if(!p.escort||s.i!==p.guard&&s.i!==p.screen?.i){
 const peers=p.ships.filter(a=>a.convoy===s.convoy&&a.line===s.line&&!isEscort(a)&&a.sunk===null&&!a.disabled&&!a.breakAt&&!a.docked)
 if(peers.length){
 const front=p.ships.find(a=>a.convoy===s.convoy&&isEscort(a)&&a.sunk===null&&!a.disabled)
 back.progress=front===s?Math.max(...peers.map(a=>a.progress))+360:Math.min(...peers.map(a=>a.progress))-360
 }
 }
 locate(back,0)
 if(back.progress!==s.progress&&dist(s,back)<35)s.progress=back.progress
 s.excursion={x:back.x,z:back.z}
 if(stepGuard(s,p,dt))continue
 }
 if(s.line==null){s.line=lanes.groups[p.zone][s.i%4];s.progress=0}
 if(!s.docked&&!isEscort(s)&&!s.breakAt&&s.reports?.length&&p.time>=(s.reviewLane||0)){
 s.reviewLane=p.time+10
 const ahead={...s,progress:s.progress+850};locate(ahead,0)
 const hazards=risks(s,p)
 if(!hazards.length){s.reports=[];delete s.danger;decide(s,p,'Underway','Reports expired')}
 else if(!safeLeg(s,ahead,hazards)){
 const q=hazards.find(q=>!safeLeg(s,ahead,[q]))
 const previous=s.danger
 alertHelm({x:q.x,z:q.z,time:p.time,difficulty:p.difficulty},s)
 s.danger=previous
 delete s.intent;delete s.pilot
 }
 }
 const returning=!!(s.breakAt||s.returning)
 if(breakAway(p,s,dt))continue
 if(s.docked)s.motionSpeed=0
 const pace=s.docked?s.pace:engine(s,cruise,dt)
 if(!returning)s.progress+=dt*Math.max(0,pace)
 locate(s,dt)
 delete s.passingHeading
 passAlongside(s,order,p.time,dt,pace)
 steer(s,s.passingHeading??s.goal,dt)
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
 p.exposed=p.depth<=1
 const old=p.suspicion||0
 p.suspicion=0
 if(p.time<(p.coolOff||0))return false
 const w=conditions(p)
 let source=null
 for(const s of p.ships){
 if(s.sunk!==null||s.docked||s.disabled||p.assignment?.intro&&s.convoy)continue
 const guard=isEscort(s),d=dist(p,s)
 if(d>3500){s.alertness=0;continue}
 if(guard&&p.difficulty&&!s.bridgeDamage&&p.depth>1&&d<850&&
 (p.escort&&(p.guard===s.i||p.screen?.i===s.i)||s.alertness>.32||p.difficulty>=2&&d<470)){
 s.pingAt??=p.time+6+s.i%5
 if(p.time>=s.pingAt){
 s.echoUntil=p.time+2.6
 s.pingAt=p.time+18-2*p.difficulty+4*temperament(s)
 p.ping={time:p.time,bearing:az(p,s),range:d}
 }
 }else delete s.pingAt
 if(s.excursion&&(p.guard===s.i||p.screen?.i===s.i)){s.alertness=0;continue}
 const sample=contactSense(p,s,w)
 const seconds=sample?.kind==='Lookout'?4:sample?.kind==='Radar'?7:sample?.kind==='Sonar'?4:11
 s.alertness=clamp((s.alertness||0)+dt*(sample?
 (.65+sample.strength*1.35)*(.85+.15*p.difficulty)/seconds:-.085),0,1)
 if(p.escort){
 // Other convoys keep their own lookouts while a pursuit is in progress.
 if(s.alertness>=1&&sample&&p.time>=(s.nextReport||0)){
 s.nextReport=p.time+25;s.alertness=0
 const fix={x:p.x,z:p.z,error:sample.kind==='Engines'?220:65}
 if(fix.error>100)Object.assign(fix,move(p,s.course,160))
 alarm(p,s,record,fix)
 }
 continue
 }
 if(s.alertness>p.suspicion){
 p.suspicion=s.alertness;source=s
 if(sample)p.sensor=sample.kind
 }
 }
 if(!source||p.escort)return false
 if(p.suspicion<1){
 // The nearest escort leaves station to look at a doubtful contact.
 if(p.difficulty&&old<.45&&p.suspicion>=.45&&p.mode!=='training'){
 const scout=p.ships.filter(s=>isEscort(s)&&s.sunk===null&&!s.docked&&!s.disabled&&!s.engineDamage&&!s.excursion&&s.convoy===source.convoy&&dist(s,p)<3800).sort((a,b)=>dist(a,p)-dist(b,p))[0]
 if(scout){
 scout.excursion={x:scout.x,z:scout.z}
 scout.hunt={...move(p,temperament(scout)*360,260),time:p.time,until:p.time+75}
 record('Escort turning to investigate');return true
 }
 }
 if(old<.25&&p.suspicion>=.25){record(p.sensor+' · possible detection');return true}
 return false
 }
 const sensor=p.sensor
 alarm(p,source,record,{x:p.x,z:p.z})
 for(const s of p.ships)s.alertness=0
 p.suspicion=0
 if(!p.escort){p.coolOff=p.time+35;return true}
 p.sensor=sensor
 p.pulse=p.time+4
 speak('We have been spotted!')
 record(sensor+' contact · '+identity(p.ships[p.guard])+' responding')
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
 [3,17200,-1,1170,870,[11,13],[5,1]],
 [15,30600,1,1480,950,[17,12],[6,1]],
 [15,23000,-1,1550,1320,[22,26],[7,8]],
 [3,17200,1,1250,1540,[27],[8]]
] as const
// Patrols one and two start after the outbound passage on a surveyed lane.
// Reserve the exercise area so unrelated traffic cannot trigger an early alarm.
export function firstWatch(p){
 const first=p.patrol===1
 const [line,along,side]=crossings[p.zone]
 const point=lineAt(line,along),heading=wrap(point.course+side*90)
 const gap=first?580:760,lead=first?62:112,knots=first?5:7
 Object.assign(p,move(point,heading+180,gap))
 Object.assign(p,{depth:8,dive:8,speed:0,throttle:0,heading,course:heading,front:first?0:1,way:null,route:[],ground:null})
 const a=p.assignment
 Object.assign(a,{intro:true,point,route:[],task:first?4:5,done:false,opened:p.time})
 const r=routes[line]
 p.crossing={x:point.x,z:point.z,at:p.time+lead/(knots*knot),side:side===1?'right to left':'left to right',route:r.origin+' → '+r.destination,knots}
 for(const s of p.ships.filter(s=>!s.convoy)){
 const type=isEscort(s)?3:first?(s.i?0:4):(s.i?1:0)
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
 if(!isEscort(s))s.type=types[slot]
 else if(p.episode>=11)s.type=9
 s.name=classes[s.type].example
 if(slot>0&&s.type===types[0])s.name='Vela'
 s.independent=isEscort(s)?cruise(s.type,p.episode):knots[slot]*knot
 const offset=isEscort(s)?285:-slot++*325
 s.line=line;s.pace=pace;s.progress=along-lead+offset
 locate(s,0)
 }
 if(p.difficulty>=1&&(types.length>=3||p.episode===11||p.episode===12)||p.difficulty>=2&&types.length===2&&!p.assignment)rearEscort(p)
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
 const offset=isEscort(s)?285:-s.i*325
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

// Place a rear escort on the same navigable lane behind the last merchant.
export function rearEscort(p){
 const group=p.ships.filter(s=>!s.convoy)
 const guard=group.find(s=>isEscort(s))
 if(!guard||group.filter(s=>isEscort(s)).length>1)return
 const progress=Math.min(...group.map(s=>s.progress))-330
 const rear={...guard,type:3,name:'Bora',i:p.ships.length,progress,independent:cruise(3,p.episode+3)}
 locate(rear,0)
 p.ships.push(rear)
 if(p.mode==='battle')p.quota=p.ships.length
}
