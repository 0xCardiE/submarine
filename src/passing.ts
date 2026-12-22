import {clamp,delta,move,wrap,land,rad} from './world'
import {classes} from './ships'

// Plan from one snapshot so reversing vessel iteration doesn't change priority.
export function passingOrders(ships,time){
 const result=new Map()
 for(const a of ships){
 if(a.sunk!=null||a.disabled||a.docked||a.breakAt||a.excursion||a.returning)continue
 const h=a.goal??a.course,sin=Math.sin(h*rad),cos=Math.cos(h*rad)
 let until=a.passingUntil??0,yielding=false
 for(const b of ships){
 if(a===b||Math.abs(a.x-b.x)>680||Math.abs(a.z-b.z)>680)continue
 if(b.sunk!=null&&time-b.sunk>(b.duration||70))continue
 const dx=b.x-a.x,dz=b.z-a.z
 const forward=dx*sin+dz*cos,starboard=dx*cos-dz*sin
 if(forward<0)continue
 const angle=delta((b.goal??b.course)-h)
 const speed=b.disabled||b.sunk!=null||b.docked?0:b.lastDrive??b.pace
 const lateral=Math.sin(angle*rad)*speed
 const closing=a.pace-Math.cos(angle*rad)*speed
 const clearance=78*(classes[a.type].span+classes[b.type].span)+30
 if(closing<=.05||forward>clearance+closing*42)continue
 const closest=clamp((forward*closing-starboard*lateral)/(closing**2+lateral**2),0,65)
 if(Math.hypot(forward-closing*closest,starboard+lateral*closest)>clearance)continue
 if(speed<.5||Math.abs(angle)>150||Math.abs(angle)<28){
 if(Math.abs(starboard)<55)until=Math.max(until,time+(forward+clearance)/Math.max(1,closing)+5)
 }else if(starboard>=0&&forward<clearance+closing*24)yielding=true
 }
 if(until>time||yielding||a.offset||a.hold>0)result.set(a,{until,yielding})
 }
 return result
}
export function approach(s,order,dt){
 if(!order)return 1
 s.hold=clamp((s.hold||0)+(order.yielding?1:-.55)*dt/9,0,1)
 return (1-s.hold)*(s.offset?.active ? .94 : 1)
}
// Smooth lateral displacement relative to the moving lane, with a coast check.
export function passAlongside(s,order,time,dt,speed){
 if(!order||s.docked){delete s.offset;delete s.passingUntil;return}
 const active=order.until>time
 s.passingUntil=order.until
 const desired=move({x:0,z:0},s.goal+90,active?72:0)
 const prev=s.offset||{x:0,z:0}
 const dx=desired.x-prev.x,dz=desired.z-prev.z
 const len=Math.hypot(dx,dz)
 const k=Math.min(1,dt*speed*.38/Math.max(.001,len),1-Math.exp(-dt/6))
 const x=prev.x+dx*k,z=prev.z+dz*k
 if(!active&&Math.hypot(x,z)<.02){delete s.offset;delete s.passingUntil;return}
 const look=move(s,s.goal,95)
 if(land(s.x+x,s.z+z)||land(look.x+x,look.z+z)){delete s.offset;return}
 s.offset={x,z,active};s.x+=x;s.z+=z
 const lateral=(dx*Math.cos(s.goal*rad)-dz*Math.sin(s.goal*rad))*k
 const course=s.goal+Math.atan2(lateral,Math.max(.001,dt*speed))/rad
 s.passingHeading=wrap(course)
}
