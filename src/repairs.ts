import {blocked,parts,patched,plant,repairRate,zone} from './plant'
import {skill} from './crew'

// One crew, one list. The crew works on the first job that is possible, so the
// captain decides what gets fixed first and what has to wait.
export const effects=['Slower under water','Slower under water','Slower','Slower','Turns slowly','Slow to change depth','Stern torpedo loads slowly','Slower on the surface','Battery drains faster','Losing fuel','Cannot dive deep','Battery drains faster','Hears less','Blurred scope','No radio reports','Water drains slowly','Losing compressed air','Slow to change depth','Battery drains faster','Guns fire slowly','Slow to change depth','Bow torpedoes load slowly']
const vital={10:60,15:60,21:40,4:40,0:40,1:40,2:40,3:40,7:40}
// Less than this is a puddle, not a job.
export const puddle=2
const wet=(p,i)=>p.leaks[i]>0||p.flood[i]>puddle
const dryRoom=p=>p.patch?p.patch.room:[2,1,3,0,4].find(i=>!wet(p,i)&&p.fire!==i)??2
export function jobs(p,rooms=[]){
 const m=plant(p),list:any[]=[],work=skill(p,2)
 const add=(key,room,title,effect,left,seconds,rank,stop='',ask=false)=>list.push({key,room,title,effect,left,seconds:Math.max(1,Math.ceil(seconds)),rank,stop,ask})
 if(p.fire>=0)add('fire',p.fire,'Fire · '+(rooms[p.fire]||''),'Burns the hull and the air',100-p.until/8*100,(8-p.until)/work,1000)
 for(let i=0;i<5;i++)if(wet(p,i))
 add('water-'+i,i,(p.leaks[i]>0?'Leak · ':'Flooding · ')+(rooms[i]||''),p.leaks[i]>0?'Water is still coming in':'Pump the room dry',p.flood[i],p.leaks[i]/(.032*work)+p.flood[i]/(2*work),700+p.flood[i]+(p.leaks[i]>0?100:0),p.fire===i?'Fire first':'')
 parts.forEach((name,i)=>{
 const loss=m.loss[i]
 if(loss>patched)add('part-'+i,zone[i],name,effects[i],loss,(loss-patched)/repairRate(p),100+loss+(vital[i]||0),blocked(p,i))
 })
 if(p.patch||p.plates>0&&p.hull<95){
 const room=dryRoom(p)
 add('plate',room,p.patch?'Hull plate':'Hull plate · '+p.plates+' left','Hull +6%',p.patch?p.patch.left/35*100:100,(p.patch?.left??35)/work,p.patch?50:1,wet(p,room)||p.fire===room?'Dry '+(rooms[room]||'the room')+' first':'',!p.patch)
 }
 const first=p.first||[],place=j=>{const n=first.indexOf(j.key);return n<0?99:n}
 return list.sort((a,b)=>+!!a.stop-+!!b.stop||place(a)-place(b)||b.rank-a.rank)
}
// A plate uses up a kit, so it waits for an order.
export const active=(p,list=jobs(p))=>list.find(j=>!j.stop&&(!j.ask||p.first?.includes(j.key)))
// Work the crew can do at sea, now or later.
export const trouble=p=>jobs(p).filter(j=>!j.ask&&j.stop!=='Shipyard only').length
export function putFirst(p,...keys){p.first=[...keys,...(p.first||[]).filter(k=>!keys.includes(k))]}
export function assign(p,record){
 const list=jobs(p),m=plant(p)
 if(p.first){p.first=p.first.filter(k=>list.some(j=>j.key===k));if(!p.first.length)delete p.first}
 const job=active(p,list)
 if(job?.key==='plate'&&!p.patch){
 p.patch={room:job.room,left:35};p.plates--;record('Fitting a hull plate')
 // The order covers one kit.
 p.first=p.first.filter(k=>k!=='plate')
 }
 m.work=job?.key.startsWith('part-')?+job.key.slice(5):-1
 p.party=job&&m.work<0?job.room:-1
 return job
}
export const validOrder=q=>Array.isArray(q)&&q.length<40&&q.every(k=>typeof k==='string'&&k.length<12)
