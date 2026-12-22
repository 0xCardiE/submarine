import {clamp} from './world'
// One command. Only machinery and compartment condition affect response.
export function commission(){
 return {command:1,leaks:[0,0,0,0,0],blackout:0,smoke:0,rudder:0,vertical:0,pitch:0,yaw:0,wear:0,noise:0}
}
export function skill(p,role){
 const room=[2,p.depth>0?0:1,2][role]
 return clamp(1-(p.flood[room]||0)*.004-(role===2?p.smoke*.002:0),.48,1)
}
export function damageRoom(p,i){
 p.leaks[i]=Math.min(1,p.leaks[i]+.65)
 p.wear=Math.min(1,p.wear+.18)
 if(i===2||i===1)p.blackout=36
}
export function standWatch(p,dt,record){
 if(p.party<0||p.fire>=0)p.party=p.fire>=0?p.fire:p.leaks.findIndex(v=>v>0)
 const eff=skill(p,2)
 p.smoke=clamp(p.smoke+dt*(p.fire>=0?2.45:p.depth>0?-.08:-.86),0,100)
 p.blackout=Math.max(0,p.blackout-dt*eff*(p.party===2?3:1))
 for(let j=0;j<5;j++){
 if(p.party===j)p.leaks[j]=Math.max(0,p.leaks[j]-dt*.032*eff)
 p.flood[j]=clamp(p.flood[j]+dt*p.leaks[j]*.56,0,100)
 if(p.flood[j]>68)p.hull-=dt*.15
 }
 if(p.blackout>0)p.battery=Math.max(0,p.battery-dt*.03)
}
export function harbourRest(p){
 p.leaks.fill(0);p.wear=p.blackout=p.smoke=p.vertical=p.yaw=p.pitch=0
}
export function maneuver(p,b,dt,turn,speed,storm){
 let pilot=skill(p,0),eng=skill(p,1)
 const toward=(a,v,step)=>a+clamp(v-a,-step,step)
 const maxTurn=b.turn*pilot*(.32+.68*Math.min(Math.abs(p.speed)/7,1))*(1-p.wear*.38)
 p.yaw=toward(p.yaw,clamp(turn*.24,-maxTurn,maxTurn),dt*maxTurn*.25)
 p.heading=(p.heading+clamp(p.yaw*dt,-Math.abs(turn),Math.abs(turn))+360)%360
 if(Math.abs(turn)<.02&&Math.abs(p.yaw)<.02){p.heading=p.course;p.yaw=0}
 let error=p.dive-p.depth,limit=b.dive*pilot*(1-p.wear*.32)
 p.vertical=toward(p.vertical,Math.sign(error)*Math.min(limit,Math.sqrt(Math.abs(error)*limit*1.25)),dt*limit*.85)
 p.depth=clamp(p.depth+p.vertical*dt,0,100)
 p.pitch=toward(p.pitch,p.vertical*3+p.trim*.26,dt*1.5)
 if(Math.abs(error)<.018||error*(p.dive-p.depth)<=0){p.depth=p.dive;p.vertical=0}
 let resistance=1-(p.depth===0?.13*storm:0)-p.wear*.23-Math.min(.15,Math.abs(p.yaw)*.014)
 const desired=speed*resistance*(p.blackout>0?.25:1)
 p.speed=toward(p.speed,desired,dt*(Math.abs(p.speed)>Math.abs(desired)||p.speed*desired<0?.43:.26)*eng*(b.response??1))
}
