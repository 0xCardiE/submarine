import {clamp,delta,rad,wrap} from './world'
import {knot} from './ships'

// Two game settings, in metres and metres per second. A shot is slow enough
// that lead, range and the target's reaction all matter.
export const settings={
 fast:{speed:70*knot,reach:3000,name:'Fast'},
 long:{speed:45*knot,reach:5000,name:'Long'}
}
export const setting=(fast=true)=>fast?settings.fast:settings.long
export const runTime=(fast=true)=>setting(fast).reach/setting(fast).speed
// Distance at which an escort can hear a tube fire, by difficulty.
export const launchRange=(level,pair=false)=>[0,900,1150,1400][clamp(Math.round(level??1),0,3)]*(pair?1.17:1)

export function intercept(t){
 const {speed:v,reach}=setting(t.fast)
 const theta=delta(t.course-t.bearing)*rad
 const cross=t.speed*knot*Math.sin(theta)
 const lead=Math.asin(clamp(cross/v,-1,1))/rad
 const seconds=t.range/Math.max(1,v*Math.cos(lead*rad)-t.speed*knot*Math.cos(theta))
 return {angle:wrap(t.bearing+lead),seconds,reach,v}
}
