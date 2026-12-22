import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {sky,types} from './airraid'
import {shells,recoil,muzzleSpeed,stores} from './flak'

const rad=Math.PI/180
const CAMO=0xffffff
type Kit=ReturnType<typeof kit>
// Aircraft are built nose toward -z, right wing on +x, one unit to a metre.
function kit(){
 const parts:T.BufferGeometry[]=[]
 function put(g:T.BufferGeometry,color){
 const q=g.index?g.toNonIndexed():g
 for(const k of Object.keys(q.attributes))if(!['position','normal'].includes(k))q.deleteAttribute(k)
 if(!q.attributes.normal)q.computeVertexNormals()
 const c=new T.Color(color),n=q.attributes.position.count,a=new Float32Array(n*3)
 for(let i=0;i<n;i++)a.set([c.r,c.g,c.b],i*3)
 q.setAttribute('color',new T.BufferAttribute(a,3));parts.push(q)
 }
 // A skin stretched over rings of equal point count.
 function skin(rings:number[][][],color,close=true){
 const m=rings[0].length,pos:number[]=[],index:number[]=[]
 for(const ring of rings)for(const v of ring)pos.push(...v)
 for(let i=0;i<rings.length-1;i++)for(let j=0;j<m;j++){
 const a=i*m+j,b=i*m+(j+1)%m,c=a+m,d=b+m
 index.push(a,c,b,b,c,d)
 }
 if(close)for(const [i,flip] of [[0,0],[rings.length-1,1]]){
 const k=pos.length/3,mid=[0,1,2].map(n=>rings[i].reduce((s,v)=>s+v[n],0)/m)
 pos.push(...mid)
 for(let j=0;j<m;j++){const a=i*m+j,b=i*m+(j+1)%m;flip?index.push(k,b,a):index.push(k,a,b)}
 }
 // Mirrored parts come out inside out. Signed volume tells which way they face.
 let volume=0
 for(let i=0;i<index.length;i+=3){
 const [a,b,c]=[index[i]*3,index[i+1]*3,index[i+2]*3]
 volume+=pos[a]*(pos[b+1]*pos[c+2]-pos[b+2]*pos[c+1])-pos[a+1]*(pos[b]*pos[c+2]-pos[b+2]*pos[c])+pos[a+2]*(pos[b]*pos[c+1]-pos[b+1]*pos[c])
 }
 if(volume<0)for(let i=0;i<index.length;i+=3)[index[i+1],index[i+2]]=[index[i+2],index[i+1]]
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(index);g.computeVertexNormals()
 put(g,color)
 }
 // [z, half width, half height, centre y]
 const body=(x,y,rows:number[][],color,n=18)=>skin(rows.map(([z,w,h,c=0])=>Array.from({length:n},(_,j)=>{const a=j/n*Math.PI*2;return [x+w*Math.cos(a),y+c+h*Math.sin(a),z]})),color)
 // [span position, leading edge z, chord, thickness, y], vertical for a fin.
 function wing(rows:number[][],color,upright=false){
 const foil=[[1,0],[.72,.36],[.38,.55],[.14,.46],[.025,.2],[0,0],[.025,-.16],[.14,-.32],[.38,-.36],[.72,-.2]]
 skin(rows.map(([s,z,chord,thick,h])=>foil.map(([u,v])=>upright?[h+v*thick,s,z+u*chord]:[s,h+v*thick,z+u*chord])),color)
 }
 const rod=(a:number[],b:number[],r,color,n=7)=>{
 const p=new T.Vector3(...a as [number,number,number]),q=new T.Vector3(...b as [number,number,number]),d=q.clone().sub(p)
 const g=new T.CylinderGeometry(r,r,d.length(),n)
 g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));g.translate(...p.add(q).multiplyScalar(.5).toArray());put(g,color)
 }
 const box=(x,y,z,w,h,d,color,rx=0)=>put(new T.BoxGeometry(w,h,d).rotateX(rx).translate(x,y,z),color)
 return {put,skin,body,wing,rod,box,done:()=>mergeGeometries(parts)}
}
const glass=0x1b2c36,frame=0x4c5240,dark=0x17191a,steel=0x3d4344,band=0xd9d2bb,exhaustTone=0x54311e
function engine(k:Kit,x,y,z,r){
 k.body(x,y,[[z-.08,r*.62,r*.62],[z,r*.86,r*.86],[z+.16,r,r],[z+.9,r*1.02,r*1.02],[z+1.05,r*.97,r*.97]],0x34372f,20)
 k.put(new T.CylinderGeometry(r*.6,r*.6,.05,20).rotateX(Math.PI/2).translate(x,y,z-.1),dark)
 for(let j=0;j<9;j++){const a=j/9*Math.PI*2;k.rod([x+r*.18*Math.cos(a),y+r*.18*Math.sin(a),z-.16],[x+r*.58*Math.cos(a),y+r*.58*Math.sin(a),z-.16],.05,steel,5)}
 k.body(x,y,[[z-.52,.02,.02],[z-.42,.12,.12],[z-.2,.2,.2],[z-.1,.2,.2]],0x22262a,12)
 for(const s of [-1,1])k.rod([x+s*r*.8,y-r*.5,z+.8],[x+s*r*.84,y-r*.6,z+1.7],.07,exhaustTone)
}
function bomber(){
 const k=kit()
 k.body(0,0,[[-5.6,.16,.18,-.08],[-5.3,.42,.46,-.06],[-4.7,.62,.68,0],[-3.8,.7,.84,.03],[-2.2,.72,.92,.04],[0,.7,.88,.02],[2,.58,.72,.04],[4,.4,.5,.12],[5.8,.22,.3,.22],[6.6,.06,.1,.28]],CAMO,22)
 k.body(0,0,[[-5.66,.1,.12,-.08],[-5.33,.44,.48,-.06],[-4.75,.645,.7,0],[-4.2,.7,.8,.02]],glass,22)
 for(const z of [-5.33,-4.95,-4.55,-4.2])k.put(new T.TorusGeometry(z<-5.2?.47:z<-4.8?.61:z<-4.4?.7:.77,.022,5,24).translate(0,0,z),frame)
 for(let j=0;j<8;j++){const a=j/8*Math.PI*2;k.rod([.45*Math.cos(a),-.06+.48*Math.sin(a),-5.33],[.71*Math.cos(a),.02+.81*Math.sin(a),-4.2],.02,frame,4)}
 k.body(0,.72,[[-3.9,.05,.05],[-3.5,.4,.32],[-2.6,.46,.5],[-1.6,.42,.42],[-1,.1,.1]],glass,14)
 for(const z of [-3.4,-2.9,-2.4,-1.9])k.put(new T.TorusGeometry(z<-3.2?.36:.47,.02,4,18,Math.PI).translate(0,.72,z),frame)
 k.body(0,.8,[[.9,.05,.05],[1.1,.42,.4],[1.5,.5,.52],[1.95,.4,.4],[2.2,.05,.05]],glass,14)
 k.put(new T.CylinderGeometry(.52,.55,.16,16).translate(0,.74,1.5),frame)
 for(const s of [-1,1])k.rod([s*.13,1.02,1.7],[s*.13,1.24,2.85],.03,dark,6)
 for(const s of [-1,1]){
 k.wing([[s*.5,-1.9,3.1,.5,-.18],[s*2.4,-1.85,2.95,.44,-.12],[s*5,-1.45,2.25,.3,.16],[s*7.4,-1,1.45,.17,.43],[s*8.2,-.7,.95,.1,.52],[s*8.5,-.35,.45,.04,.55]],CAMO)
 k.wing([[s*7.6,-.96,1.39,.18,.45],[s*8.22,-.69,.94,.115,.52],[s*8.52,-.34,.44,.05,.55]],band)
 k.wing([[s*.2,4.75,1.6,.16,.3],[s*2.2,4.95,1.1,.11,.34],[s*2.9,5.2,.6,.05,.36]],CAMO)
 for(const [a,b,z] of [[1,4.4,.93],[4.6,7.2,.57]])k.rod([s*a,-.05+(a-1)*.08,z+.27],[s*b,.02+(b-1)*.074,z-.06],.02,dark,4)
 k.body(s*2.55,-.18,[[-2.9,.58,.58],[-1.6,.62,.66],[0,.56,.62],[1.4,.3,.36,.06],[2.2,.05,.06,.1]],CAMO,18)
 engine(k,s*2.55,-.18,-3.85,.64)
 k.box(s*2.55,-.74,-.8,.5,.05,1.5,0x2b2e28)
 }
 k.wing([[.35,4.3,2.1,.16,0],[1.5,4.75,1.6,.12,0],[2.15,5.15,1.05,.07,0],[2.4,5.5,.55,.03,0]],CAMO,true)
 k.box(0,-.86,-.6,.86,.05,2.8,0x33372f);k.box(0,-.89,-.6,.03,.04,2.8,dark)
 k.body(0,0,[[3.2,.49,.6,.08],[3.75,.44,.54,.1]],band,22)
 k.rod([0,.88,-1.2],[0,1.75,-1],.025,dark,5);k.rod([0,1.74,-1],[0,2.2,5.5],.009,dark,3)
 k.rod([-6.6,.2,-1.15],[-6.6,.17,-1.95],.025,steel,5)
 return {geometry:k.done(),props:[[-2.55,-.18,-4.12],[2.55,-.18,-4.12]],blade:1.62}
}
function torpedoPlane(){
 const k=kit()
 k.body(0,0,[[-4,.62,.66,0],[-2.9,.66,.78,0],[-1.4,.6,.86,.02],[.6,.55,.82,.02],[2.4,.4,.6,.06],[4.2,.22,.36,.14],[5.3,.07,.14,.2]],CAMO,20)
 engine(k,0,0,-5.05,.74)
 k.body(0,.76,[[-2.1,.05,.05],[-1.75,.34,.36],[-.9,.4,.48],[.4,.4,.46],[1.6,.36,.38],[2.1,.06,.06]],glass,14)
 for(const z of [-1.6,-1,-.4,.2,.8,1.4])k.put(new T.TorusGeometry(z<-1.5||z>1.2?.4:.47,.02,4,18,Math.PI).translate(0,.74,z),frame)
 k.rod([0,1.1,1.7],[0,1.3,2.8],.03,dark,6)
 for(const s of [-1,1]){
 k.wing([[s*.4,-2.2,2.7,.42,-.42],[s*2.5,-2.05,2.45,.34,-.34],[s*5,-1.7,1.8,.22,-.02],[s*6.5,-1.25,1.1,.11,.18],[s*7,-.8,.5,.04,.24]],CAMO)
 k.wing([[s*6.05,-1.38,1.3,.15,.12],[s*6.52,-1.24,1.09,.12,.185],[s*7.02,-.79,.5,.05,.24]],band)
 k.wing([[s*.15,3.7,1.4,.14,.24],[s*1.9,3.9,1,.1,.26],[s*2.5,4.2,.5,.04,.27]],CAMO)
 k.rod([s*2.1,-.45,-1.4],[s*2.1,-1.5,-1.55],.1,steel);k.body(s*2.1,-1.55,[[-2.2,.04,.05],[-1.9,.2,.34],[-1.3,.2,.36],[-.6,.05,.08]],CAMO,12)
 k.put(new T.CylinderGeometry(.36,.36,.16,18).rotateZ(Math.PI/2).translate(s*2.1,-1.72,-1.55),dark)
 }
 k.wing([[.3,3.3,1.9,.14,0],[1.4,3.7,1.5,.1,0],[1.95,4.2,.85,.05,0]],CAMO,true)
 k.body(0,0,[[2.7,.4,.61,.07],[3.2,.35,.53,.09]],band,20)
 k.rod([0,1.2,-1.2],[0,1.75,-1.1],.025,dark,5);k.rod([0,1.74,-1.1],[0,1.9,4.3],.009,dark,3)
 return {geometry:k.done(),props:[[0,0,-5.35]],blade:1.72}
}
function fishGeometry(){
 const k=kit()
 k.body(0,0,[[-2.7,.03,.03],[-2.6,.17,.17],[-2.3,.225,.225],[1.7,.225,.225],[2.5,.06,.06]],0x6f7774,16)
 k.body(0,0,[[-2.72,.04,.04],[-2.6,.178,.178],[-2.3,.232,.232],[-1.9,.232,.232]],0x8d3b27,16)
 k.box(0,0,2.25,.62,.02,.42,steel);k.box(0,0,2.25,.02,.62,.42,steel);k.box(0,0,2.75,.7,.5,.03,0x6b5136)
 return k.done()
}
function bombGeometry(){
 const k=kit()
 k.body(0,0,[[-.95,.02,.02],[-.82,.14,.14],[-.45,.24,.24],[.25,.23,.23],[.8,.07,.07],[1.05,.05,.05]],0x35382f,14)
 k.body(0,0,[[-.5,.245,.245],[-.42,.248,.248]],0xb99b3f,14)
 for(const s of [0,1])k.box(0,0,.88,s?.02:.5,s?.5:.02,.36,steel)
 return k.done()
}
// Camera space, looking along -z. The sight sits on the line of aim.
function firstGun(){
 const k=kit(),iron=0x3a4347,worn=0x6d787a,brown=0x5a3b26,X=.215,Y=-.3
 k.box(X,Y-.015,-.78,.12,.15,.62,iron);k.box(X,Y+.07,-.86,.075,.035,.44,worn)
 k.box(X+.075,Y,-.72,.03,.06,.26,worn);k.rod([X+.08,Y+.01,-.66],[X+.17,Y+.03,-.66],.012,worn)
 // A flat pan keeps the ammunition below the line of sight.
 k.put(new T.CylinderGeometry(.118,.118,.05,36).translate(X,Y+.115,-.98),0x2b3235)
 k.put(new T.CylinderGeometry(.095,.1,.014,36).translate(X,Y+.147,-.98),0x3b4447)
 for(let j=0;j<12;j++){const a=j/12*Math.PI*2;k.box(X+.104*Math.cos(a),Y+.142,-.98+.104*Math.sin(a),.012,.006,.012,worn)}
 k.put(new T.TorusGeometry(.03,.007,8,20,Math.PI).translate(X,Y+.152,-.98),worn)
 k.rod([X,Y-.08,-1.05],[X,Y-.62,-1.12],.07,iron,14);k.box(X,Y-.13,-1.05,.17,.12,.24,0x363f42)
 for(const s of [-1,1]){k.rod([X+s*.11,Y-.13,-1.05],[X+s*.13,Y-.36,-.62],.017,worn);k.rod([X+s*.13,Y-.3,-.6],[X+s*.13,Y-.44,-.6],.024,brown,10)}
 // Sight bracket with a braced post.
 k.rod([X-.04,Y+.02,-1.32],[0,-.165,-1.3],.0085,iron,8);k.rod([X-.04,Y-.02,-1.02],[0,-.18,-1.29],.0085,iron,8)
 k.rod([X-.05,Y+.04,-1.1],[0,-.2,-1.3],.007,iron,8);k.rod([0,-.31,-1.3],[0,-.135,-1.3],.0085,iron,10)
 k.rod([X-.04,Y-.02,-1.32],[0,-.31,-1.3],.0085,iron,8)
 k.box(0,-.146,-1.3,.034,.016,.022,worn)
 const R=68/muzzleSpeed*1.3
 for(const [r,w] of [[R,.0026],[R*.64,.0015],[R*.28,.0013]])k.put(new T.TorusGeometry(r,w,8,72).translate(0,0,-1.3),0x15191a)
 for(const a of [0,1,2,3]){const c=Math.cos(a*Math.PI/2),s=Math.sin(a*Math.PI/2);k.rod([c*R*.28,s*R*.28,-1.3],[c*R,s*R,-1.3],.0011,0x15191a,6)}
 k.put(new T.SphereGeometry(.0022,8,6).translate(0,0,-1.3),0xf0b45c)
 return {frame:k.done(),X,Y}
}
function barrelGeometry(x,Y){
 const k=kit(),iron=0x3a4347,worn=0x6d787a
 k.rod([x,Y,-.95],[x,Y,-1.5],.052,iron,18);k.rod([x,Y,-1.45],[x,Y,-3.05],.03,worn,14)
 for(let j=0;j<11;j++)k.put(new T.TorusGeometry(.044,.0085,6,18).translate(x,Y,-1.55-j*.055),iron)
 k.body(x,Y,[[-3.32,.052,.052],[-3.28,.058,.058],[-3.1,.036,.036],[-3,.034,.034]],iron,16)
 return k.done()
}

const LIFE={bomb:4.4,splash:2.6,fleck:.6,hit:.55,puff:2.2,blast:5,crash:15}
const wild=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)}

export function airScene(scene:T.Scene){
 const group=new T.Group();scene.add(group)
 const paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:.12})
 paint.onBeforeCompile=shader=>{
 shader.vertexShader='varying vec3 at;varying vec3 up;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nat=position;up=normal;')
 shader.fragmentShader='varying vec3 at;varying vec3 up;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 if(vColor.r>.985){
 float blot=sin(at.x*.9+1.7*sin(at.z*.7))+sin(at.z*1.05+1.3*cos(at.x*.55+at.y))+.35*sin(at.x*3.1+at.z*2.3);
 float fine=clamp(1.-length(fwidth(at))*3.,0.,1.);
 vec3 top=mix(vec3(.115,.14,.075),vec3(.24,.18,.105),smoothstep(-.12,.12,blot));
 vec3 skin=mix(vec3(.4,.46,.5),top,smoothstep(-.3,-.08,up.y));
 float seam=max(1.-smoothstep(.0,.035,abs(fract(at.z*.8)-.5)),1.-smoothstep(.0,.03,abs(fract(at.x*.75+.25)-.5)));
 skin*=1.-.24*seam*fine;
 skin*=1.-.3*smoothstep(.3,0.,abs(abs(at.x)-2.55))*smoothstep(-.8,1.,at.z)*step(1.,abs(at.x));
 diffuseColor.rgb=skin;
 }`)
 }
 const models={bomber:bomber(),torpedo:torpedoPlane()}
 const discs=new T.MeshBasicMaterial({color:0x23282b,transparent:true,opacity:.2,side:T.DoubleSide,depthWrite:false})
 const bladeSkin=new T.MeshStandardMaterial({color:0x1b1d1e,roughness:.5})
 const fishShape=fishGeometry(),bombShape=bombGeometry(),plain=new T.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:.25})
 const make=kind=>{
 const m=models[kind],g=new T.Group(),screws:T.Object3D[]=[]
 g.add(new T.Mesh(m.geometry,paint))
 for(const v of m.props){
 const prop=new T.Group();prop.position.set(v[0],v[1],v[2])
 prop.add(new T.Mesh(new T.CircleGeometry(m.blade,30),discs))
 for(let j=0;j<3;j++){const b=new T.Mesh(new T.BoxGeometry(.17,m.blade,.05).translate(0,m.blade/2,0),bladeSkin);b.rotation.z=j*Math.PI*2/3;prop.add(b)}
 g.add(prop);screws.push(prop)
 }
 const load=new T.Mesh(fishShape,plain);load.position.set(0,-1.05,-.5);load.visible=false;g.add(load)
 g.rotation.order='YXZ';g.traverse(o=>{o.layers.set(1);o.frustumCulled=false});group.add(g)
 return {g,screws,load}
 }
 const fleet={bomber:Array.from({length:4},()=>make('bomber')),torpedo:Array.from({length:4},()=>make('torpedo'))}
 const pool=(shape,n)=>Array.from({length:n},()=>{const m=new T.Mesh(shape,plain);m.layers.set(1);m.rotation.order='YXZ';m.visible=false;group.add(m);return m})
 const bombs=pool(bombShape,12),fish=pool(fishShape,4)

 const capacity=9000,cloud=new T.BufferGeometry()
 const pos=new T.BufferAttribute(new Float32Array(capacity*3),3),look=new T.BufferAttribute(new Float32Array(capacity*4),4),tone=new T.BufferAttribute(new Float32Array(capacity*4),4)
 for(const a of [pos,look,tone])a.setUsage(T.DynamicDrawUsage)
 cloud.setAttribute('position',pos);cloud.setAttribute('look',look);cloud.setAttribute('tone',tone)
 // look: size, alpha, softness, seed. tone: colour and glow.
 const haze=new T.Points(cloud,new T.ShaderMaterial({
 uniforms:{scale:{value:1},day:{value:1}},
 vertexShader:`attribute vec4 look,tone;varying vec4 mood,ink;uniform float scale;
 void main(){vec4 q=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*q;gl_PointSize=clamp(look.x*scale/max(.6,-q.z),1.,420.);mood=look;ink=tone;}`,
 fragmentShader:`varying vec4 mood,ink;uniform float day;
 void main(){
 vec2 q=gl_PointCoord-.5;float r=length(q)*2.,a=atan(q.y,q.x);
 float rough=mood.z*(.13*sin(a*3.+mood.w*6.)+.09*sin(a*5.-mood.w*11.)+.12*sin(q.x*17.+mood.w*9.)*sin(q.y*15.-mood.w*5.));
 float body=1.-smoothstep(mix(.1,.32,mood.z),1.,r+rough);
 float alpha=mood.y*body;if(alpha<.004)discard;
 vec3 c=ink.rgb*mix(mix(.25,1.,day)*(1.+.32*mood.z*(-q.y)),1.,ink.a);
 gl_FragColor=vec4(c*alpha,alpha*(1.-ink.a));
 }`,transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor
 }))
 haze.layers.set(1);haze.frustumCulled=false;haze.renderOrder=5;group.add(haze)
 let n=0
 const dot=(x,y,z,size,alpha,r,g,b,glow=0,soft=1,seed=0)=>{
 if(n>=capacity||alpha<=.004)return
 pos.setXYZ(n,x,y,z);look.setXYZW(n,size,alpha,soft,seed);tone.setXYZW(n++,r,g,b,glow)
 }
 const streak=new T.InstancedMesh(new T.CylinderGeometry(.35,1,1,6).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xffb04f,transparent:true,opacity:.9,blending:T.AdditiveBlending,depthWrite:false,fog:false}),220)
 streak.layers.set(1);streak.frustumCulled=false;group.add(streak)
 const place=new T.Object3D(),way=new T.Vector3()

 const mountView=new T.Group(),design=firstGun()
 const iron=new T.MeshStandardMaterial({vertexColors:true,roughness:.46,metalness:.35})
 mountView.add(new T.Mesh(design.frame,iron))
 const barrels=[design.X,design.X+.14].map(x=>{const m=new T.Mesh(barrelGeometry(x,design.Y),iron);mountView.add(m);return m})
 const flame=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([design.X,design.Y,-3.45,design.X,design.Y,-3.75,design.X+.14,design.Y,-3.45],3)),
 new T.PointsMaterial({color:0xffc36a,size:.62,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false}))
 flame.material.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>','diffuseColor.a*=pow(max(0.,1.-2.*length(gl_PointCoord-.5)),1.6);\n#include <opaque_fragment>')}
 mountView.add(flame)
 mountView.rotation.order='YXZ';mountView.traverse(o=>{o.layers.set(1);o.frustumCulled=false});scene.add(mountView)
 const trails=new WeakMap<any,any[]>()

 function water(e,age,h){
 const x=e.x,z=e.z,big=e.kind==='bomb'?1:e.kind==='crash'?.85:e.kind==='splash'?.42:.1
 const count=e.kind==='fleck'?7:Math.round(240*Math.sqrt(big)),fade=1-T.MathUtils.smoothstep(age,LIFE[e.kind==='crash'?'bomb':e.kind]*.42,LIFE[e.kind==='crash'?'bomb':e.kind])
 for(let j=0;j<count;j++){
 const r=wild(j+e.time),s=wild(j*3.1+7),a=j*2.39996,core=j%3
 const u=age-(core?0:.22*r)
 if(u<0)continue
 const vy=(core===0?9+7*r:core===1?17+9*r:5+3*r)*Math.sqrt(big)*1.18
 const y=u*(vy-6.4*u);if(y<-.4)continue
 const out=(core===2?2+u*(7+4*s):.7+u*(1+2.6*s))*(.35+.65*big)
 const tint=.8+.2*s
 dot(x+out*Math.sin(a),h+y,z+out*Math.cos(a),(core===2?2.6:1.5+2.6*r+u*1.7)*(.4+.6*big),fade*(core===2?.3:.42),.82*tint,.9*tint,.95*tint,0,1,s*9)
 }
 if(big>.3)for(let j=0;j<26;j++){const a=j*2.4,q=(1.5+age*3.4)*big*(1+wild(j)*.6);dot(x+q*Math.sin(a),h+.5,z+q*Math.cos(a),4.4*big+age,fade*.24,.86,.93,.95,0,1,j)}
 }
 function fire(e,age,h,size,smoke){
 const flash=Math.max(0,1-age*3.2)
 if(flash>0)dot(e.x,h+1.5*size,e.z,26*size*(1+age*2),flash*.85,1,.72,.36,1,0,0)
 for(let j=0;j<34;j++){
 const r=wild(j+e.time*3),s=wild(j*7.7+2),u=age*(1+.5*r);if(u>1.5)break
 const a=j*2.4,q=size*(1+7*(1-Math.exp(-u*3))*r),heat=1-u/1.5
 dot(e.x+q*Math.sin(a),h+size*(s*6*(1-Math.exp(-u*3))+u*3),e.z+q*Math.cos(a),size*(3.2+3*u),heat*.62,1,.3+.42*heat,.08+.16*heat,.92,1,s*9)
 }
 for(let j=0;j<smoke;j++){
 const r=wild(j*1.7+e.time),u=age-j*.075*(smoke>50?1.6:.5);if(u<.05)continue
 const k=Math.min(1,u*2),fade=1-T.MathUtils.smoothstep(age,LIFE[e.kind]*.5,LIFE[e.kind])
 dot(e.x+u*1.5+size*2.2*Math.sin(j*2.4)*k,h+size*2+u*(2.6+2*r),e.z+size*2.2*Math.cos(j*2.4)*k,size*(3+u*1.9),fade*.34*k*Math.exp(-u*.13),.07,.066,.062,0,1,r*9)
 }
 }
 return {
 // Returns the wakes that the sea shader should draw.
 draw(p,t,opts:{east:number,north:number,eye:number,day:number,storm:number,scale:number,below:boolean,flak:boolean,yaw:number,lift:number,height:(x,z)=>number}){
 const {below,height}=opts,now=p.time
 group.visible=!below
 mountView.visible=opts.flak
 if(opts.flak){
 const kick=recoil()
 mountView.position.set(opts.east,opts.eye,-opts.north);mountView.rotation.set(opts.lift,-opts.yaw,.0035*kick*Math.sin(t*90))
 barrels.forEach((b,i)=>{b.visible=!i||p.model===2;b.position.z=.075*kick})
 flame.visible=kick>.35;flame.material.opacity=Math.min(1,kick);flame.geometry.setDrawRange(0,p.model===2?3:2)
 flame.material.size=.42+.35*wild(Math.floor(t*60))
 }
 for(const list of [fleet.bomber,fleet.torpedo])for(const m of list)m.g.visible=false
 for(const m of [...bombs,...fish])m.visible=false
 streak.count=0;n=0
 if(below){cloud.setDrawRange(0,0);return}
 const used={bomber:0,torpedo:0}
 for(const q of p.raid?.planes||[]){
 const m=fleet[q.kind][used[q.kind]++];if(!m)continue
 m.g.visible=true
 m.g.position.set(q.x-p.x,q.y,p.z-q.z)
 m.g.rotation.set(q.pitch||0,-q.heading*rad,-(q.bank||0)+.02*Math.sin(t*1.7+q.id))
 m.screws.forEach((s,i)=>s.rotation.z=t*(41+i)*(q.state==='falling'?.4:1))
 m.load.visible=q.kind==='torpedo'&&q.load>0
 // Smoke is laid along the path that the aircraft has flown.
 const hurt=q.state==='falling'?1:q.hp<types[q.kind].hp*.6?.55*(1-q.hp/types[q.kind].hp):0
 let path=trails.get(q);if(!path)trails.set(q,path=[])
 if(hurt&&(!path.length||now-path.at(-1).time>.03)){
 const from=path.at(-1),steps=from&&now-from.time<.3?Math.min(6,Math.ceil((now-from.time)/.03)):1
 for(let k=1;k<=steps;k++){const u=k/steps;path.push(from&&steps>1?{x:from.x+(q.x-from.x)*u,y:from.y+(q.y-from.y)*u,z:from.z+(q.z-from.z)*u,time:from.time+(now-from.time)*u,hurt}:{x:q.x,y:q.y,z:q.z,time:now,hurt})}
 }
 while(path.length&&(now-path[0].time>5.5||path.length>200))path.shift()
 for(const v of path){
 const age=now-v.time,j=v.time*9.7
 dot(v.x-p.x+age*1.2+Math.sin(j)*age*.5,v.y+age*.9+Math.cos(j)*.4,p.z-v.z,2+age*2.6+v.hurt*1.9,v.hurt*.46*(1-age/5.5),.06,.058,.055,0,1,wild(j)*9)
 if(v.hurt>.9&&age<.5)dot(v.x-p.x,v.y,p.z-v.z,2.8-age*3,.8*(1-age*2),1,.5,.14,.95,1,j)
 }
 }
 ;(p.raid?.bombs||[]).slice(0,bombs.length).forEach((b,i)=>{const m=bombs[i];m.visible=true;m.position.set(b.x-p.x,b.y,p.z-b.z);m.rotation.set(-Math.atan2(b.vy,b.speed),-b.heading*rad,0)})
 ;(p.raid?.fish||[]).slice(0,fish.length).forEach((f,i)=>{
 if(f.y>0){const m=fish[i];m.visible=true;m.position.set(f.x-p.x,f.y,p.z-f.z);m.rotation.set(-Math.atan2(f.vy,f.air)*.6,-f.heading*rad,0);return}
 // Broken water above the running torpedo and a bubble track behind it.
 for(let j=0;j<70;j++){
 const back=Math.min(f.run,j*1.35),a=f.heading*rad,s=(wild(j+Math.floor(now*7))-.5)*(.5+back*.03)
 const x=f.x-Math.sin(a)*back+Math.cos(a)*s,z=f.z-Math.cos(a)*back-Math.sin(a)*s
 dot(x-p.x,height(x,z)+.16,p.z-z,.8+back*.02,.6*(1-j/72),.88,.96,.97,.12,1,j)
 }
 })
 for(const s of shells){
 if(streak.count>=220)break
 const v=Math.hypot(s.vx,s.vy,s.vz),x=s.x-p.x,y=s.y,z=p.z-s.z
 const far=Math.hypot(x-opts.east,y-opts.eye,z+opts.north),len=Math.min(20,s.age*v*.6)
 place.position.set(x,y,z);way.set(x+s.vx/v,y+s.vy/v,z-s.vz/v);place.lookAt(way)
 place.scale.set(.035+far*.0019,.035+far*.0019,len);place.updateMatrix();streak.setMatrixAt(streak.count++,place.matrix)
 }
 streak.instanceMatrix.needsUpdate=true
 sky.fx=sky.fx.filter(e=>now>=e.time&&now-e.time<LIFE[e.kind])
 for(const raw of sky.fx){
 const age=now-raw.time,e={...raw,x:raw.x-p.x,z:p.z-raw.z}
 if(Math.hypot(e.x,e.z)>4200)continue
 const h=raw.y>1?raw.y:height(raw.x,raw.z)
 if(['bomb','splash','fleck'].includes(e.kind))water(e,age,h)
 else if(e.kind==='hit'){
 for(let j=0;j<9;j++){const r=wild(j+e.time*5),u=age*(9+15*r);dot(e.x+u*Math.sin(j*2.4),h+u*Math.cos(j*5.1)*.7-age*age*5,e.z+u*Math.cos(j*2.4),.7,1-age/.55,1,.78,.36,1,0,j)}
 dot(e.x,h,e.z,4*(1-age),Math.max(0,1-age*5),1,.8,.45,1,0,0);dot(e.x,h,e.z,2+age*7,.4*(1-age/.55),.2,.2,.2,0,1,e.time)
 }else if(e.kind==='puff'){
 dot(e.x,h,e.z,5,Math.max(0,1-age*9),1,.75,.4,1,0,0)
 for(let j=0;j<4;j++)dot(e.x+Math.sin(j*2.4)*age,h+Math.cos(j*3)*age*.8,e.z+Math.cos(j*2.4)*age,2.4+age*3,.32*(1-age/2.2),.12,.12,.125,0,1,j+e.time)
 }else if(e.kind==='blast')fire(e,age,h,e.size,30)
 else if(e.kind==='crash'){if(age<LIFE.bomb)water(e,age,h);fire(e,age,h,e.size,90)}
 }
 haze.material.uniforms.scale.value=opts.scale;haze.material.uniforms.day.value=opts.day*(1-.35*opts.storm)
 for(const a of [pos,look,tone]){a.clearUpdateRanges();a.addUpdateRange(0,n*a.itemSize);a.needsUpdate=true}
 cloud.setDrawRange(0,n)
 }}
}
export const lineOfSight=p=>stores(p).pitch
