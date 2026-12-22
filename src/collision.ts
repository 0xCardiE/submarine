// Hull contact uses the same local axes and settling transforms as the meshes.
// The simulation advances in steps no longer than 250 ms. Include the path
// between poses for fast crossings and a turning bow.
import * as T from 'three'
import {deckHeight,hullWidth,sizeOf} from './fleet'
import {hullPose} from './resting'
import {clamp,delta,rad,dist,underHull,draft} from './world'
import {duration} from './encounter'

const probes=[]
for(let d=-35;d<=35;d+=2.5){
 const radius=3.58*Math.sqrt(1-(Math.abs(d)/36)**(d<0?2.36:3.48))
 probes.push([d,-1.98,radius])
 if(Math.abs(d)<33)probes.push([d,.74,1.05])
}
for(const d of [-3,0,3])for(const y of [2.4,4.1,5.25])probes.push([d,y,1.55])

const profiles=new Map()
function sections(type){
 if(profiles.has(type))return profiles.get(type)
 const boxes=[]
 for(let x=-72.5;x<75;x+=5){
 // Flared upper plating, narrowing bilge and flat keel.
 for(const [low,high,rake,beam] of [[-7,-4,.865,.74],[-4,.3,.942,.94],[.3,deckHeight(type,x),1,1]]){
 boxes.push({x,box:new T.Box3(
 new T.Vector3((x-2.5)*rake,low,-beam*hullWidth(type,x)),
 new T.Vector3((x+2.5)*rake,high,beam*hullWidth(type,x)))})
 }
 }
 profiles.set(type,boxes)
 return boxes
}

const point=new T.Vector3(),near=new T.Vector3()
const settled=new WeakMap()
export function shape(s,time){
 const span=sizeOf[s.type],f=s.sunk===null?0:clamp((time-s.sunk)/duration(s),0,1)
 if(f===1&&settled.has(s))return settled.get(s)
 const pose=hullPose(s,time,f)
 const parts=(pose.parts||[{y:pose.rise,rotation:0,side:0}]).map(part=>{
 const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(pose.roll,-Math.PI/2-s.course*rad,pose.pitch,'YXZ'))
 m.scale(new T.Vector3(span,span,span))
 m.setPosition(0,part.y,0)
 m.multiply(new T.Matrix4().makeTranslation(part.side*16*pose.split,0,0))
 m.multiply(new T.Matrix4().makeRotationZ(part.rotation))
 return {inverse:m.invert(),side:part.side}
 })
 if(f===1)settled.set(s,parts)
 return parts
}
export function overlap(p,s,parts,extra=0){
 const sin=Math.sin(p.heading*rad),cos=Math.cos(p.heading*rad),span=sizeOf[s.type]
 const boxes=sections(s.type)
 for(const part of parts)for(const [d,y,r] of probes){
 point.set(p.x-s.x+d*sin,y-p.depth,s.z-p.z-d*cos).applyMatrix4(part.inverse)
 const radius=(r+extra)/span
 if(Math.abs(point.x)>75+radius||point.y>15+radius||point.y< -7-radius||Math.abs(point.z)>12+radius)continue
 for(const {box,x} of boxes){
 if(x*part.side<0||point.x<box.min.x-radius||point.x>box.max.x+radius)continue
 box.clampPoint(point,near)
 if(near.distanceToSquared(point)<radius*radius)return {d,side:part.side,x:near.x,y:near.y,z:near.z}
 }
 }
 return null
}

function clear(p){
 return p.depth>=0&&p.depth<=100&&underHull(p,p.heading)>draft+p.depth
}
// Choose the shortest escape from the overlapping volumes. Prefer undoing
// relative travel, then test lateral sliding and vertical clearance.
function separate(p,s,parts,dx,dz,dy){
 const a=s.course*rad,sn=Math.sin(a),cs=Math.cos(a)
 const side=Math.sign((p.x-s.x)*cs-(p.z-s.z)*sn)||1
 const end=Math.sign((p.x-s.x)*sn+(p.z-s.z)*cs)||1
 const dirs=[[-dx,-dz,-dy],[cs*side,-sn*side,0],[sn*end,cs*end,0],
 [p.x-s.x,p.z-s.z,0],[0,0,-1],[0,0,1],[-cs*side,sn*side,0]]
 let best=165,out=null
 for(const [x,z,y] of dirs){
 const len=Math.hypot(x,z,y)
 if(len<.00001||p.depth===0&&y>0)continue
 const at=(d)=>({x:p.x+d*x/len,z:p.z+d*z/len,depth:p.depth+d*y/len,heading:p.heading})
 let lo=0,hi=Math.min(.12,best)
 while(hi<best&&overlap(at(hi),s,parts)){lo=hi;hi=Math.min(best,hi*2)}
 if(overlap(at(hi),s,parts))continue
 for(let j=0;j<9;j++){
 const mid=(lo+hi)/2
 if(overlap(at(mid),s,parts))lo=mid
 else hi=mid
 }
 const q=at(hi+.035)
 if(hi<best&&clear(q)){best=hi;out=q}
 }
 return out
}

export function contact(p,s,prev,old,dt){
 if(dist(p,s)>175)return null
 const dx=(p.x-prev.x)-(s.x-old.x),dz=(p.z-prev.z)-(s.z-old.z),dy=p.depth-prev.depth
 const travel=Math.hypot(dx,dz,dy)+.63*Math.abs(delta(p.heading-prev.heading))
 const steps=Math.min(16,Math.max(1,Math.ceil((travel+Math.abs(delta(s.course-old.course))*1.6)/1.65)))
 const parts=shape(s,p.time)
 for(let j=1;j<=steps;j++){
 const u=1-j/steps
 const q={x:p.x-dx*u,z:p.z-dz*u,depth:p.depth-dy*u,heading:p.heading-u*delta(p.heading-prev.heading)}
 const rotated=u&&s.course!==old.course?shape({...s,course:s.course-u*delta(s.course-old.course)},p.time):parts
 const hit=overlap(q,s,rotated)
 if(!hit)continue
 const out=separate(q,s,parts,dx,dz,dy)
 const yaw=s.course*rad
 const along=Math.abs(dx*Math.sin(yaw)+dz*Math.cos(yaw))
 const beam=Math.abs(dx*Math.cos(yaw)-dz*Math.sin(yaw))
 const normal= Math.abs(hit.x)>56?Math.max(along,beam):beam
 // Measure the vertical travel of the actual contact point, including
 // the falling bow or stern of a rolling or breaking ship.
 let drop=0
 if(s.sunk!==null&&p.time-dt<s.sunk+duration(s)){
 const height=frames=>{
 const frame=frames.find(v=>v.side===hit.side)||frames[0]
 return point.set(hit.x,hit.y,hit.z).applyMatrix4(frame.inverse.clone().invert()).y
 }
 drop=height(shape(s,p.time-dt))-height(parts)
 }
 const closing=Math.min(30,(.76*Math.hypot(normal,dy-drop)+.24*travel)/dt)
 // A near-parallel brush leaves momentum along the other hull.
 const glide=Math.abs(hit.x)<62&&along>2*beam&&Math.abs(dy-drop)<along*.35&&out
 return {hit,out,closing,slide:glide?Math.min(.91,.91-.6*beam/along):0}
 }
 return null
}

export function damage(speed,type){
 // Game balance in hull points. Scraping contact must not drain HP each tick.
 const force=Math.max(0,speed-.4)
 return {
 sub:Math.min(100,Math.round(force*((type===3||type===9)?3.8:2.9)+.062*force*force)),
 ship:Math.min(6,Math.floor(force*.38+.15))
 }
}

// Short constant-course forecast for the watch. Test the same volumes as
// contact so a ship crossing safely overhead raises no collision alarm.
export function forecast(p,s,prev,old,dt){
 if(s.sunk!==null||s.touching||p.depth>20||dt<=0)return
 const vx=(p.x-prev.x-s.x+old.x)/dt,vz=(p.z-prev.z-s.z+old.z)/dt
 if((p.x-s.x)*vx+(p.z-s.z)*vz>=0)return
 const parts=shape(s,p.time)
 const step=Math.min(.5,3/Math.min(35,Math.hypot(vx,vz)))
 for(let t=step;t<=8;t+=step){
 if(overlap({x:p.x+t*vx,z:p.z+t*vz,depth:p.depth,heading:p.heading},s,parts))return Math.ceil(t)
 }
}
