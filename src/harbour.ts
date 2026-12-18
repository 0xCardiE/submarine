import {profile} from './graphics'
import {district} from './landmarks'
import {dockLife,lantern} from './life'
import * as T from 'three'
import {dist,ports,height,land} from './world'
import {docks} from './traffic'
import {masonry,foliage} from './masonry'
import {relief} from './coast'

// Port-local X runs along the waterfront. Positive Z points out to sea.
export function waterfront(port){
 const berth=docks[port.id]
 // The two lagoon services berth kilometres offshore. Search for the
 // settlement around its map label even on these long approaches.
 const ratio=Math.min(1,780/dist(berth,port))
 const dock={x:port.x+(berth.x-port.x)*ratio,z:port.z+(berth.z-port.z)*ratio}
 const bearing=Math.atan2(port.x-dock.x,dock.z-port.z)
 let best=Infinity,angle=bearing,range=0
 for(let k=-15;k<=15;k++){
 const a=bearing+k*.086
 for(let r=12;r<=2600;r+=12){
 const x=dock.x+r*Math.sin(a),z=dock.z-r*Math.cos(a)
 if(!land(x,z))continue
 // Prefer a connected shore to offshore rocks or narrow spits.
 let penalty=0
 for(const offset of [48,96,164]){
 if(!land(x+offset*Math.sin(a),z-offset*Math.cos(a)))penalty+=360
 }
 const cost=dist({x,z},port)+r*.17+Math.abs(height(x,z))*4+penalty
 if(cost<best){best=cost;angle=a;range=r}
 break
 }
 }
 // Align streets with the shore, even when the approach is oblique.
 const x=dock.x+range*Math.sin(angle),z=dock.z-range*Math.cos(angle)
 let east=0,south=0
 for(const radius of [65,140,220])for(let i=0;i<32;i++){
 const a=i*Math.PI/16
 if(land(x+radius*Math.sin(a),z-radius*Math.cos(a)))continue
 east+=Math.sin(a);south+=Math.cos(a)
 }
 return {x,z,angle:Math.hypot(east,south)>5?Math.atan2(east,south):-angle}
}

function town(port,paint,solid,shapes,leaves){
 const g=new T.Group(),origin=waterfront(port)
 g.rotation.y=origin.angle;g.userData.origin=origin
 const C=Math.cos(origin.angle),S=Math.sin(origin.angle)
 function ground(x,z){
 const a=origin.x+C*x+S*z,b=origin.z+S*x-C*z
 return land(a,b)?relief(a,b,Math.max(.65,height(a,b))):-1
 }
 let seed=Math.floor(Math.abs(port.x+port.z))
 const rng=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
 // Soft contact shade under buildings and tree stands. The mask is in
 // local coordinates so it stays anchored during terrain grid rebuilds.
 const shade=document.createElement('canvas')
 shade.width=shade.height=512
 const pen=shade.getContext('2d')
 pen.fillStyle='#fff';pen.fillRect(0,0,512,512)
 pen.translate(256,256);pen.scale(.25,-.25)
 function shadow(x,z,w,d){
 pen.save();pen.translate(x,z);pen.scale(w,d)
 const grad=pen.createRadialGradient(0,0,0,0,0,1)
 grad.addColorStop(0,'#000b');grad.addColorStop(.57,'#0006');grad.addColorStop(1,'#0000')
 pen.fillStyle=grad;pen.fillRect(-1,-1,2,2);pen.restore()
 }
 g.userData.shade=new T.CanvasTexture(shade)
 const groups=shapes.map(()=>[])
 const pos=[],uv=[]
 function add(x,y,z,w,h,d,color,kind=0,angle=0){
 const mat=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),angle),new T.Vector3(w,h,d))
 groups[kind].push({mat,color})
 }
 function face(tile,a,b,c,d=c){
 const u=(tile%4)/4,v=.75-Math.floor(tile/4)/4
 const l=u+.002,r=u+.248,bottom=v+.002,top=v+.248
 pos.push(...a,...b,...c)
 uv.push(l,bottom,r,bottom,d===c?u+.125:r,top)
 if(c!==d){pos.push(...a,...c,...d);uv.push(l,bottom,r,top,l,top)}
 }
 function walls(x,y,z,w,h,d,tile){
 const a=x-w/2,b=x+w/2,l=z-d/2,r=z+d/2,t=y+h
 face(tile,[a,y,r],[b,y,r],[b,t,r],[a,t,r])
 face(tile,[b,y,l],[a,y,l],[a,t,l],[b,t,l])
 face(tile,[a,y,l],[a,y,r],[a,t,r],[a,t,l])
 face(tile,[b,y,r],[b,y,l],[b,t,l],[b,t,r])
 }
 function roof(x,y,z,w,d,h,tile){
 const a=x-w/2,b=x+w/2,l=z-d/2,r=z+d/2
 const ridge=Math.max(0,w*.5-d*.36)
 const left=[x-ridge,y+h,z],right=[x+ridge,y+h,z]
 face(tile,[a,y,r],[b,y,r],right,left)
 face(tile,[b,y,l],[a,y,l],left,right)
 face(tile,[a,y,l],[a,y,r],left)
 face(tile,[b,y,r],[b,y,l],right)
 add(x,y-.16,z,w,.36,d,0x684330)
 }
 const lamps=[]
 const large=['trieste','bari','venice','split','rijeka','ancona','brindisi','pula'].includes(port.id)
 const village=port.radius<800
 const reach=large?685:village?420:515
 const lots=[]
 let tower=null,score=Infinity
 for(let row=0;row<(large?29:24);row++){
 const z=224-row*21
 for(let u=-reach;u<reach;u+=21){
 const x=u+3*rng()+row%2*4,zz=z+4*rng()+7*Math.sin(x*.014)
 const y=ground(x,zz)
 if(y<0||y>115||rng()>(large?.97:.88)-Math.abs(x)/reach*.27-row*.013)continue
 const w=12+6*rng(),d=10+6*rng()
 const corners=[ground(x-w/2,zz+d/2),ground(x+w/2,zz+d/2),ground(x+w/2,zz-d/2),ground(x-w/2,zz-d/2)]
 if(Math.min(...corners)<0||Math.max(...corners)-Math.min(...corners)>9)continue
 const lot={x,y,z:zz,w,d}
 lots.push(lot)
 const rank=Math.abs(x-30)*.4+Math.abs(zz+98)+Math.abs(y-14)
 if(rank<score){score=rank;tower=lot}
 }
 }
 if(tower){
 const near=q=>lots.filter(o=>Math.hypot(q.x-o.x,q.z-o.z)<60).length
 if(near(tower)<6)tower=lots.find(q=>near(q)>=8)
 }
 const reserved=district(port.id,lots,ground,add,walls,roof)
 for(const lot of lots){
 if(reserved.includes(lot))continue
 const {x,y,z,w,d}=lot
 shadow(x,z,w*1.14,d*1.16)
 const base=y+.15
 // Continuous stone plinths bury the lower edge on sloping plots.
 walls(x,-3,z,w+.14,base+3,d+.14,14)
 if(lot===tower){
 const h=village?24:32
 walls(x,base,z,9,h,9,14)
 for(const j of [h-7,h,h+8])add(x,base+j,z,10.6,.81,10.6,0xe9d9b8)
 walls(x,base+h,z,8.5,8,8.5,15)
 roof(x,base+h+8.6,z,10,14,12,12)
 add(x,base+h+21,z,.36,3,.36,0x362d1b)
 add(x,base+h+21.6,z,1.9,.26,.26,0x362d1b)
 continue
 }
 const floors=2+Math.min(2,Math.floor(rng()*(large?3:2.4)+(large?.7:0)))
 const h=floors*(3.45+rng()*.58)
 walls(x,base,z,w,h,d,(floors-2)*4+Math.floor(rng()*4))
 roof(x,base+h,z,w+1,d+.96,2.4+d*.073,rng()>.57?12:13)
 // Deep window reveals, stone cornices and canvas along the sea-facing streets.
 if(base<25&&Math.abs(x)<380){
 const front=z+d*.5,key=Math.floor(Math.abs(x*13+z))
 add(x,base+h-.18,front,w+.3,.31,.71,0xe5d6b8)
 if(key%3!==1){
 const rail=base+h/floors+.2
 add(x,rail,front+.7,w*.52,.24,1.56,0xccbfa9)
 add(x,rail+1.06,front+1.43,w*.52,.082,.09,0x303636)
 for(let j=-5;j<=5;j++)add(x+j*w*.051,rail+.51,front+1.43,.068,1.08,.07,0x303636)
 for(const side of [-1,1]){
 add(x+side*w*.256,rail+1.06,front+.72,.08,.08,1.52,0x303636)
 add(x+side*2,rail+.33,front+1.16,.68,.44,.53,0x8d422d)
 add(x+side*2,rail+.65,front+1.16,.51,.28,.35,0x4a602f,1)
 }
 }
 if(base<10&&key%3===0){
 for(let j=-6;j<=6;j++){
 const u=x+j*w*.057,colour=j%2?0xe5d8bd:[0x84392e,0x244d56,0x717338][key%5%3]
 add(u,base+3.03,front+1.16,w*.058,.14,2.42,colour)
 add(u,base+2.81,front+2.35,w*.058,.44,.12,colour)
 }
 for(const side of [-1,1])add(x+side*w*.35,base+1.48,front+2.25,.1,3,.1,0x453e33)
 }
 }
 if(rng()<.72){
 add(x+w*.28,base+h+2.6,z-1,1.04,3.8,1.14,0xbda387)
 add(x+w*.28,base+h+4.6,z-1,1.21,.34,1.33,0x805645)
 }
 }
 // Cypresses along lanes and irregular pine groves beyond the rooftops.
 for(let i=0;i<1650;i++){
 const x=(rng()-.5)*reach*3.1,z=286-rng()*970,y=ground(x,z)
 if(y<1.6||y>240||lots.some(q=>Math.abs(q.x-x)<q.w*.5+2&&Math.abs(q.z-z)<q.d*.5+2))continue
 const slim=rng()<.31,h=6+8*rng(),w=slim?h*.26:h*1.14,rotation=rng()*3.14
 shadow(x,z,9,9)
 const tint=[0xc0d4bd,0xc3cec2,0xa0b5ac,0xe3e0c3][i%4]
 for(const angle of [rotation,rotation+Math.PI*.5])add(x,y+h*.5-1.6,z,w,h,1,tint,slim?5:6,angle)
 if(!slim&&i%3){
 for(const side of [-1,1]){
 const u=x+side*5,v=z+4,level=ground(u,v)
 if(level<2)continue
 for(const a of [rotation,rotation+Math.PI*.5])add(u,level+h*.29-1,v,w*.74,h*.67,1,tint,6,a)
 }
 }
 }
 // Each quay segment follows the mapped water's edge.
 const piers=[]
 let last=null
 for(let x=-reach;x<=reach;x+=10){
 let z=268
 while(z>-320&&ground(x,z)<0)z-=3
 if(z<=-320||ground(x,z+3)>=0||ground(x,z)>14){last=null;continue}
 if(last&&Math.abs(z-last.z)<24){
 const a=last.x,b=x,l=last.z+4,r=z+4
 face(14,[a,-2,l],[b,-2,r],[b,2.4,r],[a,2.4,l])
 face(14,[a,2.4,l],[b,2.4,r],[b,2.4,r-13],[a,2.4,l-13])
 add((a+b)/2,2.45,(l+r)/2,Math.hypot(10,l-r)+.4,.28,.9,0xc0ad8e,0,Math.atan2(l-r,10))
 add(x,2.8,z+3,.54,.66,.54,0x353330)
 add(x,3.15,z+3,.86,.16,.66,0x39362e)
 if(Math.abs(x)<350&&Math.abs(l-r)<5){
 const u=x-5,v=(l+r)/2
 for(const sign of [-1,1])add(u+sign*.51,1.6,v+.24,.094,2.84,.12,0x4e4133)
 for(let j=0;j<7;j++)add(u,.38+j*.41,v+.28,1.1,.09,.13,0x574638)
 if(x%30===0)for(let j=0;j<5;j++){
 add(u-2+j%3*1.52,3.21+Math.floor(j/3)*1.44,v-2.54,1.45,1.42,1.54,0x885738)
 add(u-2+j%3*1.52,3.25+Math.floor(j/3)*1.44,v-2.54,1.46,.11,1.56,0x423e32)
 }
 }
 }
 last={x,z}
 if(Math.abs(x)<290&&ground(x,z+45)<0&&ground(x,z+106)<0)piers.push({x,z})
 }
 function pier(x,z,len,main){
 const w=main?12:6
 add(x,1.72,z+len/2,w,1.05,len,0x887b68)
 for(const side of [-1,1]){
 for(let j=7;j<len;j+=9){
 add(x+side*(w*.5-.55),0,z+j,.84,5.2,.84,0x423e35)
 add(x+side*(w*.5-.55),2.71,z+j,1.01,.31,1.01,0x292d28)
 }
 }
 for(let j=13;j<len-12;j+=22){
 add(x,4.7,z+j,.23,5.4,.23,0x3c3934)
 add(x,7.44,z+j,.89,.53,.89,0xe9ce8a)
 lamps.push([x,7.44,z+j])
 }
 }
 if(piers.length){
 piers.sort((a,b)=>Math.abs(a.x)-Math.abs(b.x))
 const {x,z}=piers[0],len=village?86:124,b=z+len
 pier(x,z,len,true)
 // Small moored fishing craft with painted gunwales and bare masts.
 for(let j=0;j<5;j++){
 const side=j%2?1:-1,u=x+side*(10+rng()*2),v=z+22+Math.floor(j/2)*20
 if(ground(u,v)>0)continue
 const hull=[0x354956,0x793f2a,0x385b56,0x614936,0x233d48][j]
 add(u,.23,v,2.12,1.3,6.21,hull,1)
 add(u,.92,v,2.19,.47,6.32,0xe5cc9d,1)
 add(u,1.17,v,1.85,.15,5.6,hull,1)
 add(u,1.86,v-1,2.14,1.4,2.7,0xd3bb94)
 add(u,2.11,v-1,2.18,.56,2.74,0x23363a)
 add(u,5.63,v+1.6,.15,9.24,.15,0x523c28)
 }
 const secondary=piers.filter(q=>Math.abs(q.x-x)>102)
 g.userData.life=dockLife(g,x,z,len,ground,secondary[0],large)
 if(secondary.length)pier(secondary[0].x,secondary[0].z,67,false)
 // Masonry beacon, gallery rail, glass lantern and conical cap.
 add(x,.8,b,15,4,15,0x746e64,2)
 add(x,10,b,8,16,8,0xe3d8ba,3)
 add(x,13,b,7.1,3.5,7.1,0xa5442e,3)
 add(x,18,b,9,.78,9,0x303936,2)
 for(let i=0;i<12;i++){
 const a=i*Math.PI/6
 add(x+4*Math.sin(a),19,b+4*Math.cos(a),.16,1.8,.16,0x303936)
 add(x+2.38*Math.sin(a),20.1,b+2.38*Math.cos(a),.18,4,.18,0x26373e)
 }
 add(x,19.87,b,8.3,.16,8.3,0x343b3c,2)
 add(x,20.5,b,4.6,3.6,4.6,0x3a5055,2)
 add(x,23.42,b,6.8,2.55,6.8,0x8c412e,4)
 const lamp=new T.Mesh(shapes[1],new T.MeshBasicMaterial({color:0xffe6aa}))
 lamp.position.set(x,21,b);g.userData.beam=lantern(g,x,21,b,370);g.userData.lamp=lamp;g.add(lamp)
 }
 if(lamps.length){
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(lamps.flat(),3))
 const lights=new T.Points(geo,new T.ShaderMaterial({
 uniforms:{level:{value:0}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:`void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(3400.*projectionMatrix[1][1]/max(1.,-p.z),2.,74.);}`,
 fragmentShader:`uniform float level;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(1.,.61,.26,level*(exp(-r*12.)+.83*(1.-smoothstep(.0,.08,r))));}`
 }))
 g.add(lights);g.userData.lights=lights
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.computeVertexNormals()
 g.add(new T.Mesh(geo,paint));g.userData.geo=geo
 groups.forEach((items,i)=>{
 if(!items.length)return
 const mesh=new T.InstancedMesh(shapes[i],i>=5?leaves[i-5]:solid,items.length)
 items.forEach((v,j)=>{mesh.setMatrixAt(j,v.mat);mesh.setColorAt(j,new T.Color(v.color))})
 g.add(mesh)
 })
 return g
}
export function portsView(scene,shadeUniforms){
 const built=new Map(),paint=masonry(),solid=new T.MeshLambertMaterial()
 const leaves=[foliage(true),foliage(false)]
 const shapes=[new T.BoxGeometry(),new T.DodecahedronGeometry(1),new T.CylinderGeometry(.5,.5,1,16),new T.CylinderGeometry(.36,.56,1,16),new T.ConeGeometry(.5,1,16),new T.PlaneGeometry(),new T.PlaneGeometry()]
 return (p,t,day,below=false,sample=(x,z)=>0,skiffs=[])=>{
 paint.emissiveIntensity=.9*(1-T.MathUtils.smoothstep(day,.14,.8))
 let nearest=4000
 shadeUniforms.strength.value=0
 for(const port of ports){
 let group=built.get(port)
 const distance=dist(p,port)
 if(group&&distance>15500){
 scene.remove(group);group.userData.geo.dispose();group.userData.shade.dispose();if(shadeUniforms.tex.value===group.userData.shade)shadeUniforms.tex.value=null
 group.children.forEach(o=>{if(o.isInstancedMesh)o.dispose()})
 group.userData.lights?.material.dispose();group.userData.lights?.geometry.dispose();group.userData.beam?.dispose();group.userData.life?.dispose();group.userData.lamp?.material.dispose();built.delete(port)
 continue
 }
 if(below||p.depth>12||distance>profile.range){if(group)group.visible=false;continue}
 if(!group){group=town(port,paint,solid,shapes,leaves);scene.add(group);built.set(port,group)}
 const {origin,lamp,life}=group.userData
 if(life){
 const c=Math.cos(origin.angle),s=Math.sin(origin.angle)
 life.update(t,distance,(x,z)=>sample(origin.x+c*x+s*z,origin.z+s*x-c*z),(x,z,yaw,speed)=>{
 if(distance<1300)skiffs.push({x:origin.x+c*x+s*z,z:origin.z+s*x-c*z,dx:Math.sin(origin.angle+yaw),dz:-Math.cos(origin.angle+yaw),speed})
 },((p.start??43200)+(p.time||0))/3600%24)
 }
 for(const obj of group.children)if(obj.isInstancedMesh&&leaves.includes(obj.material))obj.visible=distance<Math.min(profile.range*.6,5500)
 group.visible=true;group.position.set(origin.x-p.x,0,p.z-origin.z)
 if(distance<nearest){
 nearest=distance
 shadeUniforms.tex.value=group.userData.shade
 shadeUniforms.strength.value=1-T.MathUtils.smoothstep(distance,2000,4000)
 shadeUniforms.transform.value.set(origin.x,-origin.z,Math.cos(origin.angle),Math.sin(origin.angle))
 }
 const lights=group.userData.lights
 if(lights){lights.visible=day<.6;lights.material.uniforms.level.value=1-T.MathUtils.smoothstep(day,0,.6)}
 if(lamp){
 group.userData.beam.update(t*.45+port.x,day);lamp.visible=day<.88
 lamp.scale.setScalar(2.46+(1-day)*1.35*Math.pow(Math.max(Math.cos(t*1.6+port.x),0),16))
 }
 }
 }
}
