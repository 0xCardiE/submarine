import {dist} from './world'
import {fleet} from './endurance'

// Service orders use the same validated departure legs as the regional patrols.
export const voyages=[
 ['The orange flare',0,'Rescue operation','A fishing crew is adrift off Vis. Surface at the raft before the front arrives.','Take aboard',1320],
 ['The violin case',2,'Secret passenger','A courier needs passage to a waiting launch. Deliver her after dusk without raising an alarm.','Transfer courier',0],
 ['A winter parcel',1,'Supply run','A lighthouse tender needs fuel and medical stores. Hold alongside for 20 seconds to unload.','Unload supplies',0],
 ['No reply',3,'Lost submarine','Investigate the last report. Listen below the surface for 12 seconds at the buoy, then recover the floating log.','Recover log',0],
 ['The outer roads',4,'Harbour reconnaissance','Identify a passing vessel through the glass and return with the observation.','File sighting',0],
 ['One shaft',5,'Mechanical emergency','A fractured coupling limits speed to 5 kt. Collect the spare at the marker and bring it back to the yard.','Load spare',0],
 ['White water',2,'Storm patrol','Hold station in the storm for 30 seconds. Transmit the reading from the surface.','Send report',0],
 ['Night ferry',0,'Evacuation','A cutter is waiting with twelve islanders. Surface to board them, then get everyone home.','Board evacuees',1650],
 ['The long way home',1,'Returning home','Navigate back from the offshore marker on a damaged hull. Reach the gold base diamond on the surface.','Return',0]
] as const
export function prepare(p,id){
 const a=p.assignment,v=voyages[id]
 Object.assign(a,{service:id,task:6+id,opened:p.time,hold:0,limit:v[5],diversion:[0,2,5,7].includes(id),delay:0})
 if(id===1||id===7){
 // Advance the clock to the next evening without rewinding an existing career.
 const evening=id===1?70200:66600
 p.time+=(evening-(p.time+p.start)%86400+86400)%86400
 a.opened=p.time
 }
 if(id===5){p.hull=72;p.wear=.75}
 if(id===6)p.gale=true
 if(id===8){
 Object.assign(p,{...a.point,depth:0,dive:0,hull:57,wear:.84,battery:33})
 a.done=true
 }
 if(id===4){a.inspect=true;for(const s of p.ships){s.known=false;s.observed=0}}
 p.climateX=p.x;p.climateZ=p.z
}
export function serviceHint(p){
 const a=p.assignment,i=a.service
 if(a.done)return 'Return to '+a.port
 if(a.boarding)return 'Taking survivors aboard · '+Math.ceil(24-a.delay)+' s'
 if(dist(p,a.point)>210)return 'Follow the chart marker'
 if(i===3&&a.hold<12)return 'Submerge · listen '+Math.floor(a.hold)+'/12 s'
 if(i===4&&!a.seen)return 'Identify a passing ship'
 if(p.depth||p.dive)return 'Surface at marker'
 if(Math.abs(p.speed)>2)return 'Slow to 2 kt or less'
 if(i===2&&a.hold<20||i===6&&a.hold<30)return 'Hold position · '+Math.floor(a.hold)+' / '+(i===2?20:30)+' s'
 return voyages[i][4]
}
export function serviceTick(p,dt,record){
 const a=p.assignment,i=a.service
 if(a.done)return
 if(a.limit&&p.time-a.opened>a.limit)return 'Window missed'
 if(i===1&&p.escort)return 'Courier exposed'
 if(i===4&&p.ships.some(s=>s.known&&s.observed>=3))a.seen=true
 if(a.boarding){
 if(dist(p,a.point)>210||p.depth>0||p.dive>0||Math.abs(p.speed)>2){
 a.boarding=false;a.delay=0;record('Transfer interrupted · return to the marker')
 }else{
 a.delay+=dt
 if(a.delay>=24){
 a.boarding=false
 collect(p,true)
 record('Three additional people aboard · +75 · return to port')
 }
 }
 return
 }
 if(dist(p,a.point)>210)return
 if(!a.arrived){
 a.arrived=true;record('On station · '+serviceHint(p))
 if(i===3)p.dive=8
 else if(i!==4)p.dive=0
 }
 const stopped=Math.abs(p.speed)<=2
 if(i===3&&p.depth>2||[2,6].includes(i)&&p.depth===0&&stopped)a.hold+=dt
 if(i===3&&a.hold>=12&&!a.found){a.found=true;record('Signal located · surface to retrieve log')}
 if(i===4&&a.seen)p.dive=0
 if(p.time-a.opened>50&&!a.request&&a.diversion){
 a.request=true;record('Radio · additional survivors waiting here')
 }
}
export function collect(p,extra=false){
 const a=p.assignment,i=a.service
 if(a.done||serviceHint(p)!==voyages[i][4])return false
 if(extra&&a.request&&a.delay<24){a.boarding=true;return true}
 a.done=true
 const count=(i===0?5:i===7?12:0)+(extra&&a.request?3:0)
 a.passengers=count
 if(extra&&a.request){a.bonus=true;p.score+=75}
 p.saved=(p.saved||0)+count
 if(i===1)a.passengers=1
 if(i===5)p.wear=.35
 if(i===6)p.gale=false
 return true
}
export function archive(p,date){
 const h=p.history??=[]
 const previous=h.at(-1)
 if(previous?.patrol===p.patrol)return
 const award=p.saved?'Lifesaving medal':p.hull>=90?'Seamanship ribbon':p.hull<45?'Endurance citation':'Patrol star'
 const rank=p.score>=3600?'Captain':p.score>=1600?'Commander':p.score>=600?'Lieutenant commander':'Lieutenant'
 const d={date,patrol:p.patrol,boat:fleet[p.model].name+(p.veteran?' II':''),hull:p.hull,port:p.assignment?.port,kills:p.kills,saved:p.saved||0,tons:p.tonnage,miles:Math.round(p.logMetres/1852),award,rank,log:p.events.slice(0,18),bulletin:p.bulletin,order:p.assignment?.task}
 p.rank=rank
 h.push(d)
 for(const m of p.crew){
 m.patrols=(m.patrols||0)+1
 m.trust=Math.max(0,Math.min(100,(m.trust??45)+(p.hull>=85?8:3)+(p.saved?4:0)-(m.injury>20?7:0)))
 }
}
export const nextVoyage=(n)=>n<4?null:(n-4)%10===9?null:(n-4)%10
