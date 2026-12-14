import {underHull,draft,dist,move,az} from './world'

export function clearance(p){
 return underHull(p,p.heading)-draft-p.depth
}
export function remember(p){
 const trail=p.track??=[]
 if(!trail.length||dist(p,trail.at(-1))>=2){
 trail.push({x:p.x,z:p.z,heading:p.heading})
 if(trail.length>60)trail.shift()
 }
}
export function strand(p,lastDepth,lastHeading){
 const loss=Math.round(6+Math.abs(p.speed)**1.35+Math.abs(p.vertical)*4)
 p.hull=Math.max(0,p.hull-loss)
 p.depth=p.dive=lastDepth
 p.course=p.heading=lastHeading
 p.pitch=p.vertical=p.yaw=0
 p.ground={working:false,elapsed:0}
 return loss
}
// Refloat along the last navigable track. Never jump across a spit or island.
export function refloat(p,dt,storm){
 const g=p.ground
 p.hull=Math.max(0,p.hull-dt*(.26+storm*.48))
 if(!g.working||!p.hull)return false
 g.elapsed+=dt
 p.propPhase=((p.propPhase||0)-dt*3.1)%(Math.PI*200)
 p.depth=Math.max(0,p.depth-dt*1.1)
 if(g.elapsed<4)return false
 const q=p.track?.at(-1)
 if(q){
 const d=dist(q,p),step=Math.min(d,dt*2.1)
 const next=move(p,az(p,q),step)
 if(underHull(next,q.heading)>=draft+p.depth){
 Object.assign(p,next);p.heading=p.course=q.heading
 if(step===d)p.track.pop()
 }else if(!p.depth)p.track.pop()
 }
 if(!p.depth&&(g.elapsed>15&&clearance(p)>2.1||!p.track?.length)&&clearance(p)>0){
 p.ground=null
 return true
 }
 return false
}

// Older saves could place the hull inside the coastline. Move only those
// saves to the closest wet position and keep the boat stranded until refloated.
export function restoreStranding(p){
 if(!p.ground&&clearance(p)>0)return
 if(underHull(p,p.heading)<=draft){
 search:for(let radius=5;radius<=1500;radius+=5){
 for(let angle=0;angle<360;angle+=15){
 const q=move(p,p.heading+180+angle,radius)
 if(underHull(q,p.heading)>draft+.1){
 Object.assign(p,q)
 p.track=[]
 break search
 }
 }
 }
 }
 if(clearance(p)<=0)p.depth=Math.max(0,underHull(p,p.heading)-draft-.1)
 p.ground??={working:false,elapsed:0}
 p.speed=p.throttle=0
 p.dive=p.ground.working?0:p.depth
 p.way=null;p.route=[]
}
