import * as T from 'three'
import {duration} from './encounter'
import {classes} from './ships'
import {sizeOf} from './fleet'

// Lifebelts, raised arms and individual jump arcs, all in metres.
const ball=new T.SphereGeometry(1,8,6),ring=new T.TorusGeometry(.43,.11,6,16)
const coat=new T.MeshLambertMaterial({color:0x303d48}),skin=new T.MeshLambertMaterial({color:0xd19c71})
const vest=new T.MeshLambertMaterial({color:0xff7926,emissive:0x411600})
function person(){
 const man=new T.Group()
 function part(geo,mat,x,y,z,w,h,d){
 const v=new T.Mesh(geo,mat);v.scale.set(w,h,d);v.position.set(x,y,z);man.add(v);return v
 }
 part(ball,coat,0,0,0,.26,.49,.21)
 part(ball,skin,0,.65,0,.17,.22,.17)
 part(ball,coat,0,.79,0,.185,.11,.19)
 part(ball,vest,0,.21,0,.33,.23,.27)
 const belt=part(ring,vest,0,.05,0,1,1,1);belt.rotation.x=Math.PI/2
 const arms=[]
 for(const sign of [-1,1]){
 part(ball,coat,sign*.15,-.6,0,.13,.5,.13)
 const shoulder=new T.Group();shoulder.position.set(sign*.23,.37,0);man.add(shoulder)
 const sleeve=part(ball,coat,0,.28,0,.087,.38,.087)
 const hand=part(ball,skin,0,.69,0,.085,.12,.08)
 shoulder.add(sleeve,hand);arms.push(shoulder)
 }
 return {man,arms,belt}
}
export function castaways(group){
 const crew=Array.from({length:8},person)
 crew.forEach(({man})=>group.add(man))
 return (s,p,t,sample,g)=>{
 const age=p.time-s.sunk,angle=s.course*Math.PI/180,span=sizeOf[s.type]
 crew.forEach(({man,arms,belt},i)=>{
 const elapsed=age-1.6-i*1.12,side=i%2?1:-1
 man.visible=!!s.people&&i<s.people&&!s.rescued&&s.sunk!==null&&elapsed>=0&&age<duration(s)+155
 if(!man.visible)return
 const u=Math.min(1,elapsed/1.82),swim=Math.max(0,elapsed-1.82),phase=i*9.4+s.seed
 const reach=T.MathUtils.smoothstep(swim,2,35+i*4)
 const along=((i-3.5)*9*span+Math.sin(phase)*swim*.15)*(1-reach)+(i-3.5)*reach
 const lateral=side*((1-reach)*((8+u*7)*span+Math.min(swim,105)*(.14+.08*Math.sin(i)))+reach*(10*span+11+.054*age))
 const x=s.x+along*Math.sin(angle)+lateral*Math.cos(angle)
 const z=s.z+along*Math.cos(angle)-lateral*Math.sin(angle)
 const y=sample(x,z)+.12+.09*Math.sin(t*3+phase)
 // Start at the transforming deck edge, not at a fixed height over the sea.
 const station=(3.5-i)*9
 const frame=station>0&&g.userData.half?.visible?g.userData.half:g.children[0]
 const half=classes[s.type].beam*Math.pow(1-Math.pow(Math.abs(station)/75,station<0?2.75:3.85),station<0?1.06:.58)
 man.position.set(station,(s.type===1?7:9)+1/span,-side*(half-.18)).applyMatrix4(frame.matrixWorld)
 const arc=u*u
 man.position.x+=(x-p.x-man.position.x)*u
 man.position.z+=(p.z-z-man.position.z)*u
 man.position.y=Math.max(y,man.position.y*(1-arc)+arc*y+2.7*u*(1-u))
 man.rotation.set(.16*Math.sin(phase+t*1.5),angle+phase,.18*Math.cos(phase+t*2))
 belt.visible=u===1
 arms.forEach((v,j)=>v.rotation.z=(j?1:-1)*(.78+.69*Math.cos(phase+t*4+j*2)))
 })
 }
}
