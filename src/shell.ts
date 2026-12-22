import {damagedMesh,plan} from './breakage'
import {elevation,muzzleHeight} from './gunner'
import {hullPose} from './resting'
import * as T from 'three'
import {shipModel,sizeOf} from './fleet'
import {dist,land,clamp} from './world'

// A deliberately stylised game arc. One curve drives both the tracer and the
// segment tests. The selected range is the splash point in unobstructed water.
export function shellPoint(q,u){
 const arc=q.arc??30,h=muzzleHeight(arc)
 const lift=h+Math.tan(elevation(arc))*dist(q.from,q.to)
 return {x:q.from.x+(q.to.x-q.from.x)*u,z:q.from.z+(q.to.z-q.from.z)*u,
 y:(1-u)*(h+u*lift)}
}
const bodies=new Map<number,T.Mesh>()
const ray=new T.Raycaster()
const origin=new T.Vector3(),end=new T.Vector3()
// Both weapons stop at the first piece of steel along their path. The
// torpedo runs below the waterline and can meet a descending wreck.
export const runDepth=2.2
export function projectileSweep(q,p,dt,previous=null,poses=null){
 const point=q.gun?u=>shellPoint(q,u):u=>({
 x:T.MathUtils.lerp(q.from.x,q.to.x,u),z:T.MathUtils.lerp(q.from.z,q.to.z,u),y:-(q.runDepth??runDepth)
 })
 const span=q.when-q.start
 const begin=clamp((p.time-dt-q.start)/span,0,1),finish=clamp((p.time-q.start)/span,0,1)
 const a=point(begin),b=point(finish)
 const nearby=[]
 for(const s of p.ships){
 const past=previous?.get(s)??s
 if(dist(b,s)>dist(a,b)+dist(past,s)+140)continue
 const sinking=s.sunk!==null,age=p.time-s.sunk,duration=s.duration||70
 if(sinking&&(age<0||age>=duration+(s.people&&!s.rescued?155:0)))continue
 const cached=poses?.get(s.i)
 const pose=cached&&(!sinking||cached.parts)?cached:hullPose(s,p.time,sinking?Math.min(1,age/duration):0)
 if(!bodies.has(s.type))bodies.set(s.type,shipModel(s.type))
 nearby.push({s,pose,geometry:damagedMesh(s,s,p.time)})
 }
 const steps=Math.max(1,Math.ceil(dist(a,b)/7))
 let start=a
 for(let j=1;j<=steps;j++){
 const u=begin+(finish-begin)*j/steps
 const next=point(u)
 let first=null,best=Infinity
 for(const {s,pose,geometry} of nearby){
 const old=previous?.get(s)??s
 const at=v=>dt>0?clamp((q.start+v*span-p.time+dt)/dt,0,1):1
 const t0=at(begin+(finish-begin)*(j-1)/steps),t1=at(u)
 // Cast in the moving ship's frame. This also handles a short frame that
 // ends after the projectile has reached the sea.
 origin.set(start.x-T.MathUtils.lerp(old.x,s.x,t0),start.y,T.MathUtils.lerp(old.z,s.z,t0)-start.z)
 end.set(next.x-T.MathUtils.lerp(old.x,s.x,t1),next.y,T.MathUtils.lerp(old.z,s.z,t1)-next.z)
 const distance=end.sub(origin).length()
 if(!distance)continue
 const body=bodies.get(s.type)
 body.geometry=geometry
 ray.set(origin,end.normalize());ray.far=distance
 for(const part of pose.parts||[{y:pose.rise,side:0,rotation:0}]){
 body.position.set(0,part.y,0)
 body.rotation.set(pose.roll,-Math.PI/2-s.course*Math.PI/180,pose.pitch,'YXZ')
 body.scale.setScalar(sizeOf[s.type])
 if(part.side)body.translateX(part.side*16*pose.split*sizeOf[s.type])
 body.rotation.z+=part.rotation
 body.updateMatrixWorld()
 const hits=ray.intersectObject(body,false)
 // A hole in the outer plating still has internal framing behind it.
 // Keep the hull envelope solid for repeat hits without restoring detached
 // fittings or closing the open gap between separated tanker halves.
 if(!q.gun&&s.breakage?.length){
 const layout=plan(s.type)
 body.geometry=layout.geometry
 for(const h of ray.intersectObject(body,false)){
 if(layout.sections[layout.ids[h.faceIndex]].kind==='plate')hits.push(h)
 }
 body.geometry=geometry
 hits.sort((a,b)=>a.distance-b.distance)
 }
 for(const hit of hits){
 if(hit.distance/distance>=best)break
 const local=body.worldToLocal(hit.point.clone())
 // Match the torn edge discarded in the hull shader.
 if(part.side*(local.x+Math.sin(local.y*1.7)+.4*Math.sin(local.z*3))<0)continue
 const layout=plan(s.type),kind=layout.sections[layout.ids[hit.faceIndex]].kind
 if(kind!=='plate'&&kind!=='deck')local.anchor=[hit.faceIndex,...hit.barycoord.toArray()]
 best=hit.distance/distance
 const f=best
 first={ship:s,face:hit.faceIndex,x:T.MathUtils.lerp(start.x,next.x,f),z:T.MathUtils.lerp(start.z,next.z,f),local,reason:q.dud?'Dud':''}
 break
 }
 }
 }
 if(first)return first
 if(land(next.x,next.z))return {x:start.x,z:start.z,reason:'Shore'}
 start=next
 }
 return p.time>=q.when?{x:b.x,z:b.z,reason:'Open water'}:null
}
