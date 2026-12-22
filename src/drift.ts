import {land} from './world'
// Local surface set in metres per second. Sample once at release so a
// scrubbed clip, resumed patrol and live chart use the same path.
export function adrift(point,age,start,windage=1){
 const phase=point.x*.00013+point.z*.00009+start/1300
 const t=Math.max(0,age)*windage
 const dx=t*(.16+.095*Math.sin(phase)),dz=t*(-.076+.12*Math.cos(phase))
 const x=point.x+dx,z=point.z+dz
 if(!land(x,z))return {x,z}
 let lo=0,hi=1
 for(let j=0;j<9;j++){
 const u=(lo+hi)*.5
 if(land(point.x+dx*u,point.z+dz*u))hi=u
 else lo=u
 }
 return {x:point.x+dx*lo,z:point.z+dz*lo}
}
