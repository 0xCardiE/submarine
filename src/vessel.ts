import {tornSteel} from './steel'
import {commonFittings,classFittings} from './outfit'
import * as T from 'three'
import {mergeGeometries,mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js'

// Bow is local -Z. Fittings share a single batch and a salt-weathered finish.
export function vessel(){
 const group=new T.Group(),parts=[]
 const metal=0x46575a,shade=0x253437,edge=0x718283,black=0x131f23,brass=0xc19d59,rust=0x905837,ivory=0xe7dcb9
 const vec=(x,y,z)=>new T.Vector3(x,y,z)
 let seed=873
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 function piece(g,x,y,z,color,rotation=null){
 if(rotation)g.applyQuaternion(rotation)
 g.translate(x,y,z)
 let b=g.index?g.toNonIndexed():g;b.clearGroups();b.deleteAttribute('uv')
 const c=new T.Color(color),colors=new Float32Array(b.attributes.position.count*3)
 for(let i=0;i<colors.length;i+=3){colors[i]=c.r;colors[i+1]=c.g;colors[i+2]=c.b}
 b.setAttribute('color',new T.BufferAttribute(colors,3));parts.push(b)
 }
 const box=(x,y,z,w,h,d,c)=>piece(new T.BoxGeometry(w,h,d),x,y,z,c)
 const disc=(x,y,z,r,h,c,n=22)=>piece(new T.CylinderGeometry(r,r,h,n),x,y,z,c)
 function rod(a,b,r,c,n=7){
 const dir=b.clone().sub(a),center=a.clone().lerp(b,.5)
 piece(new T.CylinderGeometry(r,r,dir.length(),n),center.x,center.y,center.z,c,new T.Quaternion().setFromUnitVectors(vec(0,1,0),dir.normalize()))
 }
 function ring(x,y,z,r,thickness,c){
 piece(new T.TorusGeometry(r,thickness,7,32).rotateX(Math.PI/2),x,y,z,c)
 }
 const radius=z=>3.58*Math.sqrt(Math.max(.00001,1-(Math.abs(z)/36)**(z>0?2.36:3.48)))
 const shell=[]
 for(let j=0;j<=96;j++){
 let z=-36+j*.75;shell.push(new T.Vector2(radius(z),z))
 }
 const hull=new T.LatheGeometry(shell,56).rotateX(Math.PI/2)
 piece(hull,0,-1.98,0,shade)
 for(let j=-33;j<=33;j+=3.75)piece(new T.TorusGeometry(radius(j),.022,5,50),0,-1.98,j,black)
 // Tapered steel casing, timber walkway and drainage slots.
 const width=z=>2.45*Math.max(.065,Math.sqrt(Math.max(0,1-(Math.abs(z)/33)**3)))
 function strake(y,drop,col){
 const shape=new T.Shape()
 for(let j=-33;j<=33;j++)shape[j===-33?'moveTo':'lineTo'](-width(j),-j)
 for(let j=33;j>=-33;j--)shape.lineTo(width(j),-j)
 shape.closePath()
 piece(new T.ExtrudeGeometry(shape,{depth:drop,bevelEnabled:false}).rotateX(-Math.PI/2),0,y-drop,0,col)
 }
 strake(1.69,1.53,metal);strake(1.76,.08,shade)
 const woods=[0x675748,0x776551,0x695f51,0x766857,0x645646,0x806e5a]
 for(let j=-11;j<=11;j++){
 let x=j*.195
 const stop=33*Math.cbrt(1-((Math.abs(x)+.18)/2.45)**2)
 for(let start=-stop;start<stop;){
 const end=Math.min(stop,start+3.8+random()*2.2)
 box(x,1.775,(start+end)/2,.183,.034,end-start-.016,woods[Math.floor(random()*woods.length)])
 if(start<1&&start>-24)disc(x,1.795,start+.09,.017,.007,black,6)
 start=end
 }
 }
 for(const sign of [-1,1]){
 for(let j=-30;j<30;j++){
 const x=width(j)*sign
 box(x,1.19,j,.062,.28,.59,black)
 rod(vec(x,1.77,j),vec(width(j+1)*sign,1.77,j+1),.064,edge)
 if(j%2===0)disc(x,1.826,j,.05,.034,shade,6)
 }
 for(let j=-30;j<=30;j+=3){
 const x=(width(j)-.12)*sign
 disc(x,1.89,j,.085,.2,shade);disc(x,2.29,j,.038,1.06,metal)
 disc(x,2.77,j,.057,.086,brass)
 if(j===30)break
 const end=(width(j+3)-.12)*sign
 for(const y of [2.28,2.78]){
 for(let k=0;k<4;k++){
 const point=q=>vec(x+(end-x)*q,y-.082*Math.sin(q*Math.PI),j+3*q)
 rod(point(k/4),point((k+1)/4),y>2.5?.022:.014,shade,5)
 }
 }
 }
 for(let j of [-24,-14,11,23]){
 const x=sign*1.52
 box(x,1.83,j,.47,.12,1,black)
 for(let z of [j-.25,j+.25]){disc(x,2.02,z,.125,.36,metal);disc(x,2.21,z,.17,.055,edge)}
 }
 }
 for(let z of [-25,-12,12,24]){
 disc(0,1.83,z,.98,.12,black);disc(0,1.95,z,.91,.18,metal)
 disc(0,2.06,z,.74,.08,shade);ring(0,2.12,z,.661,.038,edge)
 disc(0,2.13,z,.096,.23,brass);ring(0,2.26,z,.33,.028,rust)
 for(let i=0;i<16;i++){
 const a=i*Math.PI/8
 disc(.827*Math.sin(a),2.047,z+.827*Math.cos(a),.035,.056,edge,6)
 if(i%4===0)rod(vec(0,2.26,z),vec(.33*Math.sin(a),2.26,z+.33*Math.cos(a)),.021,metal)
 }
 box(0,2.06,z+.733,.37,.11,.14,edge)
 }
 // Painted grilles along each side of the upper walkway.
 for(let sign of [-1,1])for(let z of [-21,-17,-8,8,17,21]){
 box(sign*1.22,1.81,z,.59,.038,1.96,black)
 for(let k=-8;k<=8;k++)box(sign*1.22,1.847,z+.11*k,.63,.043,.052,metal)
 }
 for(let k=0;k<6;k++)ring(1.26,1.857+k*.046,-10,.41,.031,0x948267)
 for(let z of [-29,28]){
 disc(0,1.98,z,.48,.38,shade);disc(0,2.21,z,.56,.11,edge)
 disc(0,2.38,z,.28,.25,metal);disc(0,2.53,z,.37,.06,brass)
 }
 // Raised bridge, windscreen rim, observation posts and companionway.
 const tower=(y,r,d,h,c)=>piece(new T.CylinderGeometry(r,r+.06,h,42).scale(1,1,d/r),0,y,.7,c)
 tower(3.43,1.71,4.93,3.54,metal)
 tower(5.18,1.78,4.96,.14,shade)
 tower(5.63,1.56,4.24,.96,edge)
 tower(6.13,1.64,4.33,.12,shade)
 tower(6.21,1.45,4.09,.055,black)
 for(const j of [-1,1]){
 for(let k=0;k<7;k++){
 box(j*1.72,2.2+k*.39,1,.14,.056,.71,edge)
 box(j*1.58,5.75,-.7+k*.46,.06,.24,.31,black)
 }
 for(let k of [-1,1])disc(j*1.8,3.5,1+.36*k,.04,2.79,shade)
 piece(new T.TorusGeometry(.44,.102,10,32).rotateY(Math.PI/2),j*1.75,4.23,-.6,0xc45c31)
 for(let k of [-1,1])box(j*1.75,4.23+.43*k,-.6,.21,.21,.22,ivory)
 }
 // Slotted casing vents, handrails and bridge lookout stations.
 for(const side of [-1,1]){
 for(let j=-3;j<=3;j++){
 const z=.7+j*.9,x=side*1.77*Math.sqrt(1-(j*.9/4.99)**2)
 box(x,2.15,z,.068,.25,.49,black)
 box(x,2.32,z,.11,.056,.56,edge)
 }
 for(let j=0;j<16;j++){
 const point=(k,y)=>vec(side*1.79*Math.sin(k*Math.PI/16),y,.7+4.99*Math.cos(k*Math.PI/16))
 rod(point(j,4.97),point(j+1,4.97),.042,edge)
 if(j%2===0)rod(point(j,4.97),point(j,4.75),.038,metal)
 }
 // Pedestal-mounted binoculars with recessed coated objectives.
 const bx=.92*side
 flange(bx,.27,.167)
 disc(bx,6.54,.27,.069,.55,metal)
 for(const y of [6.36,6.71,6.79])disc(bx,y,.27,.087,.033,brass)
 disc(bx,6.87,.27,.12,.15,shade)
 box(bx,6.96,.27,.44,.074,.105,edge)
 for(const dx of [-.115,.115]){
 const x=bx+dx
 const tube=(a,b,r,c)=>rod(vec(x,7.04-a*.1,a),vec(x,7.04-b*.1,b),r,c,24)
 tube(.51,.36,.046,black);tube(.45,.42,.055,brass)
 tube(.36,.09,.087,shade);tube(.32,.28,.094,metal)
 tube(.1,-.04,.101,black);tube(.064,.046,.103,brass)
 tube(-.04,-.048,.095,edge);tube(-.048,-.051,.088,black)
 tube(-.051,-.054,.073,0x184558)
 rod(vec(x-.033,7.074,-.056),vec(x-.014,7.09,-.056),.007,0x81b3bc)
 const handle=x+Math.sign(dx)*.115
 rod(vec(x,6.96,.26),vec(handle,6.96,.26),.018,metal)
 rod(vec(handle,6.96,.26),vec(handle,6.8,.22),.027,0x643e27)
 }
 for(const j of [-19,18]){
 const x=side*1.74
 disc(x,1.83,j,.32,.11,shade)
 disc(x,2.01,j,.19,.3,metal)
 disc(x,2.2,j,.26,.12,edge)
 }
 }
 // Slatted bridge grating with a curved toe rail and a continuous handhold.
 for(let i=-12;i<=12;i++){
 const x=i*.113,d=4*Math.sqrt(1-(Math.abs(x)+.053)**2/2.1)
 box(x,6.255,.7,.104,.035,2*d,[0x826145,0x755338,0x906b4a,0x674c36][(i+12)%4])
 for(const z of [-2,-.55,1.35,2.7])if(Math.abs(z-.7)<d)disc(x,6.275,z,.009,.006,shade,6)
 }
 const lip=(k,y)=>vec(1.47*Math.sin(k*Math.PI/28),y,.7+4.08*Math.cos(k*Math.PI/28))
 for(let i=0;i<56;i++){
 for(const [y,r,c] of [[6.28,.053,shade],[6.46,.014,edge],[6.67,.026,metal]])
 rod(lip(i,y),lip(i+1,y),r,c,9)
 if(i%4===0){
 rod(lip(i,6.24),lip(i,6.68),.024,metal)
 rod(lip(i,6.61),lip(i,6.69),.033,brass)
 }
 }
 function flange(x,z,r){
 disc(x,6.29,z,r,.043,shade,32)
 disc(x,6.32,z,r*.72,.034,edge)
 for(let j=0;j<10;j++)disc(x+Math.sin(j*.628)*r*.85,6.322,z+Math.cos(j*.628)*r*.85,.014,.026,brass,6)
 }
 flange(0,-.8,.36)
 for(const y of [6.39,6.68,7.2,7.26,8.48]){
 disc(0,y,-.8,.208,.052,shade,40)
 ring(0,y+.024,-.8,.205,.008,brass)
 }
 for(const side of [-1,1]){
 const x=side*.28
 rod(vec(x,6.69,-.8),vec(0,6.69,-.8),.022,brass)
 rod(vec(x,6.69,-.8),vec(x,6.48,-.8),.031,black)
 rod(vec(x,6.48,-.8),vec(x,6.45,-.8),.036,brass)
 }
 // Dogged access hatch and wheel.
 disc(0,6.31,-2.14,.47,.093,shade,40)
 disc(0,6.368,-2.14,.415,.04,metal,40)
 ring(0,6.387,-2.14,.39,.014,edge)
 disc(0,6.43,-2.14,.048,.12,brass)
 ring(0,6.488,-2.14,.21,.019,rust)
 for(let j=0;j<6;j++){
 const x=Math.sin(j*Math.PI/3),z=Math.cos(j*Math.PI/3)
 rod(vec(0,6.49,-2.14),vec(x*.21,6.49,-2.14+z*.21),.012,metal)
 box(x*.438,6.39,-2.14+z*.438,.056,.055,.067,edge)
 }
 disc(0,7.36,-.8,.185,2.4,metal,48)
 disc(0,9.52,-.8,.122,2.25,edge)
 disc(0,10.52,-.8,.163,.51,black)
 disc(0,10.8,-.8,.17,.08,brass)
 box(0,10.59,-.951,.175,.16,.052,0x6799ac)
 const mastStart=parts.length
 for(let [z,h] of [[.4,3.3],[2.5,5.7]]){
 disc(0,6.45,z,.23,.54,metal);disc(0,6.2+h/2,z,.088,h,edge)
 disc(0,6.2+h,z,.105,.36,black);disc(0,5.94+h,z,.1,.11,brass)
 }
 box(0,10.43,2.5,3.68,.09,.13,metal)
 for(let sign of [-1,1]){
 rod(vec(sign*1.82,10.43,2.5),vec(0,11.8,2.5),.016,black)

 }
 const aerialParts=parts.splice(mastStart)
 // Fixed stays clear the retracting radio mast. Porcelain strain insulators.
 for(const side of [-1,1]){
 for(const aft of [false,true]){
 const z=aft?30:-30
 const foot=vec(side*(width(z)-.12),2.78,z)
 const eye=vec(side*(aft?1.39:1.04),aft?7.46:6.62,aft?5.25:-2.44)
 rod(vec(eye.x,aft?5.34:6.04,eye.z),eye,.041,metal)
 const point=u=>{const v=eye.clone().lerp(foot,u);v.y-=.32*Math.sin(Math.PI*u);return v}
 for(let i=0;i<16;i++)rod(point(i/16),point((i+1)/16),.024,black)
 for(const u of [.09,.105,.87]){
 rod(point(u),point(u+.012),.052,shade)
 rod(point(u+.002),point(u+.01),.065,ivory)
 }
 }
 rod(vec(side*.83,4.27,4.65),vec(side*1.09,5.32,6.42),.095,shade)
 }
 disc(0,5.32,5.35,1.48,.16,metal,48)
 ring(0,5.41,5.35,1.44,.05,edge)
 const rim=(i,y)=>vec(1.43*Math.sin(i*Math.PI/12),y,5.35+1.43*Math.cos(i*Math.PI/12))
 for(let i=-9;i<=9;i++){
 if(i%2===0)rod(rim(i,5.4),rim(i,6.42),.032,metal)
 if(i<9)for(const y of [5.93,6.42])rod(rim(i,y),rim(i+1,y),.027,edge)
 }
 disc(0,5.48,5.61,.39,.14,shade)
 disc(0,5.96,5.61,.135,.94,metal)
 disc(0,6.38,5.61,.24,.14,black)
 rod(vec(.69,6.1,1.15),vec(.69,7.44,1.15),.041,metal)
 piece(new T.TorusGeometry(.36,.035,8,36),.69,7.8,1.15,shade)

 for(let sign of [-1,1]){
 box(sign*2.7,-2.14,31,5.2,.23,2.72,shade)
 }
 const rudder=new T.Mesh(new T.BoxGeometry(.34,6.1,3.4).translate(0,0,1.3),new T.MeshStandardMaterial({color:metal}))
 rudder.position.set(0,-1.75,30.7);group.add(rudder)
 const screws=new T.Group()
 group.add(screws)
 const brassBlade=new T.MeshStandardMaterial({color:0xd9a45b,roughness:.36,metalness:.31,side:T.DoubleSide})
 const hubSkin=new T.MeshStandardMaterial({color:0x9f6834,roughness:.38,metalness:.22})
 const wheels=[]
 for(const sign of [-1,1]){
 const x=sign*3.22,y=-2.69
 rod(vec(x*.58,y,22),vec(x,y,32.6),.153,metal,18)
 rod(vec(x*.72,-1.62,28.8),vec(x,y,31.9),.17,edge,10)
 rod(vec(sign*.72,-2.16,31.6),vec(x,y,31.9),.106,shade,9)
 const rotor=new T.Group()
 rod(vec(x,y,32.5),vec(x,y,34.65),.14,brass,24)
 rod(vec(x,y,32.1),vec(x,y,32.83),.245,shade,24)
 rod(vec(x,y,32.78),vec(x,y,32.92),.209,edge,24)
 rotor.name='Screw';rotor.position.set(x,y,34.65);screws.add(rotor);wheels.push(rotor)
 const cap=new T.Mesh(new T.SphereGeometry(.31,26,16).scale(1,1,1.9),hubSkin)
 rotor.add(cap)
 for(let j=0;j<4;j++){
 const profile=new T.Shape()
 profile.moveTo(.12,-.14);profile.bezierCurveTo(.47,-.27,.88,-.42,1.2,-.12)
 profile.bezierCurveTo(1.43,.13,1.25,.63,1.03,.69)
 profile.bezierCurveTo(.79,.73,.61,.22,.11,.14)
 profile.closePath()
 let blade=new T.ExtrudeGeometry(profile,{depth:.052,bevelEnabled:true,bevelSize:.02,bevelThickness:.016,bevelSegments:2})
 const points=blade.attributes.position
 for(let k=0;k<points.count;k++){
 const twist=sign*(.88-.44*points.getX(k)),v=points.getY(k),w=points.getZ(k)
 points.setY(k,v*Math.cos(twist)-w*Math.sin(twist));points.setZ(k,v*Math.sin(twist)+w*Math.cos(twist))
 }
 blade.deleteAttribute('normal');blade.deleteAttribute('uv')
 blade=mergeVertices(blade)
 blade.computeVertexNormals()
 const vane=new T.Mesh(blade,brassBlade)
 vane.rotation.z=j*Math.PI/2+.24*sign;rotor.add(vane)
 }
 }
 const bubbles=new T.BufferGeometry(),positions=new T.BufferAttribute(new Float32Array(740*3),3)
 bubbles.setAttribute('position',positions)
 const foam=new T.Points(bubbles,new T.PointsMaterial({color:0xd7f9ff,size:.081,transparent:true,opacity:.43,depthWrite:false}))
 foam.material.onBeforeCompile=shader=>{
 shader.vertexShader=shader.vertexShader.replace('#include <logdepthbuf_vertex>', 'gl_PointSize=min(gl_PointSize, 6.0);\n#include <logdepthbuf_vertex>')
 shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>', 'diffuseColor.a*=1.-smoothstep(.2,.5,length(gl_PointCoord-.5));\n#include <opaque_fragment>')
 }
 foam.frustumCulled=false;screws.add(foam)
 // Ballistic bow spray thrown clear of the casing. Tie bursts to actual
 // crest clearance at the bow, and carry the droplets aft in hull space.
 const sprayGeo=new T.BufferGeometry(),drops=new T.BufferAttribute(new Float32Array(430*3),3)
 sprayGeo.setAttribute('position',drops)
 const spray=new T.Points(sprayGeo,foam.material.clone())
 spray.material.onBeforeCompile=foam.material.onBeforeCompile
 spray.material.size=.095;spray.material.color.setHex(0xe5f7f9)
 spray.layers.set(1);spray.frustumCulled=false;group.add(spray)
 const wear={value:0}
 const mat=new T.MeshStandardMaterial({vertexColors:true,metalness:.18,roughness:.65})
 mat.onBeforeCompile=shader=>{
 shader.vertexShader='varying vec3 localPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocalPos=position;')
 shader.uniforms.wear=wear
 shader.vertexShader='uniform float wear;\n'+shader.vertexShader.replace('#include <project_vertex>',`
 float dent=0.;
 for(int i=0;i<4;i++){
 vec2 centre=i==0?vec2(-13.,.84):i==1?vec2(16.,-.54):i==2?vec2(1.,3.55):vec2(-23.,-2.);
 vec2 d=(localPos.zy-centre)*vec2(.34,.82);
 d.y+=.23*sin(d.x*4.+float(i)*3.);
 dent+=exp(-dot(d,d)*1.62)*clamp((wear-float(i)*.21)*5.,0.,1.);
 }
 transformed.x*=1.-.21*dent;
 #include <project_vertex>`)
 shader.fragmentShader=tornSteel+'uniform float wear;varying vec3 localPos;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 float wash=.91+.06*sin(localPos.x*118.+sin(localPos.z*2.3))+.05*sin(211.*localPos.x+localPos.z);
 float grain=fract(sin(dot(floor(localPos*52.),vec3(3.27,5.21,7.77)))*378.52);
 float nearDetail=1.-smoothstep(.02,.16,length(fwidth(localPos)));
 diffuseColor.rgb*=mix(.91,wash+.12*(grain-.5),nearDetail);
 float skinDetail=1.-smoothstep(.06,.52,fwidth(localPos.z));
 vec2 joint=fract(localPos.zy/vec2(2.75,.78)+vec2(.5*floor(localPos.y/.78),0.));
 float seam=1.-smoothstep(.0,.032,min(joint.x,joint.y));
 float streak=pow(max(0.,cos(6.283*localPos.z)),12.)*smoothstep(.05,1.,localPos.y)*(1.-smoothstep(1.,1.16,localPos.y));
 diffuseColor.rgb*=1.-.21*seam*skinDetail*(1.-smoothstep(1.7,1.78,localPos.y));
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.14,.052,.016),streak*.6*skinDetail);
 float saltLine=smoothstep(.32,.61,localPos.y+.08*grain);
 diffuseColor.rgb*=mix(.46,1.,saltLine);
 if(localPos.y<-.42)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.12,.043,.026),.68);
 if(wear>0.){
   vec2 panel=localPos.zy;
   float scarWidth=length(fwidth(panel));
   for(int i=0;i<4;i++){
     float damage=clamp((wear-float(i)*.21)*5.,0.,1.);
     if(damage<=0.)continue;
     vec2 q=panel-(i==0?vec2(-13.,.84):i==1?vec2(16.,-.54):i==2?vec2(1.,3.55):vec2(-23.,-2.));
     float seed=11.7*float(i)+sign(localPos.x)*2.1;
     vec2 scale=i==1?vec2(.24,1.74):i==2?vec2(.66,1.25):vec2(.31,.93);
     diffuseColor.rgb=rupture(diffuseColor.rgb,q*scale,seed,damage,scarWidth*.45);
   }
 }
 `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
 roughnessFactor=mix(.25,.65,smoothstep(.4,2.,localPos.y));`)
 }
 const kit={piece,box,disc,rod,ring,vec,width,radius}
 commonFittings(kit)
 const common=mergeGeometries(parts.splice(0)),classes=[]
 const body=new T.Mesh(new T.BufferGeometry(),mat)
 let fitted=-1
 // Each class shares the common hull and adds its own fittings when needed.
 function outfit(model){
 if(model===fitted)return
 fitted=model
 if(!classes[model]){classFittings(model,kit);classes[model]=mergeGeometries([common,...parts.splice(0)])}
 body.geometry=classes[model]
 }
 outfit(1)
 const aerials=new T.Mesh(mergeGeometries(aerialParts),mat)
 group.add(body,aerials)
 const mount=new T.Group()
 mount.position.set(0,6.56,5.61);group.add(mount)
 const receivers=[0,1].map(()=>{
 const start=parts.length
 box(0,0,0,.17,.22,.71,shade)
 box(.12,.06,-.07,.15,.24,.29,metal)
 rod(vec(0,0,.32),vec(0,0,1.56),.047,black,12)
 rod(vec(0,0,.32),vec(0,0,.79),.073,metal)
 rod(vec(0,0,1.53),vec(0,0,1.65),.064,shade)
 rod(vec(0,.08,.2),vec(0,.23,.2),.016,edge)
 piece(new T.TorusGeometry(.093,.011,6,24),0,.29,.2,black)
 for(const side of [-1,1])rod(vec(side*.069,0,-.32),vec(side*.092,-.18,-.43),.029,rust)
 const gun=new T.Mesh(mergeGeometries(parts.splice(start)),new T.MeshStandardMaterial({vertexColors:true}))
 mount.add(gun);return gun
 })
 const trace=new T.Mesh(new T.CylinderGeometry(.035,.014,14,5).rotateX(Math.PI/2),new T.MeshBasicMaterial({color:0xffcb71}))
 mount.add(trace);trace.visible=false

 // A shaded bridge lip frames the forward view.
 const coaming=new T.Group()
 for(let i=-1;i<=1;i++){
 const b=new T.Mesh(new T.BoxGeometry(1.85,.65,.16),new T.MeshStandardMaterial({color:shade,roughness:.48}))
 b.position.set(i*1.52,5.13,-6.67+Math.abs(i)*.27);b.rotation.y=-i*.34;coaming.add(b)
 const rim=new T.Mesh(new T.BoxGeometry(1.86,.084,.22),new T.MeshStandardMaterial({color:metal,roughness:.37}))
 rim.position.copy(b.position);rim.position.y=5.47;rim.rotation.y=b.rotation.y;coaming.add(rim)
 }
 group.add(coaming)
 const runoff=new T.Points(new T.BufferGeometry(),new T.PointsMaterial({color:0xc2ecef,size:.081,transparent:true,depthWrite:false}))
 const beads=new T.BufferAttribute(new Float32Array(960*3),3)
 runoff.geometry.setAttribute('position',beads);runoff.layers.set(1);runoff.frustumCulled=false;group.add(runoff)
 const vent=new T.Points(new T.BufferGeometry(),foam.material.clone())
 const stream=new T.BufferAttribute(new Float32Array(36*3),3)
 vent.geometry.setAttribute('position',stream);vent.frustumCulled=false;group.add(vent)
 let wetUntil=-10
 const waterline=new T.Plane(vec(0,1,0),0)
 return {group,outfit,skin:mat,body,rudder,screws,mount,finish:i=>mat.color.setHex([0xffffff,0x91bbda,0xf5bd82][i]??0xffffff),show:(bridge,below,storm,phase,speed,depth,hull,spectral=false,t=0,clearance=0,vertical=0,yaw=0,systems=null,boat=null)=>{
 const twin=boat?.model===2
 if(boat&&Number.isInteger(boat.model))outfit(boat.model)
 receivers[1].visible=twin
 receivers[0].position.x=twin?-.19:0;receivers[1].position.x=.19
 const flight=boat?.raid?.aiming?boat.raid:boat?.aa
 const active=flight?.aiming&&depth===0&&!boat.holdAA
 mount.rotation.order='YXZ'
 mount.rotation.y=active?flight.aaYaw:0
 mount.rotation.x=active?-flight.aaPitch:-.24
 const age=boat&&flight?.burst!=null?boat.time-flight.burst:10
 trace.visible=!!active&&age<.52
 trace.position.set(twin?(Math.floor(age*8)%2?.19:-.19):0,0,9+(age*8%1)*110)

 if(vertical<-.025&&depth>0&&depth<2.1||clearance>1.3)wetUntil=t+4
 const wet=Math.min(1,Math.max(0,(wetUntil-t)/3))
 runoff.visible=!below&&depth<1.8&&wet>0
 if(runoff.visible){
 runoff.material.opacity=.61*wet
 for(let j=0;j<beads.count;j++){
 const u=(t*1.72+j*.618033)%1,z=29*Math.sin(j*413.12)
 beads.setXYZ(j,(j%2?1:-1)*(width(z)+.1+u*(.68+.24*Math.cos(j))),1.8-1.82*u*u,z+u*speed*.08)
 }
 beads.needsUpdate=true
 }
 const strength=Math.min(1,Math.max(0,(speed-3)/12+storm*.33))*Math.max(0,Math.min(1,1-depth/2))
 spray.visible=!below&&strength>.05
 if(spray.visible){
 const pulse=Math.min(1,.34+.14*Math.sin(t*3.1)+Math.max(0,clearance)*1.5)
 const count=Math.floor(430*strength*pulse)
 sprayGeo.setDrawRange(0,count);spray.material.opacity=.29+.38*pulse
 for(let j=0;j<count;j++){
 const u=(t*1.22+j*.61803399)%1
 const arc=u*(1-u),side=j%2?1:-1
 const x=1.1+u*(2.9+1.9*Math.sin(j*23))+.3*Math.cos(j*11)
 const y=.32+depth+clearance+arc*(2.1+9*strength*pulse+2*Math.cos(j*7))-u*u
 drops.setXYZ(j,side*x,y,-34.9+u*(5+speed*.33)+1.4*Math.sin(j*4.32))
 }
 drops.needsUpdate=true
 }
 const leak=systems?.leakRoom??-1
 vent.visible=below&&depth>2&&(leak>=0||!!systems?.blow)
 if(vent.visible){
 const z=systems.blow?0:(2-leak)*11
 vent.material.opacity=systems.blow?.62:.35
 for(let j=0;j<stream.count;j++){
 const u=(t*.42+j*.618)%1
 stream.setXYZ(j,(systems.blow&&j%2?-1:1)*(width(z)+.25+.32*Math.sin(j+u*5)),u*Math.min(depth,7),z+u*speed*.95+.4*Math.cos(j))
 }
 stream.needsUpdate=true
 }
 wear.value=1-hull/100
 aerials.visible=depth<1.6
 aerials.position.y=-Math.min(1,depth/1.6)*5.7
 rudder.visible=below;rudder.rotation.y=T.MathUtils.clamp(yaw*.13,-.54,.54)
 screws.visible=below
 wheels.forEach((v,j)=>v.rotation.z=(j?1:-1)*(systems?.shafts?.[j]??phase))
 foam.visible=below&&(Math.abs(speed)>.1||vertical>.08)
 if(foam.visible){
 foam.material.opacity=Math.min(.57,Math.abs(speed)*.08+Math.abs(vertical)*.28)
 for(let i=0;i<positions.count;i++){
 if(systems?.shafts&&systems.loss[2+i%2]>=80){positions.setXYZ(i,0,-1,0);continue}
 let k=(i*.61803398875+Math.sign(speed)*phase*.04+100)%1
 let a=i*11.3+phase*.32,r=.4+.53*Math.cos(i*3.1)+k*1.45
 if(vertical>.08&&i<132){
 const f=(t*.36+i*.75488)%1
 positions.setXYZ(i,(i%2?1:-1)*(3.02+f+Math.sin(i)*.35),-1+f*10,Math.sin(i*37)*26+f*speed*.6)
 continue
 }
 positions.setXYZ(i,(i%2?3.22:-3.22)+Math.sin(a)*r,-2.69+Math.cos(a)*r+k*k*1.2,35.1+Math.sign(speed)*k*19)
 }
 positions.needsUpdate=true
 }
 coaming.visible=bridge
 mat.clippingPlanes=below||spectral?[]:[waterline];mat.roughness=.64-storm*.28-wet*.21
 }}
}
