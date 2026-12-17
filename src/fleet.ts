import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'

// One static draw per ship. Instances share their class geometry and paint.
const cache=new Map<number,T.Mesh>()
const up=new T.Vector3(0,1,0)
const pi=Math.PI
const sides=[-1,1]
export const sizeOf=[.92,1.08,1.23,.57]
export const funnel=[[10,31],[51,30],[14,38],[10,27]]
export function shipModel(kind:number){
 if(cache.has(kind))return cache.get(kind).clone()
 const pieces:T.BufferGeometry[]=[]
 const escort=kind===3,liner=kind===2,tanker=kind===1
 const iron=0x32383a, charcoal=0x151f25, glass=0x193039, canvas=0xd4c3a3, wood=0x826b50
 const base=[0x49535a,0x353c3e,0x26323c,0x81949a][kind]
 const house=[0xbab9ad,0xd1cbbb,0xe6dcc0,0x9ca9aa][kind]
 const deck=escort?0x535f60:tanker?0x754937:wood
 const rail=liner?canvas:0x5c6360
 function add(geo:T.BufferGeometry,x,y,z,tint){
 const a=geo.index?geo.toNonIndexed():geo
 a.clearGroups();a.deleteAttribute('uv');a.translate(x,y,z)
 const rgb=new Float32Array(a.attributes.position.count*3),c=new T.Color(tint)
 for(let n=0;n<rgb.length;n+=3)c.toArray(rgb,n)
 a.setAttribute('color',new T.BufferAttribute(rgb,3));pieces.push(a)
 }
 function box(x,y,z,w,h,d,c){add(new T.BoxGeometry(w,h,d),x,y,z,c)}
 function round(x,y,z,r,h,c,top=r){add(new T.CylinderGeometry(top,r,h,12),x,y,z,c)}
 function wire(x,y,z,X,Y,Z,d=.09,c=iron){
 const v=new T.Vector3(X-x,Y-y,Z-z)
 const geo=new T.BoxGeometry(d,v.length(),d)
 geo.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,v.normalize()))
 add(geo,(x+X)/2,(y+Y)/2,(z+Z)/2,c)
 }
 const extent=tanker?10.6:liner?10.2:escort?9.35:9.55
 const width=x=>extent*Math.pow(Math.max(.00002,1-Math.pow(Math.abs(x)/75,x<0?2.75:3.85)),x<0?1.06:.58)
 const height=x=>(tanker?7:9)+(x<-44?Math.pow((-x-44)/31,2)*(escort?5:3.2):x>50?1.4*((x-50)/25)**2:0)
 // Loft the flared stem, bilge and cruiser stern from successive moulded sections.
 const bands=[[-7,.16,.84],[-4,.68,.89],[-1,.92,.95],[1.35,.96,.966],[2,.98,.977],[6,1,.995],[9,1,1]]
 const at=(x,k,side)=>{
 const [y,beam,rake]=bands[k]
 return [x*rake,k===6?height(x):y,side*width(x)*beam]
 }
 const panels=new Map<number,number[]>()
 function panel(a,b,c,d,col){
 if(!panels.has(col))panels.set(col,[])
 panels.get(col).push(...a,...b,...c,...a,...c,...d)
 }
 for(let x=-75;x<75;x+=2.5){
 const X=x+2.5
 for(const sign of sides){
 for(let k=0;k<6;k++){
 const color=k<3?0x823e31:k===3?charcoal:base
 const a=at(x,k,sign),b=at(X,k,sign),c=at(X,k+1,sign),d=at(x,k+1,sign)
 if(sign>0)panel(a,b,c,d,color);else panel(b,a,d,c,color)
 }
 const y=height(x),Y=height(X),z=width(x)*sign,Z=width(X)*sign
 wire(x,y,z,x,y+1.18,z,.115,rail)
 for(const h of [.12,.66,1.18])wire(x,y+h,z,X,Y+h,Z,h===.12?.24:.088,rail)
 if(x>-65&&x<65&&(!tanker||Math.abs(x)>36)){
 const geo=new T.CylinderGeometry(.31,.31,.29,9).rotateX(pi/2)
 add(geo,x,Math.min(6.6,y-1),z,glass)
 }
 }
 panel(at(x,6,1),at(X,6,1),at(X,6,-1),at(x,6,-1),deck)
 panel(at(x,0,-1),at(X,0,-1),at(X,0,1),at(x,0,1),0x652e25)
 }
 function gallery(x,y,w,d,h=3.45){
 box(x,y+h*.5,0,w,h,d,house)
 box(x,y+h,0,w+1,.32,d+1,iron)
 box(x,y+h+.18,0,w+.92,.13,d+.92,deck)
 for(const sign of sides){
 for(let a=-w/2+1.2;a<w/2-.6;a+=2.1){
 box(x+a,y+h*.59,sign*(d/2+.035),1.27,h*.35,.12,glass)
 box(x+a,y+h*.82,sign*(d/2+.12),1.58,.12,.27,rail)
 }
 for(let a=-d/2+1;a<d/2-.5;a+=1.84)box(x+sign*w/2,y+h*.59,a,.18,h*.37,1.27,glass)
 for(let a=-w/2;a<=w/2;a+=2)box(x+a,y+h+.78,sign*(d/2+.38),.09,1.24,.09,rail)
 for(const u of [.8,1.38])box(x,y+h+u,sign*(d/2+.38),w+.7,.085,.085,rail)
 }
 }
 function stack(x,top,r,c){
 const foot=liner?23:escort?12.5:tanker?17.5:15
 round(x,foot+.55,0,r+1.12,1.3,iron)
 round(x,(top+foot)/2,0,r,top-foot,c,r*.93)
 round(x,top-1,0,r*.98,2.4,charcoal)
 round(x,top+.24,0,r*1.03,.22,iron)
 round(x,top+.4,0,r*.82,.13,0x101514)
 for(let i=0;i<3;i++)round(x,top-3-i*2.7,0,r*.99,.28,iron)
 for(const side of sides){
 wire(x,top-2,side*r,x+5,foot,side*5,.11)
 round(x+1,top-6,side*(r+.18),.24,13,iron)
 }
 }
 function mast(x,h,y=9){
 const c=escort?iron:0x968363
 round(x,(h+y)/2,0,.68,h-y,c,.19)
 for(const k of [h-7,h-3])wire(x,k,-5,x,k,5,.25,c)
 round(x,h-9,0,1.18,.97,rail)
 for(const sign of sides){
 const end=x+sign*(x>45?10:16)
 wire(x,h-2,0,end,height(end),sign*Math.min(6,width(end)*.82))
 wire(x,h-3,sign*5,x,h,0)
 wire(x,h-7,sign*5,x,h-3,sign*5)
 }
 }
 function boats(x,y,z){
 for(const sign of sides){
 const a=sign*z
 add(new T.SphereGeometry(1,12,6).scale(4.65,1.28,1.53),x,y,a,0xae6039)
 add(new T.SphereGeometry(1,12,5).scale(4.87,.56,1.65),x,y+.64,a,canvas)
 for(const end of [-3.1,3.1]){
 wire(x+end,y-2,a-sign*1.7,x+end,y+2.6,a-sign*1.7,.24,house)
 wire(x+end,y+2.6,a-sign*1.7,x+end,y+3.1,a,.23,house)
 wire(x+end,y+3.1,a,x+end,y+.8,a)
 }
 }
 }
 if(liner){
 for(let k=0;k<4;k++)gallery(k*1.6,9+k*3.5,102-k*10,16-k)
 gallery(-29,23,13,14)
 for(const x of [-14,14])stack(x,38,3.65,0xac652b)
 for(const x of [-32,-20,-8,6,18,30])boats(x,22,8)
 for(const x of [-53,50])mast(x,36)
 wire(-53,36,0,50,36,0)
 }else if(tanker){
 gallery(46,7,24,15);gallery(47,10.5,22,14);gallery(48,14,18,12);stack(51,30,3.3,0x924335)
 gallery(-14,7,13,14);gallery(-14,10.5,11,13);gallery(-15,14,10,16)
 boats(42,17,8);mast(-14,32,17);mast(39,31,16);mast(-53,23,8)
 for(let x=-50;x<34;x+=7){
 for(const z of [-5,5]){round(x,7.44,z,1.48,.9,iron);round(x,8.05,z,1.27,.35,deck)}
 box(x,8.54,0,.42,3.1,3.15,iron)
 }
 for(const z of [-3,-2,2,3])add(new T.CylinderGeometry(.37,.37,89,8).rotateZ(pi/2),-9,8,z,rail)
 box(-9,10.1,0,92,.46,3,rail)
 for(const z of [-1.4,1.4])box(-9,11.4,z,92,.11,.11,canvas)
 wire(-53,23,0,-14,32,0);wire(-14,32,0,39,31,0)
 }else if(escort){
 gallery(-8,9,55,14);gallery(-19,12.5,22,12);gallery(-21,16,14,13);gallery(-21,19.5,16,15)
 round(-21,24,0,3.55,2.2,rail)
 stack(10,27,3.45,0x626e72);mast(-9,43,16)
 for(const z of [-4,4])wire(-9,36,0,1,13,z,.59,rail)
 wire(-9,41,0,46,19,0);mast(46,20)
 boats(19,15,7)
 for(const z of [-5,5]){
 for(let x of [-38,-33,34,48])round(x,10.2,z,.86,2.4,rail)
 wire(-9,38,0,-49,10,z,.12)
 wire(-9,39,0,42,12,z,.13)
 }
 for(const x of [-52,58]){round(x,10.54,0,3.1,2.65,rail);round(x,11.94,0,3.34,.23,iron)}
 box(-25,24.7,0,2,2,4,iron)
 for(let x=28;x<52;x+=9){box(x,10.5,0,7,3,10,rail);box(x,12.1,0,7,.28,10,iron)}
 }else{
 gallery(2,9,30,15);gallery(2,12.5,23,14);gallery(-3,16,14,13);gallery(-5,19.5,12,16)
 stack(10,31,2.76,0x53585c);boats(9,17,7.67)
 for(const x of [-48,-28,26,47]){
 box(x,9.78,0,13,1.56,11,iron);box(x,10.59,0,12.7,.23,10.8,0x77705a)
 for(let a=-5;a<=5;a+=2.5)box(x+a,10.75,0,.21,.17,10.8,iron)
 }
 for(const x of [-39,36]){
 mast(x,39)
 for(const z of [-2,2])for(const end of [-1,1]){
 const X=x+end*17
 wire(x,12,z,X,24,z*2,.55,0xad976e)
 wire(x,34,z*.2,X,24,z*2,.14)
 wire(X,24,z*2,X,11,z*2,.09)
 }
 }
 mast(-4,33,23);wire(-39,39,0,36,39,0)
 }
 // Ladders, davits, signal pennants and the aft steering gear.
 const stairs=(x,y,z,levels)=>{
 for(let j=0;j<levels;j++){
 const foot=y+j*3.5
 for(const d of [-.54,.54]){
 wire(x,foot,z+d,x+2.7,foot+3.5,z+d,.14,iron)
 wire(x,foot+.93,z+d,x+2.7,foot+4.43,z+d,.09,rail)
 }
 for(let k=0;k<11;k++)box(x+k*.25,foot+.3+k*.32,z,.32,.11,1.16,house)
 }
 }
 for(const sign of sides){
 if(liner)stairs(-55,9,sign*4,1)
 if(escort)stairs(21,9,sign*5,1)
 if(!liner&&!escort&&!tanker)stairs(-16,9,sign*5,1)
 if(tanker)stairs(31,7,sign*5,1)
 for(const x of [-55,54]){
 const y=height(x),z=width(x)*sign*.63
 box(x,y+.16,z,2.4,.28,1.4,iron)
 for(let i of [-.63,.63]){
 round(x+i,y+.64,z,.32,1,iron)
 round(x+i,y+1.15,z,.42,.13,rail)
 }
 }
 for(const x of (escort?[31,41]:tanker?[-20,36]:liner?[-44,44]:[-8,2])){
 const yy=escort?11:tanker?10:liner?13:12
 const z=sign*(escort?5.25:tanker?7.62:liner?8.12:7.65)
 const ring=new T.TorusGeometry(.61,.15,6,20)
 add(ring,x,yy,z,0xc86b37)
 for(let off of [-.6,.6])box(x,yy+off,z,.22,.35,.32,canvas)
 }
 }
 const aft=height(68)
 wire(68,aft,0,70,aft+7,0,.19,iron)
 for(let j=0;j<8;j++){
 const x=70+j*.49,y=aft+6.78-j*.095,z=.36*Math.sin(j*.72)
 const Z=.36*Math.sin((j+1)*.72)
 panel([x,y,z],[x+.49,y-.095,Z],[x+.49,y-2.1,Z],[x,y-2,z],j<2?canvas:0x9d372b)
 }
 box(68,-3,0,3.8,7.2,.46,0x773023)
 add(new T.CylinderGeometry(.39,.48,10,12).rotateZ(pi/2),60,-4,0,iron)
 for(let k=0;k<4;k++){
 const angle=k*pi/2
 const blade=new T.SphereGeometry(1,10,6).scale(.24,1.31,.61).rotateY(.6).rotateX(angle)
 add(blade,64.7,-4+1.27*Math.cos(angle),1.27*Math.sin(angle),0x966737)
 }
 // Mooring gear, vents and raised ends.
 for(const x of [-61,61]){
 const y=height(x)
 round(x,y+.74,0,1.23,1.48,iron)
 for(const z of [-2,2]){
 round(x+2,y+.68,z,.44,1.36,rail);round(x+2,y+1.41,z,.59,.22,iron)
 }
 }
 for(const sign of sides)for(const x of (tanker?[38,53]:liner?[-44,42]:[-11,14])){
 const y=tanker?17:liner?20:escort?13:13
 round(x,y+1,sign*5,.7,4.7,house)
 add(new T.CylinderGeometry(1.05,.64,1.78,10).rotateZ(pi/2),x-.39,y+3.21,sign*5,house)
 }
 for(const [color,points] of panels){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.computeVertexNormals();add(g,0,0,0,color)
 }
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.8,side:T.DoubleSide})
 material.onBeforeCompile=shader=>{
 shader.vertexShader='varying vec3 steel;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsteel=position;')
 shader.fragmentShader='varying vec3 steel;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 float detail=1.-smoothstep(.2,1.6,fwidth(steel.x));
 float runoff=sin(steel.x*3.46)+.41*sin(steel.x*15.3)+.33*sin(steel.x*.82);
 float scale=fract(sin(dot(floor(steel.xy*12.),vec2(31.3,9.97)))*4331.);
 float plate=fract(steel.x/5.+floor(steel.y/1.6)*.5);
 float seam=1.-smoothstep(.0,.065,min(plate,fract(steel.y/1.6)));
 float lower=1.-smoothstep(6.7,8.8,steel.y);
 diffuseColor.rgb*=1.+detail*(scale-.5)*.11-lower*(.19*seam*detail+.28*(1.-smoothstep(0.,3.,steel.y)));
 float soot=.5+.5*sin(steel.x*.62+sin(steel.x*.25)*.46+steel.y*.085);
 diffuseColor.rgb*=1.-lower*(.1*soot+.08*smoothstep(.81,1.,soot));
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.21,.084,.033),lower*detail*.52*smoothstep(.72,1.5,runoff)*smoothstep(1.,8.,steel.y));
 `)
 }
 const ship=new T.Mesh(mergeGeometries(pieces),material)
 cache.set(kind,ship)
 return ship.clone()
}

// Long swells use the same world coordinates in the ocean shader and the hull samples.
export function swell(x,z,t,storm){
 return (.11+storm*.69)*(Math.sin(.034*x+.021*z-t*.83)+.56*Math.sin(.017*x-.057*z-t*1.01)+.27*Math.cos(.09*x+.016*z-t*1.39))
}
export function floatShip(s,t,storm,span,sample=swell){
 const a=s.course*pi/180,dx=Math.sin(a),dz=Math.cos(a)
 const read=(along,side)=>sample(s.x+along*dx+side*dz,s.z+along*dz-side*dx,t,storm)
 const l=span*51,w=span*7
 // Average the pressure along both sides of the hull. A single crest
 // amidships should not twist the entire boat about its centre.
 let height=0,moment=0,heel=0
 for(let j=-4;j<=4;j++){
 const star=read(j*l/4,w),port=read(j*l/4,-w)
 const level=(star+port)*.5
 height+=level;moment+=level*j;heel+=star-port
 }
 // Least-squares slope through the nine sections (sum of j² = 60).
 return {rise:height/9,pitch:Math.atan2(-moment,15*l),roll:Math.atan2(heel,18*w)}
}

type Motion={rise:number,pitch:number,roll:number}
type Ride={time:number,pose:Motion,velocity:Motion}
// Exact critically damped response for a constant target over one frame.
// Each vessel carries its own momentum. Reset on a new patrol or a long gap.
export function settleHull(last:Ride|undefined,target:Motion,time:number,span:number):Ride{
 const dt=last?time-last.time:0
 if(!last||dt<0||dt>1.5)return {time,pose:{...target},velocity:{rise:0,pitch:0,roll:0}}
 const {pose,velocity}=last
 const inertia=Math.sqrt(span/.61)
 for(const axis of ['rise','pitch','roll'] as const){
 const rate=(axis==='rise'?1.65:axis==='pitch'?1.36:1.04)/inertia
 const decay=Math.exp(-rate*dt),error=pose[axis]-target[axis]
 const impulse=velocity[axis]+rate*error
 pose[axis]=target[axis]+(error+impulse*dt)*decay
 velocity[axis]=(velocity[axis]-rate*impulse*dt)*decay
 }
 last.time=time
 return last
}

// A separate studio light rig lets the player examine the same mesh at any hour.
let studio:T.WebGLRenderer
export function inspectFleet(host:HTMLElement,initial:number,titles:string[]){
 if(!studio)studio=new T.WebGLRenderer({antialias:true,alpha:true})
 const canvas=studio.domElement
 host.prepend(canvas)
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(26,2,1,1000)
 const key=new T.DirectionalLight(0xffe6c1,2.4),back=new T.DirectionalLight(0xa6cfff,1.3)
 key.position.set(-80,110,70);back.position.set(45,34,-66)
 scene.add(key,back,new T.HemisphereLight(0xe4efff,0x82919c,1.58))
 const buttons=Array.from(host.querySelectorAll<HTMLButtonElement>('[data-class]'))
 let mesh:T.Mesh,angle=-.38,rise=.19,zoom=1,drag=null,spin=false
 const draw=()=>{
 if(!host.isConnected)return
 const w=canvas.clientWidth,h=canvas.clientHeight
 if(!w||!h)return
 const ratio=Math.min(2,devicePixelRatio)
 if(canvas.width!==Math.floor(w*ratio)||canvas.height!==Math.floor(h*ratio))studio.setSize(w*ratio,h*ratio,false)
 camera.aspect=w/h
 const r=Math.max(152,365/camera.aspect)/zoom
 camera.position.set(Math.sin(angle)*r*Math.cos(rise),14+r*Math.sin(rise),Math.cos(angle)*r*Math.cos(rise))
 camera.lookAt(0,14,0);camera.updateProjectionMatrix()
 studio.render(scene,camera)
 }
 const show=(i:number)=>{
 if(mesh)scene.remove(mesh)
 mesh=shipModel(i);scene.add(mesh)
 buttons.forEach((b,j)=>b.classList.toggle('on',j===i))
 host.querySelector('strong').textContent=titles[i]
 draw()
 }
 buttons.forEach((b,i)=>b.onclick=()=>show(i))
 const spinButton=host.querySelector<HTMLButtonElement>('[data-spin]')
 let last=0
 const animate=now=>{
 if(!spin||!host.isConnected)return
 angle+=Math.min(.06,(now-last)/1000)*.33;last=now;draw();requestAnimationFrame(animate)
 }
 spinButton.onclick=()=>{spin=!spin;spinButton.classList.toggle('on',spin);if(spin)requestAnimationFrame(animate)}
 canvas.onpointerdown=e=>{
 if(spin)spinButton.click()
 drag={x:e.clientX,y:e.clientY,a:angle,b:rise};canvas.setPointerCapture(e.pointerId)
 }
 canvas.onpointermove=e=>{
 if(!drag)return
 angle=drag.a-(e.clientX-drag.x)*5/canvas.clientWidth
 rise=T.MathUtils.clamp(drag.b+(e.clientY-drag.y)*2/canvas.clientHeight,-.18,1.48)
 draw()
 }
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=()=>drag=null
 const resize=()=>{if(host.isConnected)draw()}
 const magnify=k=>{zoom=T.MathUtils.clamp(zoom*k,.8,2.5);draw()}
 canvas.onwheel=e=>{e.preventDefault();magnify(e.deltaY<0?1.12:1/1.12)}
 host.querySelector<HTMLButtonElement>('[data-in]').onclick=()=>magnify(1.2)
 host.querySelector<HTMLButtonElement>('[data-out]').onclick=()=>magnify(1/1.2)
 host.querySelector<HTMLButtonElement>('[data-reset]').onclick=()=>{angle=-.38;rise=.19;zoom=1;draw()}
 window.addEventListener('resize',resize)
 host.closest('dialog').addEventListener('close',()=>{
 spin=false;window.removeEventListener('resize',resize)
 },{once:true})
 show(initial)
}
