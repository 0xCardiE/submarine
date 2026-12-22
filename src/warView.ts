import * as T from 'three'
import {airframe} from './carrier'
import {lost} from './breakage'

// Tracers, muzzle flashes, shell splashes, falling charges and aircraft for warfare.ts.
// Every pool has a fixed size, so a busy battle costs the same as a quiet one.
const up=new T.Vector3(0,1,0),rad=Math.PI/180
function squadronModel(){
 const parts=airframe(false),count=parts.reduce((n,[g])=>n+(g.index?.count??g.attributes.position.count),0)
 const pos=new Float32Array(count*3),nor=new Float32Array(count*3),col=new Float32Array(count*3),c=new T.Color()
 let k=0
 for(const [g,paint] of parts){
 const {position,normal}=g.attributes,n=g.index?.count??position.count
 c.set(paint)
 for(let i=0;i<n;i++,k++){
 const j=g.index?g.index.getX(i):i
 pos.set([position.getX(j),position.getY(j),position.getZ(j)],k*3)
 nor.set([normal.getX(j),normal.getY(j),normal.getZ(j)],k*3)
 col.set([c.r,c.g,c.b],k*3)
 }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('normal',new T.BufferAttribute(nor,3));geo.setAttribute('color',new T.BufferAttribute(col,3))
 // The deck model rests on its tail wheel. Level it and point the nose along +z.
 geo.translate(0,-1.75,0).rotateZ(.118).rotateY(Math.PI/2)
 return geo
}
export function warView(scene,sprayMap,smokeMap){
 const group=new T.Group();scene.add(group)
 const tracers=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.95,depthWrite:false,blending:T.AdditiveBlending,fog:false}),220)
 tracers.frustumCulled=false;tracers.layers.set(1);group.add(tracers)
 const hot=new T.Color(0xffd27a),red=new T.Color(0xff7a45),pale=new T.Color(0xfff2c4)
 for(let i=0;i<220;i++)tracers.setColorAt(i,hot)
 const sprites=(n,map,color,additive=false)=>Array.from({length:n},()=>{
 const s=new T.Sprite(new T.SpriteMaterial({map,color,transparent:true,depthWrite:false,blending:additive?T.AdditiveBlending:T.NormalBlending}))
 s.visible=false;s.layers.set(1);group.add(s);return s
 })
 const flashes=sprites(14,sprayMap,0xffb65c,true),smoke=sprites(44,smokeMap,0xb9b6ad),plumes=sprites(60,sprayMap,0xe9f6f7)
 const bursts=sprites(6,smokeMap,0xcdf6ff,true)
 for(const s of plumes)s.center.set(.5,.12)
 const drums=new T.InstancedMesh(new T.CylinderGeometry(.55,.55,1.7,10),new T.MeshStandardMaterial({color:0x39423f,roughness:.7}),24)
 drums.frustumCulled=false;group.add(drums)
 const steel=new T.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:.18})
 let model=null
 const disc=new T.MeshBasicMaterial({color:0x39342c,transparent:true,opacity:.24,side:T.DoubleSide,depthWrite:false})
 const planes=Array.from({length:6},()=>{
 const root=new T.Group();root.rotation.order='YXZ';root.visible=false;group.add(root)
 return root
 })
 const hulls=new Map(),root=new T.Object3D(),a=new T.Vector3(),b=new T.Vector3(),dir=new T.Vector3()
 let used={flash:0,smoke:0,plume:0,burst:0,tracer:0,drum:0}
 const take=(list,key)=>list[used[key]++]
 function streak(from,to,width,color){
 if(used.tracer>=220)return
 dir.subVectors(to,from);const n=dir.length();if(n<.01)return
 root.position.addVectors(from,to).multiplyScalar(.5)
 root.quaternion.setFromUnitVectors(up,dir.divideScalar(n));root.scale.set(width,n,width);root.updateMatrix()
 tracers.setMatrixAt(used.tracer,root.matrix);tracers.setColorAt(used.tracer++,color)
 }
 function puff(x,y,z,size,alpha,tone){
 const s=take(smoke,'smoke');if(!s)return
 s.visible=true;s.position.set(x,y,z);s.scale.setScalar(size);s.material.opacity=alpha;s.material.color.setScalar(tone)
 }
 // Hull matrices are one frame old at most, which no eye can see.
 const muzzleOf=(p,q)=>{
 const actor=hulls.get(q.source)
 if(actor){
 const {g,s}=actor,front=q.mount<0
 const angle=Math.atan2(p.x-s.x,p.z-s.z)-s.course*rad,turn=front?angle:angle+Math.PI
 const reach=q.kind==='light'?0:front?-10:10,side=q.barrel?(q.barrel-1.5)*1.3:0
 a.set(q.mount+reach*Math.cos(turn),q.kind==='light'?19:q.bore?Math.abs(q.mount)<40?17.5:14.5:Math.abs(q.mount)<50?16.8:12.9,reach*Math.sin(turn)+side).applyMatrix4(g.matrixWorld)
 return a
 }
 return a.set(q.x-p.x,q.h,p.z-q.z)
 }
 return {
 // Called for each ship drawn, before the shells that leave its guns.
 ship:(s,g)=>{hulls.set(s.i,{s,g})},
 working:(s,x)=>!lost(s,'mount',x),
 update(p,t,below,day,wind,sample=(x,z)=>0){
 used={flash:0,smoke:0,plume:0,burst:0,tracer:0,drum:0}
 for(const s of [...flashes,...smoke,...plumes,...bursts])s.visible=false
 const deep=p.depth>12&&!below,light=.3+.7*day
 for(const q of p.war?.shells||[]){
 const age=p.time-q.start,u=age/Math.max(.01,q.end-q.start),after=p.time-q.end
 if(age<0||deep)continue
 const tx=q.to.x-p.x,tz=p.z-q.to.z
 if(below){
 if(q.kind!=='charge')continue
 const splash=.7
 if(after<0){
 if(age<splash||used.drum>=24)continue
 const depth=q.level*(age-splash)/(q.end-q.start-splash)
 root.position.set(tx,p.depth-depth,tz);root.rotation.set(age*2.1,age,1.2);root.scale.setScalar(1);root.updateMatrix()
 drums.setMatrixAt(used.drum++,root.matrix)
 }else if(after<1.6){
 const s=take(bursts,'burst');if(!s)continue
 s.visible=true;s.position.set(tx,p.depth-q.level+after*3,tz);s.scale.setScalar(6+42*Math.sqrt(after));s.material.opacity=.95*Math.pow(1-after/1.6,1.6)
 }
 continue
 }
 const start=muzzleOf(p,q),sx=start.x,sy=start.y,sz=start.z
 const arc=q.kind==='shell'?Math.hypot(tx-sx,tz-sz)*.055:0
 const at=(v,out)=>out.set(sx+(tx-sx)*v,sy*(1-v)+4*arc*v*(1-v),sz+(tz-sz)*v)
 if(q.kind==='shell'){
 if(u<1){at(u,b);const head=b.clone();at(Math.max(0,u-.022-.01*q.bore),b);streak(head,b,.35+.22*q.bore,hot)}
 if(age<.24){
 const s=take(flashes,'flash')
 if(s){s.visible=true;s.position.set(sx,sy,sz);s.scale.setScalar((6+q.bore*4)*(1+age*5));s.material.opacity=1-age/.24}
 }
 if(age<2.6&&!q.barrel)puff(sx+wind.x*age*4,sy+1+age*2.4,sz+wind.z*age*4,5+q.bore*3+age*(6+q.bore*2),.6*(1-age/2.6),.62*light+.1)
 }else if((q.kind==='light'||q.kind==='strafe')&&u<1.5){
 for(let j=0;j<5;j++){
 const v=u*1.5-j*.11
 if(v<=0||v>=1)continue
 at(v,b);const head=b.clone();at(Math.max(0,v-.03),b);streak(head,b,.2,q.kind==='strafe'?red:pale)
 }
 }else if(q.kind==='bomb'&&u<1&&used.drum<24){
 root.position.set(sx+(tx-sx)*u,sy*(1-u*u),sz+(tz-sz)*u);root.rotation.set(0,Math.atan2(tx-sx,tz-sz),Math.PI/2+u);root.scale.set(.7,1.2,.7);root.updateMatrix()
 drums.setMatrixAt(used.drum++,root.matrix)
 }else if(q.kind==='charge'&&age<.7&&used.drum<24){
 const v=age/.7
 root.position.set(sx+(tx-sx)*v,(4+14*v)*(1-v)+.2,sz+(tz-sz)*v);root.rotation.set(age*6,0,1.3);root.scale.setScalar(1);root.updateMatrix()
 drums.setMatrixAt(used.drum++,root.matrix)
 }
 if(after<0||after>3.6)continue
 const sea=sample(q.to.x,q.to.z)
 if(q.hit&&q.kind!=='charge'){
 if(after<.3){const s=take(flashes,'flash');if(s){s.visible=true;s.position.set(tx,sea+3,tz);s.scale.setScalar(5+q.bore*5+after*30);s.material.opacity=1-after/.3}}
 if(after<2.4&&q.bore>=0)puff(tx+wind.x*after*4,sea+4+after*4,tz+wind.z*after*4,6+after*9,.7*(1-after/2.4),.2)
 }
 const small=q.bore<0,height=small?2.6:q.kind==='charge'?26:[15,24,36][q.bore]??15,life=small?.7:2.6+q.bore*.5
 if(after>life||q.kind==='charge'&&q.level>70)continue
 const v=after/life,rise=Math.sin(Math.PI*Math.min(1,.12+v*.95))
 for(let j=0;j<(small?1:2);j++){
 const s=take(plumes,'plume');if(!s)break
 s.visible=true;s.position.set(tx,sea-.4,tz)
 // The map is wide. Turn it on end for a column, flat for the collapse ring.
 s.material.rotation=j?0:Math.PI/2;s.center.set(j?.5:.12,j?.3:.5)
 if(j)s.scale.set(height*(.5+v*1.1),height*.35*(1-v*.5),1)
 else s.scale.set(height*(.35+rise),height*(.26+.24*v),1)
 s.material.opacity=(j?.5:.92)*(1-v)**.8;s.material.color.setRGB(.93*light,.97*light,.98*light)
 }
 }
 let n=0
 for(const q of p.war?.planes||[]){
 const m=planes[n];if(!m||deep||below)break
 if(!m.children.length){
 model??=squadronModel()
 const body=new T.Mesh(model,steel);body.castShadow=true
 const fan=new T.Mesh(new T.CircleGeometry(1.42,20),disc);fan.position.set(0,.02,3.95)
 m.add(body,fan)
 }
 n++;m.visible=true
 m.position.set(q.x-p.x,Math.max(1,q.y),p.z-q.z)
 // Slightly oversized, so a fighter still reads as one at a kilometre.
 m.scale.setScalar(1.55)
 m.rotation.set(q.pitch,Math.PI-q.heading*rad,-q.bank)
 if(q.leg==='fall'||q.smoking)for(let j=1;j<(q.leg==='fall'?13:8);j++){
 const back=j*7,h=q.heading*rad
 puff(q.x-p.x-Math.sin(h)*back,q.y+(q.leg==='fall'?j*2.6:0),p.z-q.z+Math.cos(h)*back,3+j*1.3,.75*(1-j/14),q.leg==='fall'?.1:.3)
 }
 }
 for(;n<planes.length;n++)planes[n].visible=false
 tracers.count=used.tracer;drums.count=used.drum
 tracers.instanceMatrix.needsUpdate=drums.instanceMatrix.needsUpdate=true
 if(tracers.instanceColor)tracers.instanceColor.needsUpdate=true
 group.visible=true;hulls.clear()
 }
 }
}
