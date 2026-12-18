import * as T from 'three'
import {shipModel,sizeOf} from './fleet'
import {dist,land,clamp} from './world'

// A deliberately stylised game arc. One curve drives both the tracer and the
// segment tests. The selected range is the splash point in unobstructed water.
export function shellPoint(q,u){
 const a=clamp((q.arc??30)*.01,0,1)
 return {x:q.from.x+(q.to.x-q.from.x)*u,z:q.from.z+(q.to.z-q.from.z)*u,
 y:(1-u)*(2.98+.43*a+u*(4+310*a*a))}
}
const bodies=new Map<number,T.Mesh>()
const ray=new T.Raycaster()
const origin=new T.Vector3(),end=new T.Vector3()
export function shellSweep(q,p,dt,previous,poses){
 const span=q.when-q.start
 const begin=clamp((p.time-dt-q.start)/span,0,1),finish=clamp((p.time-q.start)/span,0,1)
 const a=shellPoint(q,begin),b=shellPoint(q,finish)
 const nearby=p.ships.filter(s=>s.sunk===null&&dist(b,s)<dist(a,b)+110)
 const steps=Math.max(1,Math.ceil(dist(a,b)/7))
 let start=a
 for(let j=1;j<=steps;j++){
 const u=begin+(finish-begin)*j/steps
 const next=shellPoint(q,u)
 let first=null,best=Infinity
 for(const s of nearby){
 const old=previous?.get(s)??s
 const at=v=>dt>0?clamp((q.start+v*span-p.time+dt)/dt,0,1):1
 const t0=at(begin+(finish-begin)*(j-1)/steps),t1=at(u)
 // Cast in the moving ship's frame. This also handles a short frame that
 // ends after the projectile has reached the sea.
 origin.set(start.x-T.MathUtils.lerp(old.x,s.x,t0),start.y,T.MathUtils.lerp(old.z,s.z,t0)-start.z)
 end.set(next.x-T.MathUtils.lerp(old.x,s.x,t1),next.y,T.MathUtils.lerp(old.z,s.z,t1)-next.z)
 const distance=end.sub(origin).length()
 if(!distance)continue
 if(!bodies.has(s.type))bodies.set(s.type,shipModel(s.type))
 const body=bodies.get(s.type),pose=poses?.get(s.i)
 body.position.y=pose?.rise??0
 body.rotation.set(pose?.roll??0,-Math.PI/2-s.course*Math.PI/180,pose?.pitch??0,'YXZ')
 body.scale.setScalar(sizeOf[s.type]);body.updateMatrixWorld()
 ray.set(origin,end.normalize());ray.far=distance
 const hit=ray.intersectObject(body,false)[0]
 if(!hit||hit.distance>=best)continue
 best=hit.distance
 const f=best/distance
 first={ship:s,x:T.MathUtils.lerp(start.x,next.x,f),z:T.MathUtils.lerp(start.z,next.z,f),
 local:body.worldToLocal(hit.point.clone()),reason:''}
 }
 if(first)return first
 if(land(next.x,next.z))return {x:start.x,z:start.z,reason:'Shore'}
 start=next
 }
 return p.time>=q.when?{x:b.x,z:b.z,reason:'Open water'}:null
}
