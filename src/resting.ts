import {flooding,casualty} from './damage'
import * as T from 'three'
import {bottom} from './world'
import {shipModel,sizeOf} from './fleet'

// Match the sand mesh, including its 8 m cell diagonal and fine relief.
export function bedVertex(x,z){
 const seed=Math.imul(x,73856093)^Math.imul(z,19349663)
 return -Math.max(3,bottom(x,z))-.6-((Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296*.43
}
function bedAround(x,z){
 const X=8*Math.floor(x/8),Z=8*Math.floor(z/8),cache=new Map<number,number>()
 function at(i,j){
 const key=i+256*j
 if(!cache.has(key))cache.set(key,bedVertex(X+8*i,Z+8*j))
 return cache.get(key)!
 }
 return (a,c)=>{
 const u=(a-X)/8,v=(c-Z)/8,i=Math.floor(u),j=Math.floor(v),f=u-i,h=v-j
 return f>h?at(i,j)*(1-f)+at(i+1,j)*(f-h)+at(i+1,j+1)*h:
 at(i,j)*(1-h)+at(i,j+1)*(h-f)+at(i+1,j+1)*f
 }
}

// Keep the outside corners of each band of plating, including the rudder.
const supports=new Map<number,T.Vector3[]>()
function samples(type){
 if(!supports.has(type)){
 const xyz=shipModel(type).geometry.attributes.position,points=new Map()
 for(let i=0;i<xyz.count;i++){
 const x=xyz.getX(i),y=xyz.getY(i),z=xyz.getZ(i)
 if(y>11)continue
 const key=Math.round(x*2)*4096+Math.round(y*2)*64+Math.sign(z)
 const prev=points.get(key)
 if(!prev||Math.abs(prev.z)<Math.abs(z))points.set(key,new T.Vector3(x,y,z))
 }
 supports.set(type,[...points.values()])
 }
 return supports.get(type)!
}
const fields=new Map()
export function bedField(x,z){
 const key=x+'/'+z
 if(!fields.has(key)){
 if(fields.size>=24)fields.delete(fields.keys().next().value)
 fields.set(key,bedAround(x,z))
 }
 return fields.get(key)
}
const smooth=T.MathUtils.smoothstep
export function landing(s,f,drop,pitch,roll,split=0){
 const span=sizeOf[s.type],yaw=-Math.PI/2-s.course*Math.PI/180
 const bed=bedField(s.x,s.z),depth=-bed(s.x,s.z)
 // The first end touches down, then the opposite end settles around it.
 const finish=smooth(f,.27+.32*smooth(depth,20,110),.94)
 const list=(s.listSide??s.control?.side??s.lossMark?.side??s.scars?.at(-1)?.side??-1)*.42
 roll=T.MathUtils.lerp(roll,list,finish)
 pitch*=1-finish
 const transform=new T.Matrix4().makeRotationFromEuler(new T.Euler(roll,yaw,pitch,'YXZ'))
 const p=new T.Vector3(),parts=[]
 for(const side of split?[-1,1]:[0]){
 const rotation=side*split*(.035+(side>0?.275:.385)*(1-finish))
 let support=-Infinity,contact=null
 for(const v of samples(s.type)){
 if(side&&side*(v.x+Math.sin(v.y*1.7)+.4*Math.sin(v.z*3))<0)continue
 p.copy(v)
 if(side){
 const c=Math.cos(rotation),a=Math.sin(rotation)
 p.x=c*v.x-a*v.y+side*16*split;p.y=a*v.x+c*v.y
 }
 p.applyMatrix4(transform).multiplyScalar(span)
 const floor=bed(s.x+p.x,s.z-p.z)-p.y
 if(floor>support){support=floor;contact=v}
 }
 const y=Math.max(support,T.MathUtils.lerp(-drop,support,finish))
 parts.push({side,rotation,y,support,contact})
 }
 return {pitch,roll,yaw,parts}
}

// A gun round can still meet an exposed section while the boat is off camera.
// Use the same roll, trim, split and bottom contact for drawing and collision.
export function hullPose(s,time,sink,bob=0,waveRoll=0,wavePitch=0){
 const span=sizeOf[s.type],pose=flooding(s,sink)
 const n=s.lossCount??s.scars?.length??0
 if(sink<.35&&n&&!s.control?.cells){
 const wound=casualty(s),flood=smooth(time-wound.time,0,24)*Math.min(1,n*.29)
 const stay=1-smooth(sink,0,.35)
 pose.roll+=wound.side*.135*flood*stay;pose.drop+=1.55*flood*stay;pose.pitch-=wound.x*.00062*flood*stay
 }
 if(s.control){
 const low=s.control.water*(1-smooth(sink,0,.4))
 pose.drop+=low*3.4
 const fade=1-smooth(sink,0,.4)
 pose.roll+=s.control.list==null?s.control.side*low*.21:Math.tanh(s.control.list*3)*.40*fade
 pose.pitch+=Math.tanh((s.control.trim||0)*2)*.145*fade
 }
 const split=s.split&&s.blast?smooth(time-s.sunk-(s.blastAt??0),0,18):0
 if(split){
 pose.pitch*=1-split
 pose.drop=T.MathUtils.lerp(pose.drop,6+43*smooth(sink,.23,.94),split)
 }
 const drop=pose.drop*span-bob,roll=pose.roll+waveRoll,pitch=pose.pitch+wavePitch
 if(s.sunk===null)return {roll,pitch,rise:-drop,split,parts:null}
 const rest=landing(s,sink,drop,pitch,roll,split)
 return {roll:rest.roll,pitch:rest.pitch,rise:rest.parts[0].y,split,parts:rest.parts}
}
