import {damagedMesh} from './breakage'
import {bedVertex,landing} from './resting'
import {shoals} from './marine'
import {shipModel,sizeOf} from './fleet'
import * as T from 'three'
import {foliage} from './masonry'
import {batch} from './life'
import {bottom} from './world'

function random(x,z){
 let n=Math.imul(x,73856093)^Math.imul(z,19349663)
 return ()=>((n=Math.imul(n,1664525)+1013904223|0)>>>0)/4294967296
}

// Instances use the same grid cells as the coast, including their diagonals.
export function headlands(surface){
 const cards=new T.PlaneGeometry()
 const b=batch(surface,24000,[cards,cards],[foliage(false),foliage(true)])
 const pos=surface.geometry.attributes.position
 return (ox,oz)=>{
 b.clear()
 for(let j=49;j<335;j+=2)for(let i=49;i<335;i+=2){
 const n=j*385+i,x=pos.getX(n),z=pos.getZ(n)
 const y=pos.getY(n)
 if(y<8||Math.hypot(x,z)>2250)continue
 const rng=random(ox+x,oz-z)
 const slope=Math.hypot(pos.getY(n+1)-y,pos.getY(n+385)-y)/16
 if(slope>.59)continue
 const density=Math.sin((ox+x)*.016)+Math.cos((oz-z)*.023)+.63*Math.sin((x+z+ox-oz)*.041)
 if(density<-.53||rng()<.08||y<17)continue
 for(let k=0;k<5+density*2;k++){
 const u=rng()*2,v=rng()*2,a=u%1,c=v%1,idx=n+Math.floor(u)+385*Math.floor(v)
 const base=a+c<1?pos.getY(idx)*(1-a-c)+pos.getY(idx+1)*a+pos.getY(idx+385)*c:pos.getY(idx+386)*(a+c-1)+pos.getY(idx+1)*(1-c)+pos.getY(idx+385)*(1-a)
 if(base<14)continue
 const type=rng()<.21?2:1,h=7+rng()*11,w=h*(type===2?.37:1.04),yaw=rng()*3
 const tint=rng()<.5?0xc7d2ab:0x9cae98
 for(const turn of [0,Math.PI/2])b.put(type-1,x+16*u,base+h*.39,z+16*v,w,h,1,tint,0,yaw+turn)
 }
 }
 b.finish()
 }
}

export function seabed(scene){
 const g=new T.Group();scene.add(g)
 const geo=new T.PlaneGeometry(512,512,64,64).rotateX(-Math.PI/2)
 const pos=geo.attributes.position
 const sand=new T.MeshStandardMaterial({color:0x8e876c,roughness:1})
 const depthUniform={value:0},shadow={value:new T.Vector4()},clock={value:0},origin={value:new T.Vector2()}
 sand.onBeforeCompile=shader=>{
 shader.uniforms.seconds=clock;shader.uniforms.anchor=origin;shader.uniforms.hullShade=shadow;shader.uniforms.anchorDepth=depthUniform
 shader.vertexShader='varying vec3 site;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n site=position;')
 shader.fragmentShader='varying vec3 site;uniform float seconds;uniform vec2 anchor;uniform vec4 hullShade;uniform float anchorDepth;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec2 q=site.xz+anchor;
 float ripple=sin(q.x*4.8+1.6*sin(q.y*.91)+sin(q.x*.62+q.y*2.7));
 vec2 a=q*.89;
 for(int k=0;k<3;k++)a+=.64*sin(a.yx*1.52+seconds*.48+float(k));
 float beam=pow(max(0.,1.-abs(sin(a.x)+cos(a.y))),5.);
 float grit=fract(sin(dot(floor(q*21.),vec2(.078,1.24)))*476.83);
 vec2 rel=site.xz-hullShade.xy;
 float along=dot(rel,hullShade.zw);
 float across=dot(rel,vec2(-hullShade.w,hullShade.z));
 float shade=exp(-pow(abs(along)*.031,4.)-across*across*.023);
 diffuseColor.rgb*=1.-.6*shade*exp(-abs((site.y+anchorDepth))*.02);
 diffuseColor.rgb*=.54+.12*ripple+.22*grit+.21*sin(q.x*.27+cos(q.y*.6))*cos(q.y*.17)+beam*(.17+.84*exp(site.y*.028));
 `)
 }
 const floor=new T.Mesh(geo,sand);g.add(floor)
 const rocks=batch(g,2400,[new T.DodecahedronGeometry(1)],[new T.MeshStandardMaterial({flatShading:true})])
 const grass=new T.PlaneGeometry(1,1,1,4).translate(0,.5,0)
 const weed=new T.MeshLambertMaterial({side:T.DoubleSide})
 weed.onBeforeCompile=shader=>{
 shader.uniforms.seconds=clock
 shader.vertexShader='uniform float seconds;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 transformed.x+=position.y*position.y*(.72+sin(seconds*1.42+instanceMatrix[3].x*.66+position.y*1.7));
 `)
 }
 const meadow=batch(g,18000,[grass],[weed])
 const life=shoals(g),rust=batch(g,560)
 const wreckPool=new Map<string,T.Mesh>()
 function wreckHull(type,half,index){
 const key=[type,half,index].join('/')
 if(!wreckPool.has(key)){
 const hull=shipModel(type)
 const paint=hull.material=new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide})
 paint.userData.age={value:0}
 paint.customProgramCacheKey=()=> 'sunken-'+half
 paint.onBeforeCompile=shader=>{
 shader.vertexShader='varying vec3 plate;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 plate=position;
 float fold=max(0.,position.y-14.);
 transformed.y-=fold*.76;
 transformed.z+=fold*.94;`)
 shader.uniforms.exposureAge=paint.userData.age
 shader.fragmentShader='uniform float exposureAge; varying vec3 plate;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 if((plate.x+sin(plate.y*1.7)+.4*sin(plate.z*3.))*${half}.0<0.)discard;
 float patina=.5+.3*sin(plate.x*2.7+sin(plate.y*.6))+.2*cos(plate.x*.31+plate.z*1.5);
 diffuseColor.rgb=mix(diffuseColor.rgb*.61,vec3(.183,.082,.038),patina*(.15+.65*exposureAge));
 float growth=smoothstep(.35,.91,patina)*exposureAge*(1.-smoothstep(-2.,6.,plate.y));
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.075,.11,.053),growth*.72);
 diffuseColor.rgb*=.5+.5*smoothstep(-1.,8.,plate.y);`)
 }
 wreckPool.set(key,hull);g.add(hull)
 }
 return wreckPool.get(key)
 }
 let ox=Infinity,oz=Infinity
 let excluded=[]
 function rebuild(){
 rocks.clear();meadow.clear()
 for(let i=0;i<pos.count;i++){
 const x=pos.getX(i),z=pos.getZ(i),a=ox+x,c=oz-z,r=random(a,c)
 const d=bottom(a,c)
 const y=bedVertex(a,c);r()
 pos.setY(i,y)
 if(d<6||Math.hypot(x,z)>188)continue
 // Leave the grounding footprint clear of decorative rock stacks.
 if(excluded.some(q=>{
 const angle=q.course*Math.PI/180,dx=a-q.x,dz=c-q.z
 return Math.abs(dx*Math.sin(angle)+dz*Math.cos(angle))<(q.split?96:77)*(q.span||1)+13&&Math.abs(dx*Math.cos(angle)-dz*Math.sin(angle))<28
 }))continue
 if(a%96===0&&c%96===0&&d>15&&d<80&&r()<.65){
 // Paired stacks of limestone meet over a narrow grotto.
 for(let j=0;j<=16;j++){
 const theta=j*Math.PI/16
 rocks.put(0,x+10*Math.cos(theta),y+9*Math.sin(theta),z+1.6*r(),2.9+r(),3+r(),5+2*r(),j%2?0x635f51:0x746e58,theta,r()*.3)
 }
 }
 if(r()<.18)for(let j=0;j<4;j++){
 const h=.29+1.83*r()
 rocks.put(0,x+5*r()-2.5,y-.23,z+5*r()-2.5,h*1.46,h,h*1.21,j%2?0x615e4c:0x757360,r()*.51,r()*4)
 }
 if(d<58&&Math.sin(a*.12)+Math.cos(c*.23)+r()>.72)for(let j=0;j<38;j++){
 meadow.put(0,x+r()*4-2,y-.34,z+r()*4-2,.11+r()*.16,.69+1.71*r(),.15,j%3?0x557039:0x839252,(r()-.5)*.81,r()*6)
 }
 }
 pos.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingSphere()
 rocks.finish();meadow.finish()
 }
 return (p,t,below,east,north,eye)=>{
 g.visible=below
 if(!below)return
 const nearby=(p.wrecks||[]).filter(q=>Math.hypot(q.x-p.x,q.z-p.z)<350)
 if(Math.hypot(p.x-ox,p.z-oz)>54||excluded.length!==nearby.length||nearby.some((q,i)=>q.x!==excluded[i].x||q.z!==excluded[i].z)){
 excluded=nearby
 ox=Math.round(p.x/8)*8;oz=Math.round(p.z/8)*8
 origin.value.set(ox,-oz);rebuild()
 }
 const yaw=p.heading*Math.PI/180
 shadow.value.set(p.x-ox,oz-p.z,Math.sin(yaw),-Math.cos(yaw));depthUniform.value=p.depth
 clock.value=t;g.position.set(ox-p.x,p.depth,p.z-oz)
 life(p,t,ox,oz,east,north,eye)
 for(const hull of wreckPool.values())hull.visible=false
 const used=new Map()
 rust.clear()
 for(const q of p.wrecks||[]){
 if(p.deepWatch&&p.follow!=null&&q.x===p.x&&q.z===p.z)continue
 if(Math.hypot(q.x-p.x,q.z-p.z)>205||p.time-q.time<(q.duration||70))continue
 const root=new T.Object3D()
 const depth=bottom(q.x,q.z)
 if(depth<6)continue
 if(Number.isInteger(q.type)&&q.type>=0&&q.type<sizeOf.length){
 const n=used.get(q.type)||0;used.set(q.type,n+1)
 const rest=landing(q,1,0,0,0,q.split?1:0),span=sizeOf[q.type]
 for(const part of rest.parts){
 const hull=wreckHull(q.type,part.side,n)
 hull.material.userData.age.value=q.archived?1:Math.min(1,Math.max(0,p.time-q.time)/86400)
 hull.geometry=damagedMesh(hull,q,p.time)
 hull.visible=true
 hull.rotation.set(rest.roll,rest.yaw,rest.pitch,'YXZ')
 hull.position.set(part.side*16*span,0,0).applyQuaternion(hull.quaternion)
 hull.position.add(new T.Vector3(q.x-ox,part.y,oz-q.z))
 hull.rotateZ(part.rotation)
 hull.scale.setScalar(span)
 }
 continue
 }
 root.position.set(q.x-ox,-depth-1.6,oz-q.z)
 root.rotation.set(.26,Math.PI/2-(q.course||0)*Math.PI/180,.025,'YXZ')
 root.scale.setScalar(q.span||.77)
 // In the shallows more of the ribs lie buried in sediment.
 root.scale.y*=Math.min(1,(depth-3)/16)
 root.updateMatrix()
 const part=(x,y,z,w,h,d,color,r=0)=>rust.put(1,x,y,z,w,h,d,color,r,0,0,root.matrix)
 for(const side of [-1,1]){
 for(let j=-11;j<=11;j++){
 const z=side*(8-Math.pow(Math.abs(j)/11,3)*6),x=j*5
 const h=6+1.4*Math.cos(j*.54)
 if(j!==1&&j!==0)part(x,h*.38,z,5.1,h,.45,j%3?0x713b25:0x684636)
 part(x,h*.58,z-side*.42,.38,h*1.52,.47,0x48342c)
 part(x,2,0,4.7,.45,Math.abs(z)*2,0x624939)
 }
 }
 part(-15,6,0,17,7,10,0x755844)
 part(-15,10,0,19,.57,11,0x543c31)
 for(let j=-3;j<=3;j++)for(const side of [-1,1])part(-15+j*2,8,side*5,1.4,1.3,.28,0x18272a)
 part(17,7,0,.81,19,.81,0x674431,-.83)
 part(22,12,0,1,.65,13,0x74503a)
 }
 rust.finish()
 }
}
