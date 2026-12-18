import {foliage} from './masonry'
import * as T from 'three'
import {land,ports,height,move,dist,az} from './world'
import {docks} from './traffic'
import {batch,watchmen,lantern} from './life'

// Fictional berths. Choose a shoreline facing clear water off the mapped port,
// away from the public jetty. No change to the navigation or sounding grids.
const stations=['komiza','vis','kotor','pula','trieste','bari','brindisi']
const sites=new Map()
export function berth(name){
 const port=ports.find(v=>v.name===name)
 if(!port||!stations.includes(port.id))return null
 if(sites.has(name))return sites.get(name)
 const rock=stations.indexOf(port.id)<3,anchor=docks[port.id]
 const width=rock?23:55
 let best=null,score=Infinity
 for(let k=0;k<120;k++){
 const heading=k*3
 for(let r=12;r<1850;r+=12){
 const shore=move(anchor,heading+180,r)
 if(!land(shore.x,shore.z))continue
 const separation=dist(shore,port)
 for(const turn of [0,18,-18,36,-36]){
 const yaw=heading+turn
 const cost=Math.abs(separation-(rock?630:855))+r*.14+Math.abs(turn)*1.6
 if(cost>=score)continue
 let clear=true
 for(const x of [0,-width,width,-12,12]){
 const lane=move(shore,yaw+90,x)
 for(let z=20;z<340;z+=8){
 const q=move(lane,yaw,z)
 if(land(q.x,q.z)||height(q.x,q.z)>24){clear=false;break}
 }
 if(!clear)break
 }
 if(clear){
 score=cost
 best={...move(shore,yaw,24),heading:(yaw+360)%360,rock,name,number:stations.indexOf(port.id)+1}
 }
 }
 break
 }
 }
 sites.set(name,best)
 return best
}
export function departure(site,p){
 const boat={...p,depth:0,dive:0,speed:5,heading:site.heading,bearing:site.heading,runs:[],gunReady:0,fade:null,splash:null,follow:null,propPhase:0}
 return (seconds,aspect)=>{
 const u=Math.min(1,seconds/14),along=55+u*(74+24*u)
 Object.assign(boat,move(site,site.heading,along))
 boat.propPhase=seconds*6
 const inside=seconds<6
 const spread=(inside?1.52:1.28)*Math.min(1.42,Math.max(1,aspect/2.1))
 const orbit=inside?.045*Math.cos(u*6):Math.PI+.21+.35*(u-.43)
 const radius=inside?51:Math.max(112,148-(along-90)*.49)
 const eye=inside?5.4+u*3:9+7*u
 const rise=(eye-1)*aspect/(radius*spread)
 return {boat,spread,orbit,radius,rise,inside}
 }
}

function stencils(){
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=256
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='#efe6c9';ctx.font='900 166px sans-serif';ctx.textAlign='center'
 for(let i=0;i<4;i++)ctx.fillText('0'+(i+1),128+i*256,186)
 ctx.globalCompositeOperation='destination-out'
 for(let j=0;j<8000;j++)ctx.fillRect((j*193.137)%1024,(j*j*.021)%256,1+(j%4),1)
 for(let i=0;i<4;i++)ctx.fillRect(i*256+71,0,6,256)
 return new T.CanvasTexture(canvas)
}
function concrete(){
 const mat=new T.MeshStandardMaterial({roughness:.98})
 mat.onBeforeCompile=shader=>{
 shader.vertexShader='varying vec3 hall;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 hall=(instanceMatrix*vec4(position,1.)).xyz;`)
 shader.fragmentShader='varying vec3 hall;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec2 wall=vec2(hall.x+hall.z,hall.y);
 vec2 p=floor(wall*vec2(16.,2.));
 float fleck=fract(sin(dot(p,vec2(7.7,81.79)))*45463.);
 float grain=fract(sin(dot(floor(wall*59.),vec2(81.67,14.93)))*632.3);
 vec2 seams=abs(fract(wall/vec2(3.,1.5))-.5);
 float line=smoothstep(.472,.5,max(seams.x,seams.y));
 float lamp=exp(-.094*pow(abs(mod(hall.z+6.,12.)-6.),2.)-.061*pow(abs(hall.y-10.),2.));
 float interior=smoothstep(0.,6.,hall.z+110.)*(1.-smoothstep(14.,16.,hall.y));
 float tide=smoothstep(.15,2.4,hall.y+.22*fleck);
 diffuseColor.rgb*=(.65+.24*fleck+.25*grain-.21*line)*(.39+.61*tide)*(1.-interior*.73);
 diffuseColor.rgb+=vec3(.77,.39,.105)*lamp*interior;
 `)
 }
 return mat
}
function structure(site){
 const g=new T.Group()
 g.rotation.y=-site.heading*Math.PI/180
 const wall=concrete(),iron=0x323732,ochre=0xc4913d
 const texture=stencils(),sign=new T.MeshBasicMaterial({map:texture,transparent:true,opacity:.8,depthWrite:false})
 const b=batch(g,1300,[new T.BoxGeometry(),new T.CylinderGeometry(1,1,1,12),new T.DodecahedronGeometry(1)],[wall,new T.MeshLambertMaterial(),new T.MeshStandardMaterial({flatShading:true})])
 const box=(x,y,d,w,h,l,c,r=0)=>b.put(0,x,y,-d,w,h,l,c,r)
 const bays=site.rock?[0]:[-34,0,34]
 const lampMat=new T.MeshBasicMaterial({color:0xffe6aa})
 const lamps=batch(g,90,[new T.BoxGeometry()],[lampMat])
 const canvas=document.createElement('canvas');canvas.width=canvas.height=96
 const c=canvas.getContext('2d'),fade=c.createRadialGradient(48,48,0,48,48,48)
 fade.addColorStop(0,'#ffecb7ee');fade.addColorStop(.24,'#ffbe5b57');fade.addColorStop(1,'#ffac4900')
 c.fillStyle=fade;c.fillRect(0,0,96,96)
 const halo=new T.SpriteMaterial({map:new T.CanvasTexture(canvas),blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity:.54})
 const numbers=[]
 for(const x of bays){
 const bay=x<0?3:x>0?1:2
 const lit=x===0
 box(x,17,51,34,4,118,0x928e7d)
 box(x,8,-5,34,21,5,0x5c635e)
 if(!lit)box(x,6,102,29,18,2,0x373f3d)
 for(const side of [-1,1]){
 const u=x+side*15.3
 box(u,7,51,3.4,18,118,0x88867b)
 box(x+side*11.7,.06,58,5.5,3.8,130,0x746e5f)
 box(x+side*9.02,1.98,59,.29,.12,129,ochre)
 box(x+side*13.4,5,52,.28,.36,113,iron)
 for(let d=12;d<110;d+=12){
 box(x+side*13,8,d,1.25,15,1.42,0x837f71)
 box(x+side*11.91,13.2,d,1,5.6,1.44,0x928c7d,side*.77)
 box(x+side*9.5,2.33,d,.53,.76,.53,iron)
 b.put(1,x+side*9.5,2.77,-d,.42,.18,.42,iron)
 box(x+side*8.83,.5,d,.43,2,.92,iron)
 if(lit){
 box(x+side*12.23,10.6,d,.88,.62,1,iron)
 lamps.put(0,x+side*11.85,10.48,-d,.51,.38,.78,0xffefb2)
 const v=new T.Sprite(halo);v.position.set(x+side*11.48,10.5,-d);v.scale.setScalar(6);v.layers.set(1);g.add(v)
 }
 }
 for(let d=22;d<110;d+=33){
 for(const s of [-1,1])box(x+side*8.8,.93,d+s*.43,.08,2.51,.08,ochre)
 for(let i=0;i<7;i++)box(x+side*8.76,i*.38,d,.08,.066,.88,ochre)
 }
 box(u,8.2,110.2,2.98,13.6,.38,0x6f7269)
 for(let j=0;j<6;j++)box(u,2.67+j*.61,110.45,2.42,.25,.13,j%2?iron:ochre)
 lamps.put(0,u,13,-110.51,.31,.52,.33,side===1?0xff4626:0x61ffbe)
 }
 for(let d=12;d<110;d+=12)box(x,14.6,d,26.8,1,1.45,0x827d70)
 for(let j=-1;j<=1;j++)box(x+3.1*j,14,54,.25,.22,108,iron)
 const geo=new T.PlaneGeometry(6.6,5.4)
 const uv=geo.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setX(i,(uv.getX(i)+bay-1)/4)
 const num=new T.Mesh(geo,sign);num.rotation.y=Math.PI;num.position.set(x,17.1,-110.04);numbers.push(num);g.add(num)
 for(let i=-16;i<17;i+=4)box(x+i,19.65,109,.075,1.38,.075,iron)
 box(x,20.23,109,34,.085,.085,iron)
 for(let j=0;j<4;j++)box(x+10.98,2.64,78+j*1.65,1.42,1.33,1.54,0x9b683c)
 }
 const extras=[]
 if(site.rock){
 // A continuous limestone cap runs back into the hillside. Its lower edge
 // stays outside the concrete vault, including at the tunnel mouth.
 let seed=site.number*239
 const r=()=>((seed=seed*16807%2147483647)/2147483647)
 const geo=new T.PlaneGeometry(1,1,100,140),pos=geo.attributes.position
 const col=new T.BufferAttribute(new Float32Array(pos.count*3),3)
 geo.setAttribute('color',col)
 const trees=batch(g,900,[new T.PlaneGeometry()],[foliage(false)])
 const color=new T.Color()
 for(let n=0;n<pos.count;n++){
 const i=n%101,j=Math.floor(n/101),x=(i-50)*1.48
 const d=Math.min(j,123)*1.6-92
 const rim=T.MathUtils.smoothstep(Math.abs(x),16,60)
 let z=d+rim*(3*Math.sin(x*.31)+8*Math.sin(.126*x)+2*r())+r()*.57
 const side=Math.abs(x)+rim*(3*Math.sin(.13*d)+6*Math.sin(.072*d+x*.04))
 const edge=1-T.MathUtils.smoothstep(side,15,68)
 const ridge=3.3*Math.sin(x*.19+d*.042)+3.6*Math.cos(d*.17+x*.096)+1.4*Math.cos(x*.56+d*.42)
 const rock=1-T.MathUtils.smoothstep(d,46,107)
 const top=25+rock*15+ridge+1.6*r()
 let y=-5+edge*top
 if(side<20)y=Math.max(19.25,y)
 if(j===0)y=-4
 if(j>123){
 const f=(j-123)/17
 const upper=pos.getY(123*101+i)
 const opening=Math.abs(x)<18
 y=upper+(opening?18.92-upper:-4-upper)*f
 z=-pos.getZ(123*101+i)+Math.min(1,f*4)*(opening?1.4:2.1+2.4*Math.sin(x*.49)+r()*1.6)+.37*Math.cos(y*1.61)
 }
 pos.setXYZ(n,x,y,-z)
 const leafy=y>17&&d<94&&r()>.32
 color.set(leafy?0x4c5535:0x867e70).multiplyScalar((.54+.53*r())*(.73+.27*Math.sin(y*2.7+.13*x)))
 col.setXYZ(n,color.r,color.g,color.b)
 if(leafy&&r()<.104){
 const h=3+6*r()
 for(const a of [0,Math.PI/2])trees.put(0,x,y+h*.32,-z,h,h,1,0x949e73,0,a)
 }
 }
 geo.computeVertexNormals();trees.finish()
 const rock=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
 rock.material.onBeforeCompile=shader=>{
 shader.vertexShader='varying vec3 cliffPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncliffPoint=position;')
 shader.fragmentShader='varying vec3 cliffPoint;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec2 rock=vec2(cliffPoint.x+cliffPoint.z*.71,cliffPoint.y+.11*cliffPoint.x);
 float grains=fract(sin(dot(floor(rock*34.),vec2(.385,6.173)))*8821.);
 float shelf=sin(rock.y*3.+.54*sin(rock.x*.88)+.19*grains);
 float crack=smoothstep(.82,1.,sin(rock.x*1.1+sin(rock.y*.62)+grains*.45));
 diffuseColor.rgb*=vec3(1.,1.02,1.04)*(.73+.6*grains+.16*shelf-.23*crack)*(.49+.51*smoothstep(.14,2.,rock.y));
 `)
 }
 g.add(rock);extras.push(rock,...trees.meshes)
 }
 b.finish();lamps.finish()
 const people=watchmen(g,8),search=lantern(g,13,20,-109,245)
 return {g,update(t,d,day){
 search.update(1.57+Math.sin(t*.29)*1.2,day)
 people.clear()
 if(d<520)for(let j=0;j<8;j++){
 const u=t*.24+j
 people.pose(j,t,(j%2?1:-1)*10.13,1.97,-31-11*j+2.7*Math.sin(u),Math.cos(u)>0?-1.57:1.57,1,Math.abs(Math.cos(u)),j%3===0)
 }
 people.finish()
 },dispose(){
 search.dispose();people.dispose();lamps.dispose();b.dispose()
 for(const v of extras){v.dispose?.();v.geometry.dispose();v.material.map?.dispose();v.material.dispose()}
 for(const m of [...b.meshes,...lamps.meshes,...numbers]){m.geometry.dispose();m.material.dispose()}
 halo.map.dispose();halo.dispose();texture.dispose()
 }}
}
export function penView(scene,uniform){
 const built=new Map()
 return (p,t,east,north,below,day)=>{
 uniform.set(0,0,0,0)
 let near=240
 for(const port of ports){
 if(!stations.includes(port.id))continue
 if(dist(p,port)>5800&&!built.has(port))continue
 const site=berth(port.name)
 if(!site)continue
 const d=dist(p,site)
 let obj=built.get(port)
 if(d>3900){
 if(obj){scene.remove(obj.g);obj.dispose();built.delete(port)}
 continue
 }
 if(!obj){obj=structure(site);scene.add(obj.g);built.set(port,obj)}
 obj.g.visible=!below&&p.depth<=12
 if(!obj.g.visible)continue
 obj.g.position.set(site.x-p.x,0,p.z-site.z)
 obj.update(t,d,day)
 if(d<near){
 const a=site.heading*Math.PI/180
 uniform.set(site.x-p.x-east,site.z-p.z-north,Math.sin(a),Math.cos(a));near=d
 }
 }
 }
}
