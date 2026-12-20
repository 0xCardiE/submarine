import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'

// One shared, twisted bronze casting per handedness. Local X runs aft.
const castings=new Map<number,T.BufferGeometry>()
function screw(hand:number){
 if(castings.has(hand))return castings.get(hand)!
 const parts=[new T.CylinderGeometry(.34,.48,1.22,28).rotateZ(-Math.PI/2).toNonIndexed(),
 new T.SphereGeometry(1,24,12).scale(.53,.344,.344).translate(.6,0,0).toNonIndexed()]
 for(let k=0;k<4;k++){
 const blade=new T.SphereGeometry(1,28,20)
 const p=blade.attributes.position
 for(let j=0;j<p.count;j++){
 const u=(p.getY(j)+1)*.5,r=.23+2.31*u
 const chord=p.getZ(j)*(.39+.64*u),thick=p.getX(j)*(.16-.105*u)
 const pitch=hand*(.98-.64*u)
 p.setXYZ(j,.25*u*u+chord*Math.sin(pitch)+thick*Math.cos(pitch),
 r,chord*Math.cos(pitch)-thick*Math.sin(pitch)+hand*.64*u*u)
 }
 blade.computeVertexNormals()
 parts.push(blade.rotateX(k*Math.PI/2).toNonIndexed())
 }
 const geo=mergeGeometries(parts)
 castings.set(hand,geo)
 return geo
}
export function propulsion(type:number){
 const group=new T.Group(),plane=new T.Plane()
 const bronze=new T.MeshStandardMaterial({color:0xe9aa57,metalness:.39,roughness:.36,clippingPlanes:[plane]})
 const twin=type===2||type===3
 for(const sign of twin?[-1,1]:[1]){
 const rotor=new T.Mesh(screw(sign),bronze)
 rotor.position.set(twin?69:71,-4.25,twin?sign*3.35:0)
 rotor.userData.hand=sign
 group.add(rotor)
 }
 return {group,update(phase,below,depth){
 plane.normal.set(0,below?-1:1,0);plane.constant=below?depth:0
 for(const rotor of group.children)rotor.rotation.x=phase*rotor.userData.hand
 }}
}

// Integrate distance rather than multiplying a changing speed by global time.
// The integral of the coast-down curve is finite and reversible in replay.
export function screwAngle(s,time,speed){
 const rate=s.type===3?1.26:1.04
 if(s.sunk===null)return (s.shaftPhase??time*speed*rate)
 const age=T.MathUtils.clamp(time-s.sunk,0,22)
 const start=s.lastDrive??(s.docked?0:s.pace||0)
 return (s.shaftPhase??0)+rate*start*22/3*(1-(1-age/22)**3)
}
export function drive(s,old,dt){
 const dx=s.x-old.x,dz=s.z-old.z,a=s.course*Math.PI/180
 const speed=dt>0?(dx*Math.sin(a)+dz*Math.cos(a))/dt:0
 s.lastDrive=s.docked||Math.abs(speed)>24?0:speed
 s.shaftPhase=((s.shaftPhase||0)+dt*s.lastDrive*(s.type===3?1.26:1.04))%(2*Math.PI)
}
