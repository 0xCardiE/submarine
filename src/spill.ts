import {adrift} from './drift'
import {dist,move} from './world'
import {classes} from './ships'

export function radius(v,time){
 return Math.min(v.limit,6+Math.sqrt(Math.max(0,time-v.time))*4.2)
}
export function leakOil(p,s,m,x,z){
 const tanker=s.type===1
 const bunker=Math.abs(m.x-[10,51,14,10,47,8,4,8,5,10][s.type])<15
 if(!tanker&&(!bunker||m.y-m.r>3))return
 const pos=Number.isFinite(x+z)?{x,z}:move(move(s,s.course,-m.x*classes[s.type].span),s.course-90,m.side*classes[s.type].beam*classes[s.type].span)
 const pools=p.slicks??=[]
 let v=pools.find(v=>dist(v,pos)<radius(v,p.time)*.7)
 if(!v){
 v={...pos,time:p.time,limit:tanker?88:39,owner:s.i}
 pools.push(v)
 }else {v.limit=Math.min(105,v.limit+12);v.time=Math.max(v.time,p.time-120)}
 if(s.burning||s.blast)v.lit??=p.time
 return v
}
export function lightOil(p,point){
 let changed=false
 for(const v of p.slicks||[]){
 if(v.lit!=null||p.time-v.time>540)continue
 if(Math.hypot((v.x-point.x)*.78,(v.z-point.z)*1.26)<=radius(v,p.time)){
 v.lit=p.time;changed=true
 }
 }
 return changed
}
export function advanceOil(p){
 for(const v of [...(p.slicks||[]),...(p.launches||[])]){
 if(!Number.isFinite(v.origin?.x+v.origin?.z+v.origin?.time))v.origin={x:v.x,z:v.z,time:v.time}
 Object.assign(v,adrift(v.origin,p.time-v.origin.time,v.origin.time,v.count?.7:1))
 }
 if(!p.slicks?.length)return
 p.slicks=p.slicks.filter(v=>p.time-v.time<540&&(v.lit==null||p.time-v.lit<105))
 for(const v of p.slicks)if(v.lit!=null){
 const burning=Math.min(radius(v,p.time),3+(p.time-v.lit)*2)
 for(const q of p.slicks)if(q.lit==null&&dist(q,v)<burning+radius(q,p.time)*.7)q.lit=p.time
 }
}
