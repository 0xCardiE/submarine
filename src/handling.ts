import {isEscort} from './ships'
import {clamp,delta,wrap,move,land} from './world'

// Simulation seconds, metres/second and degrees. Game tuning, not sea-trial data.
// Steamer, tanker, liner, destroyer, coaster, Liberty.
const acceleration=[.045,.032,.075,.16,.065,.044,.045,.032,.069,.14]
const turnLimit=[1.35,.95,1.55,3.8,2.1,1.15,1.12,.82,1.46,3.2]
export const underway=s=>s.motionSpeed??s.lastDrive??(s.docked?0:s.pace??0)
export function helm(s,target,dt){
 const flow=Math.min(1,Math.abs(underway(s))/(isEscort(s)?9:4))
 const limit=turnLimit[s.type]*(.24+.76*flow)*(s.bridgeDamage?.56:1)
 const error=delta(target-s.course)
 const yaw=s.motionYaw||0
 const rate=turnLimit[s.type]/(isEscort(s)?4:7)
 const wanted=clamp(error*.23,-limit,limit)
 s.motionYaw=yaw+clamp(wanted-yaw,-rate*dt,rate*dt)
 s.course=wrap(s.course+s.motionYaw*dt)
}
export function engine(s,order,dt){
 const current=underway(s)
 const load=Math.min(1,Math.abs(s.motionYaw||0)/turnLimit[s.type])
 const target=order*(1-.18*load)
 const braking=current*target<0||Math.abs(target)<Math.abs(current)
 const step=acceleration[s.type]*dt*(braking?1.9:s.engineDamage?.55:1)
 s.motionSpeed=current+clamp(target-current,-step,step)
 return s.motionSpeed
}
export function sail(s,heading,order,dt){
 helm(s,heading,dt)
 const next=move(s,s.course,engine(s,order,dt)*dt)
 if(!land(next.x,next.z))Object.assign(s,next)
 else {s.motionSpeed=0;delete s.pilot}
}
