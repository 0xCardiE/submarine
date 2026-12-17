import * as T from 'three'
import {swell} from './fleet'
const smooth=T.MathUtils.smoothstep
export function descent(f,side){
 // Flooding, bow plunge, stern lift and final slide. Leave the last seconds for the wash.
 const bow=smooth(f,.11,.73),slip=smooth(f,.63,.94)
 return {pitch:.08*smooth(f,0,.34)+.88*bow+.25*slip,
 roll:side*(.21*smooth(f,0,.46)+.34*smooth(f,.4,.89)),
 drop:5*smooth(f,0,.38)+19*bow+73*slip}
}
const waterline=new T.Plane(new T.Vector3(0,1,0),0)
let flameMap
function flame(){
 if(flameMap)return flameMap
 const c=document.createElement('canvas');c.width=64;c.height=128
 const ctx=c.getContext('2d')
 for(let i=0;i<11;i++){
 const y=114-i*8,r=31-i*2.15,x=32+Math.sin(i*.83)*i*.67
 const g=ctx.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,i<5?'#fffad1':'#ffb229');g.addColorStop(.4,'#ff9314e0');g.addColorStop(.73,'#ed44016d');g.addColorStop(1,'#c4280000')
 ctx.fillStyle=g;ctx.fillRect(0,0,64,128)
 }
 flameMap=new T.CanvasTexture(c);flameMap.colorSpace=T.SRGBColorSpace
 return flameMap
}
export function shipEffects(map){
 const group=new T.Group()
 function sprite(texture,color){
 const v=new T.Sprite(new T.SpriteMaterial({map:texture,color,transparent:true,depthWrite:false,clippingPlanes:[waterline]}))
 v.layers.set(1);group.add(v);return v
 }
 const flames=Array.from({length:24},()=>sprite(flame(),0xffffff))
 const smoke=Array.from({length:27},()=>sprite(map,0x292624))
 const cloud=Array.from({length:64},()=>sprite(map,0xe6f4f4))
 const anchor=new T.Vector3()
 const geometry=new T.BufferGeometry(),dots=new T.BufferAttribute(new Float32Array(1900*3),3)
 geometry.setAttribute('position',dots)
 const spray=new T.Points(geometry,new T.PointsMaterial({map,size:.74,transparent:true,depthWrite:false,color:0xe6fbff}))
 spray.frustumCulled=false;spray.layers.set(1);group.add(spray)
 // At grazing angles a flat ring is thinner than a pixel. Give each
 // travelling breaker a raised face and an irregular line of white water.
 const wave=new T.PlaneGeometry(1,1,160,1)
 const verts=wave.attributes.position
 const waves=Array.from({length:3},()=>{
 const v=new T.Mesh(wave.clone(),new T.MeshBasicMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,vertexColors:true}))
 v.geometry.setAttribute('color',new T.BufferAttribute(new Float32Array(verts.count*3),3))
 v.layers.set(1);v.frustumCulled=false;group.add(v);return v
 })
 wave.dispose()
 function update(g,s,p,t,storm,span,f,hit,day){
 group.visible=!!(s.burning||hit<3||f>0)
 if(!group.visible)return
 // Transform just the anchors. Gravity, wind and the sea stay in world space.
 for(let k=0;k<3;k++){
 anchor.set([[-27,3,44],[-15,5,45],[-28,8,35],[-20,8,39],[-34,-4,40],[-36,3,43]][s.type][k],[[10,18,10],[15,8,15],[24,22,18],[21,12,11],[11,11,19],[11,21,11]][s.type][k],k===1?-5:5).applyMatrix4(g.matrixWorld)
 const level=swell(p.x+anchor.x,p.z-anchor.z,t,storm)
 const exposure=smooth(anchor.y-level,0,3*span)
 const heat=exposure*(s.burning?1:1-smooth(hit,1,3))
 for(let i=0;i<8;i++){
 const j=k*8+i,v=flames[j],a=j*2.4+t*4
 v.visible=heat>0
 if(!v.visible)continue
 const h=(12+Math.sin(a)*3.1+Math.cos(j*11+t*7)*2.3)*span*heat
 v.position.set(anchor.x+span*(5*Math.sin(j*23)+.55*Math.cos(a)),anchor.y+.45*h,anchor.z+span*3*Math.cos(j*23))
 v.scale.set(h*(.5+.15*Math.sin(a*1.7)),h*(1.15+.28*Math.sin(a*1.42)),1);v.material.opacity=.73*heat
 v.material.rotation=-.07-.14*storm+.21*Math.sin(a)
 }
 for(let i=0;i<9;i++){
 const v=smoke[9*k+i],u=(i/9+t*.17+k*.37)%1
 v.visible=heat>0
 if(!v.visible)continue
 v.position.set(anchor.x+span*(u*(14+storm*37)+2*Math.sin(16*u)),anchor.y+span*(5+u*39),anchor.z)
 v.scale.setScalar(span*(9+29*u));v.material.opacity=heat*.65*(1-u)*smooth(u,0,.1)
 }
 }
 const wash=smooth(f,.06,.24)*(1-smooth(f,.91,1))
 spray.visible=wash>0
 const surge=.18+.49*Math.exp(-(((f-.42)/.07)**2))+.96*Math.exp(-(((f-.812)/.059)**2))
 const a=s.course*Math.PI/180,dx=Math.sin(a),dz=-Math.cos(a)
 const length=span*(62-48*smooth(f,.4,.86)),center=span*(18-45*smooth(f,.33,.8))
 const x=g.position.x+dx*center,z=g.position.z+dz*center
 let n=0
 for(const onset of [.22,.39,.56,.69,.79,.84]){
 const u=(f-onset)/.157
 if(u<0||u>=1||n>=waves.length)continue
 const v=waves[n++],pos=v.geometry.attributes.position,col=v.geometry.attributes.color
 const shift=(onset<.56?40:-24)*span
 v.position.set(g.position.x+dx*shift,0,g.position.z+dz*shift)
 v.visible=true;v.material.opacity=.77*smooth(u,0,.13)*(1-smooth(u,.36,1))
 for(let i=0;i<161;i++){
 const a=i*Math.PI/80,noise=Math.sin(a*7-t)+.54*Math.sin(a*17+t*2)+.18*Math.cos(a*59-t*3)
 const r=12+u*99+noise*1.6,h=(2.3+.82*noise)*(1-u)*span
 const lum=(.43+.4*day)*(.78+.14*noise)
 pos.setXYZ(i,Math.sin(a)*r,h,Math.cos(a)*r)
 pos.setXYZ(i+161,Math.sin(a)*(r+5),0,Math.cos(a)*(r+5))
 col.setXYZ(i,lum*.86,lum,lum);col.setXYZ(i+161,.008,.055,.074)
 }
 pos.needsUpdate=col.needsUpdate=true
 }
 for(;n<waves.length;n++)waves[n].visible=false
 cloud.forEach((v,j)=>{
 v.visible=wash>0
 if(!v.visible)return
 const u=(j*.618+t*.44)%1,along=length*Math.sin(j*7.31),across=(j%2?1:-1)*span*(8+u*24)
 v.position.set(x+dx*along-dz*across,span*(.32+Math.sin(Math.PI*u)*surge*(3+j%9)),z+dz*along+dx*across)
 v.scale.set(span*(7+u*9),span*(2+surge*(2+j%7)),1)
 v.material.opacity=wash*(.08+.11*day)*Math.sin(Math.PI*u)
 })
 if(!spray.visible)return
 spray.material.opacity=wash*(.25+.32*day)
 for(let j=0;j<dots.count;j++){
 const u=(j*.618034+t*(.4+.12*Math.sin(j)))%1,along=length*Math.cos(j*13.731+u*.14)
 const across=(j%2?1:-1)*span*(6+u*(8+j%21))
 dots.setXYZ(j,x+dx*along-dz*across,span*4*u*(1-u)*surge*(2+(j%24)*(.54+.46*Math.cos(j*.17))),z+dz*along+dx*across)
 }
 dots.needsUpdate=true
 }
 return {group,update}
}
