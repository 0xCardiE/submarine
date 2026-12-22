import {flotsam} from './flotsam'
import {wakeRibbon} from './wake'
import * as T from 'three'
import {batch,launchHull,hullPaint,watchmen} from './life'
import {flame,billow,breeze} from './foundering'
import {radius} from './spill'
import {dist,rad,bottom} from './world'
import {sizeOf} from './fleet'

export function surfaceLife(scene,map,uniforms){
 const floating=flotsam(scene)
 const debris=batch(scene,160,[new T.BoxGeometry()])
 const trail=wakeRibbon(scene)
 const boats=[],fires=[],puffs=[]
 const canvas=document.createElement('canvas');canvas.width=canvas.height=64
 const c=canvas.getContext('2d'),g=c.createRadialGradient(32,32,1,32,32,32)
 g.addColorStop(0,'white');g.addColorStop(1,'#fff0');c.fillStyle=g;c.fillRect(0,0,64,64)
 const mist=new T.CanvasTexture(canvas)
 let used=0
 function puff(x,y,z,w,h,opacity,color,soft=false){
 if(opacity<.003||used>=320)return
 if(!puffs[used]){
 const v=new T.Sprite(new T.SpriteMaterial({transparent:true,depthWrite:false,map}))
 v.layers.set(1);scene.add(v);puffs.push(v)
 }
 const v=puffs[used++];v.visible=true;v.material.map=soft?mist:map
 v.position.set(x,y,z);v.scale.set(w,h,1);v.material.opacity=opacity;v.material.color.setHex(color)
 }
 function boat(){
 const root=new T.Group(),hull=new T.Mesh(launchHull,hullPaint)
 hull.scale.set(.55,.45,.55);root.add(hull)
 const crew=watchmen(root,8);scene.add(root)
 return {root,crew}
 }
 return (p,targets,t,weather,below,sample,east,north)=>{
 used=0
 debris.clear()
 floating(p,targets,sample,below)
 trail(p,targets,t,weather,below,sample)
 for(const b of boats)b.root.visible=false
 for(const pair of fires)for(const v of pair)v.visible=false
 uniforms.forEach(v=>v.w=0)
 const wind=breeze(t,weather.storm),light=.35+.65*weather.day
 if(!below){
 let n=0
 for(const q of p.launches||[]){
 if(dist(q,p)>1600)continue
 const {root,crew}=boats[n]??=boat();n++
 root.visible=true;root.position.set(q.x-p.x,sample(q.x,q.z),p.z-q.z)
 root.rotation.set(.05*Math.sin(t),-q.heading*rad,.065*Math.sin(t*1.6),'YXZ')
 crew.clear()
 for(let j=0;j<Math.min(8,q.count);j++)crew.pose(j,t,(j%2?1:-1)*.43,.57,((j>>1)-1.5)*1.3,1.57,.82,0,j===0)
 crew.finish()
 }
 const pools=[...(p.slicks||[]),...(p.wrecks||[]).filter(v=>v.oil&&!p.slicks&&p.time-v.time<540).map(v=>({...v,limit:95}))]
 .filter(v=>dist(v,p)<1800).sort((a,b)=>dist(a,p)-dist(b,p)).slice(0,6)
 let index=0
 pools.forEach((v,i)=>{
 const age=p.time-v.time,lit=p.time-v.lit
 const fade=Math.min(1,(540-age)/45,v.lit!=null?(105-lit)/14:1)
 const r=radius(v,p.time)
 uniforms[i].set(v.x-p.x-east,v.z-p.z-north,r,fade)
 if(v.lit==null)return
 for(let j=0;j<16;j++){
 const pair=fires[index]??=[flame(index),billow()]
 const [f,b]=pair;index++
 if(!f.parent)scene.add(f,b)
 const a=j*2.4,d=Math.min(r,4+lit*2)*Math.sqrt(j/16)*.79
 const x=v.x+Math.sin(a)*d*1.2,z=v.z+Math.cos(a)*d*.78
 const h=(4+2*Math.sin(j+t*2)+r*.055)*Math.min(1,lit+.1)*fade
 f.visible=true;f.position.set(x-p.x,sample(x,z)+h*.46,p.z-z);f.scale.set(h*1.6,h,1)
 const u=f.material.uniforms
 u.phase.value=t*2.3+j*5;u.wind.value=wind.x;u.heat.value=.94
 if(j%2)continue
 const k=(t*.21+j*.381)%1
 b.visible=true;b.position.copy(f.position);b.position.y+=k*25;b.position.x+=wind.x*k*k*24;b.position.z+=wind.z*k*k*24
 b.scale.setScalar(6+k*20)
 const m=b.material.uniforms
 m.time.value=t+.51*j;m.light.value=light*.43;m.ember.value=1-k;m.opacity.value=.7*fade*Math.sin(k*Math.PI)*Math.min(1,lit)
 }
 })
 }else{
 for(const s of [p,...targets]){
 if(s!==p&&(!s.visible||s.d>310))continue
 const own=s===p,span=own?1:sizeOf[s.type],a=(own?p.heading:s.course)*rad
 const power=Math.min(1,Math.abs(own?p.speed*.51:s.lastDrive??s.pace??0)/6)
 const bed=bottom(s.x,s.z),depth=own?p.depth:0
 const keel=own?5.56:span*7
 const progress=own||s.sunk==null?0:(p.time-s.sunk)/(s.duration||100)
 if(progress>.23)for(let j=0;j<10;j++){
 const u=p.time-s.sunk-(s.duration||100)*(.23+.018*j)
 if(u<=0)continue
 const along=Math.sin(j*47)*49*span,side=(j%2?1:-1)*(9*span+Math.min(15,u)*(.35+.24*Math.cos(j)))
 const x=s.x+along*Math.sin(a)+side*Math.cos(a),z=s.z+along*Math.cos(a)-side*Math.sin(a)
 const floor=-bottom(x,z)+.08,y=Math.max(floor,-u*(1.9+.9*Math.sin(j)**2))
 const tumble=T.MathUtils.smoothstep(y-floor,0,3)
 debris.put(0,x-p.x,p.depth+y,p.z-z,1.3+j%3,.12,.65+j%2,j%2?0x51382f:0x454947,tumble*Math.sin(j+u),j*.8,tumble*Math.cos(u+j))
 }
 const settle=progress>0?T.MathUtils.smoothstep(progress,.29,.8)*(1-T.MathUtils.smoothstep(progress,.92,1.38)):0
 const sand=progress?settle:power*(1-T.MathUtils.smoothstep(bed-depth-keel,0,10))
 if(!sand)continue
 for(let j=0;j<28;j++){
 const k=(j*.618+t*.12)%1,along=progress?Math.sin(j*47)*53*span:-(own?34:70*span)-20*k
 const x=s.x+along*Math.sin(a)+Math.cos(j*11)*k*13,z=s.z+along*Math.cos(a)+Math.sin(j*31)*k*12
 puff(x-p.x,p.depth-bottom(x,z)+k*5,p.z-z,9+14*k,5+9*k,.37*sand*Math.sin(k*3.14),0xb3a47e,true)
 }
 }
 }
 debris.finish()
 for(let i=used;i<puffs.length;i++)puffs[i].visible=false
 }
}
