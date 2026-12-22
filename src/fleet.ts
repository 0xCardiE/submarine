import {classes} from './ships'
import {buildCarrier} from './carrier'
import {buildBattleship} from './battleship'
import {buildCruiser} from './cruiser'
import {buildDestroyer} from './destroyer'
import {buildMerchant} from './merchant'
import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'

// One static draw per ship. Instances share their class geometry and paint.
const cache=new Map<number,T.Mesh>()
const up=new T.Vector3(0,1,0)
const pi=Math.PI
const sides=[-1,1]
export const sizeOf=classes.map(c=>c.span)
export const funnel=[[10,31],[51,30],[14,38],[10,27],[47,26],[8,30],[4,27],[8,26],[5,26],[10,27]]
export const stays=new Map()
export const layouts=new Map()
export function hullWidth(kind,x){
 const u=Math.min(1,Math.abs(x)/75)
 return classes[kind].beam*Math.pow(Math.max(.00002,1-Math.pow(u,x<0?2.75:3.85)),x<0?1.06:.58)
}
export function deckHeight(kind,x){
 const raised=kind===0||kind===4||kind===5
 return (kind===1?7:9)+(raised?(x<=-57?1.55:x>=55?1.12:0):0)+(x<-44?Math.pow((-x-44)/31,2)*(kind===3?5:3.2):x>50?1.4*((x-50)/25)**2:0)
}
export function shipModel(kind:number){
 if(cache.has(kind))return cache.get(kind).clone()
 stays.set(kind,[])
 const pieces:T.BufferGeometry[]=[]
 // Preserve assembly boundaries while batching the intact ship in a single draw.
 const sections=[],byName=new Map()
 let cursor=0,tag=''
 function register(count,name){
 let section=name&&byName.get(name)
 if(!section){
 section={id:sections.length,name:name||'fitting',runs:[],bounds:new T.Box3()}
 sections.push(section)
 if(name)byName.set(name,section)
 }
 const prev=section.runs.at(-1)
 if(prev&&prev[1]===cursor)prev[1]+=count
 else section.runs.push([cursor,cursor+count])
 cursor+=count
 }

 const escort=kind===3||kind===9,liner=kind===2,tanker=kind===1
 const iron=0x32383a, charcoal=0x151f25, glass=0x193039, canvas=0xd4c3a3, wood=0x826b50
 const base=[0x273940,0x353c3e,0x26323c,0x81949a,0x44332d,0x57646a,0x626e76,0x485862,0x697880,0x546a76][kind]
 const house=[0xd3cbb6,0xd1cbbb,0xe6dcc0,0x9ca9aa,0xe1cfaa,0xa3ada9,0xadb4af,0x879597,0x9ca8a7,0xa2adb0][kind]
 const deck=escort||kind===8?0x535f60:tanker?0x754937:wood
 const rail=liner?canvas:0x5c6360
 function add(geo:T.BufferGeometry,x,y,z,tint,labels=null){
 const a=geo.index?geo.toNonIndexed():geo
 if(labels)for(const id of labels)register(6,id)
 else register(a.attributes.position.count,tag)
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
 const extent=classes[kind].beam
 const width=x=>hullWidth(kind,x)
 const height=x=>deckHeight(kind,x)
 // Loft the flared stem, bilge and cruiser stern from successive moulded sections.
 const bands=[[-7,.49,.82],[-4,.86,.89],[-1,.938,.94],[.27,.96,.951],[1.05,.975,.963],[6,1,.995],[9,1,1]]
 const at=(x,k,side)=>{
 const [y,beam,rake]=bands[k]
 return [x*rake,k===6?height(x):y,side*width(x)*beam]
 }
 const panels=new Map<number,number[]>(),labels=new Map()
 function panel(a,b,c,d,col){
 if(!panels.has(col)){panels.set(col,[]);labels.set(col,[])}
 labels.get(col).push(tag||'plate '+labels.get(col).length+' '+col)
 panels.get(col).push(...a,...b,...c,...a,...c,...d)
 }
 // Close the stem and transom. Even the narrow seam at the centreline
 // matters when a shell travels straight down the length of the vessel.
 for(const x of [-75,75])for(let k=0;k<6;k++){
 panel(at(x,k,-1),at(x,k,1),at(x,k+1,1),at(x,k+1,-1),k<3?0x6a3228:base)
 }
 for(let x=-75;x<75;x+=2.5){
 const X=x+2.5
 for(const sign of sides){
 for(let k=0;k<6;k++){
 const color=k<3?0x6a3228:k===3?charcoal:base
 const a=at(x,k,sign),b=at(X,k,sign),c=at(X,k+1,sign),d=at(x,k+1,sign)
 const lerp=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u)
 const n=k===4?3:k===5?2:1
 for(let j=0;j<n;j++){
 const A=lerp(a,d,j/n),B=lerp(b,c,j/n),C=lerp(b,c,(j+1)/n),D=lerp(a,d,(j+1)/n)
 if(sign>0)panel(A,B,C,D,color);else panel(B,A,D,C,color)
 }
 }
 const y=height(x),Y=height(X),z=width(x)*sign,Z=width(X)*sign
 tag='rail '+x+' '+sign
 // Leave the internal frames visible through a breached outer plate.
 if(Math.abs(x)<62&&x%5===0){
 tag='rib '+x+' '+sign
 box(x,y*.49,z*.88,.18,y,.25,0x272420)
 box(x,y*.48,z*.88,.34,.17,.4,0x554539)
 tag='rail '+x+' '+sign
 }
 // Steel bulwarks wrap the raised ends.
 if(x<-57||x>=55){
 panel([x,y,z],[X,Y,Z],[X,Y+.99,Z],[x,y+.99,z],base)
 wire(x,y+1,z,X,Y+1,Z,.14,iron)
 for(let j=0;j<2;j++)box(x+j*1.1,y+.46,z,.46,.19,.15,charcoal)
 }
 wire(x,y-.22,z,X,Y-.22,Z,.17,escort?iron:0xc2a676)
 wire(x,y,z,x,y+1.18,z,.115,rail)
 for(const h of [.12,.66,1.18])wire(x,y+h,z,X,Y+h,Z,h===.12?.24:.088,rail)
 tag=''
 if(x>-65&&x<65&&(!tanker||Math.abs(x)>36)){
 const geo=new T.CylinderGeometry(.31,.31,.29,9).rotateX(pi/2)
 const pz=z*.997
 add(geo,x,Math.min(6.6,y-1),pz,0x0d1820)
 wire(x-.36,6.99,pz,x+.36,6.99,pz,.106,iron)
 }
 }
 for(let j=-4;j<4;j++){
 tag='deck '+x+' '+j
 panel([x,height(x),width(x)*j/4],[X,height(X),width(X)*j/4],[X,height(X),width(X)*(j+1)/4],[x,height(x),width(x)*(j+1)/4],deck)
 }
 tag=''
 panel(at(x,0,-1),at(X,0,-1),at(X,0,1),at(x,0,1),0x652e25)
 }
 function aerial(x,y,z,X,Y,Z,sag){
 const prior=tag;tag='aerial '+x+' '+X+' '+z+' '+y
 const point=u=>new T.Vector3(x+(X-x)*u,y+(Y-y)*u-4*sag*u*(1-u),z+(Z-z)*u)
 for(let j=0;j<10;j++){
 const a=point(j/10),b=point((j+1)/10)
 wire(a.x,a.y,a.z,b.x,b.y,b.z,.055,charcoal)
 }
 for(const u of [.08,.92]){
 const v=point(u)
 add(new T.SphereGeometry(.14,6,4),v.x,v.y,v.z,canvas)
 }
 tag=prior
 }
 // Stowed boats stay mechanically secured to the deck, including on a
 // separated tanker stern. The game evacuates swimmers, not launch crews.
 function boats(x,y,z){
 for(const sign of sides){
 tag='davit '+x+' '+sign
 const a=sign*z,foot=height(x),inside=sign*(z-1.6)
 const cradle=y-1.05
 for(const end of [-2.86,2.86]){
 const X=x+end
 box(X,(foot+cradle)/2,inside,.39,cradle-foot,.45,kind<6&&!escort?house:iron)
 wire(X,cradle,inside,X,cradle,a+sign*1.35,.35,iron)
 wire(X,cradle-2.1,inside,X,cradle,a+sign*1.19,.25,iron)
 for(const j of [-1,1])wire(X,cradle,a+j*.52,X,y-.26,a+j*1.22,.28,wood)
 // Gooseneck davit with paired lifting falls and pulley block.
 const post=inside-sign*.27
 wire(X,cradle,post,X,y+2.42,post,.31,house)
 wire(X,y+2.42,post,X,y+3.12,a-.55*sign,.29,house)
 wire(X,y+3.12,a-.55*sign,X,y+3.12,a,.25,house)
 wire(X,y+1.6,post,X,y+3.08,a-.36*sign,.115,iron)
 round(X,y+2.91,a,.18,.4,iron)
 for(const j of [-1,1])wire(X,y+2.8,a,X,y+.49,a+j*1.16,.086,charcoal)
 }
 tag='boat '+x+' '+sign
 // Flared clinker planking, sheer, contrasting rubbing strake and thwarts.
 const at=(u,side,k)=>{
 const w=1.38*Math.pow(Math.max(.001,1-u*u),.68)
 return [x+(3.8+.14*k)*u,y+.56*u*u+[-1.06,-.8,-.4,.03,.35,.52][k],a+side*w*[.07,.59,.87,.96,1,1.02][k]]
 }
 for(let j=0;j<20;j++){
 const u=j/10-1,v=(j+1)/10-1
 for(const side of sides)for(let k=0;k<5;k++)
 panel(at(u,side,k),at(v,side,k),at(v,side,k+1),at(u,side,k+1),[0x462e23,0x844125,0xaa572e,0xc57844,canvas][k])
 panel(at(u,-1,2),at(v,-1,2),at(v,1,2),at(u,1,2),0x493326)
 }
 for(let j=-3;j<=3;j++)box(x+j,.18+y,a,.34,.12,2.56*Math.pow(1-(j/4.5)**2,.68),wood)
 }
 tag=''
 }
 // Warship builders name their parts and rig stays through the same helpers.
 const stay=(x,h,ends)=>ends.forEach(e=>stays.get(kind).push([x,h,e,12.5,Math.sign(e||1)*3]))
 if(kind===6){
 buildCarrier({add,panel,boats,mark:name=>tag=name,height,width,paint:{iron,charcoal,glass,canvas,base,house,rail}})
 }else if(kind===7){
 buildBattleship({add,panel,boats,aerial,stay,mark:name=>tag=name,height,width,paint:{iron,charcoal,glass,canvas,base,house,rail}})
 }else if(kind===8){
 buildCruiser({add,panel,boats,aerial,stay,mark:name=>tag=name,height,width,paint:{iron,charcoal,glass,canvas,base,house,rail}})
 }else if(escort){
 buildDestroyer({add,panel,boats,aerial,stay,mark:name=>tag=name,height,width,fleet:kind===9,paint:{iron,charcoal,glass,canvas,base,house,rail}})
 }else{
 buildMerchant({kind,span:classes[kind].span,add,panel,boats,aerial,stays:stays.get(kind),mark:name=>tag=name,height,width,deck,paint:{iron,charcoal,glass,canvas,base,house,rail}})
 }
 tag=''
 // Recessed hawse pipes and stockless anchors follow the flare.
 for(const side of sides){
 const x=-64,y=height(x)-1.94,z=side*width(x/.995)
 const dir=new T.Vector3(-.32,0,side).normalize()
 const align=new T.Quaternion().setFromUnitVectors(up,dir)
 for(const [r,offset,c] of [[1.02,0,iron],[.79,.16,charcoal]]){
 add(new T.CylinderGeometry(r,r,.31,18).applyQuaternion(align),x,y,z+side*offset,c)
 }
 wire(x,y,z+side*.4,x+.92,y-2.37,z+side*.58,.41,iron)
 for(const end of [-1,1]){
 const X=x+.92+end*1.04,Z=z+side*(.58+.32*end)
 wire(x+.92,y-2.37,z+side*.58,X,y-1.89,Z,.4,iron)
 wire(X,y-1.89,Z,X-.18,y-1.19,Z,.47,iron)
 }
 }
 for(const sign of sides){
 for(const x of [-55,54]){
 const y=height(x),z=width(x)*sign*.63
 box(x,y+.16,z,2.4,.28,1.4,iron)
 for(let i of [-.63,.63]){
 round(x+i,y+.64,z,.32,1,iron)
 round(x+i,y+1.15,z,.42,.13,rail)
 }
 }
 }
 // Recessed hawse pipes, flukes, rubbing bars and draft marks.
 for(const side of sides){
 const x=-64,y=height(x)-1.94,z=side*width(x/.995)
 add(new T.TorusGeometry(.61,.125,6,16).rotateY(-side*.32),x,y,z+side*.36,rail)
 wire(x,y,z+side*.42,x+.3,y+.95,z+side*.34,.27,charcoal)
 for(const j of sides){
 const X=x+.92+j*1.04,Z=z+side*(.58+j*.32)
 wire(X,y-1.89,Z,X-.18,y-1.19,Z-side*.31,.31,charcoal)
 wire(X-.18,y-1.19,Z,X-.18,y-1.19,Z-side*.31,.28,iron)
 }
 for(const a of [-54,52])for(let n=0;n<11;n++){
 const y=1.1+n*.41
 box(a,y,side*(width(a/(.963+(y-1.05)*.032/4.95))*(.975+(y-1.05)*.025/4.95)+.025),n%2?.28:.58,.109,.13,canvas)
 }
 for(let x=-46;x<50;x+=8){
 const z=side*width(x)
 wire(x,height(x)-.27,z,x+.15,height(x)-1.04,z+.05*side,.19,iron)
 wire(x+.15,height(x)-1.04,z+.05*side,x+.34,height(x)-1.08,z+.29*side,.18,rail)
 }
 }
 tag='flag 68'
 // A carrier flies her ensign from the flight deck edge.
 const aft=kind===6?16:height(68),staff=kind===6?-10.9:0
 wire(68,aft,staff,70,aft+7,staff,.19,iron)
 for(let j=0;j<8;j++){
 const x=70+j*.49,y=aft+6.78-j*.095,z=staff+.36*Math.sin(j*.72)
 const Z=staff+.36*Math.sin((j+1)*.72)
 panel([x,y,z],[x+.49,y-.095,Z],[x+.49,y-2.1,Z],[x,y-2,z],j<2?canvas:0x9d372b)
 }
 tag=''
 // The propeller disc clears the tapered stern at every blade angle.
 const twins=liner||escort||kind>=6
 const post=twins?72:74
 const pivot=post-1,bladeStart=cursor
 const foil=new T.Shape()
 foil.moveTo(-1.66,2.95);foil.lineTo(1.13,2.95);foil.lineTo(1.68,-2.14)
 foil.quadraticCurveTo(1.68,-2.91,1,-2.91);foil.lineTo(-1.39,-2.91);foil.closePath()
 add(new T.ExtrudeGeometry(foil,{depth:.19,bevelSegments:3,bevelSize:.09,bevelThickness:.08}),post,-3.82,-.095,0x773023)
 for(const y of [-1.6,-3.7,-5.83]){
 round(post-1,y,0,.33,.31,iron)
 box(post+.12,y,0,2.12,.16,.395,0x582b24)
 }
 const bladeEnd=cursor
 // The upper end must intersect the raked transom even on single-screw hulls.
 add(new T.CylinderGeometry(.29,.26,11,16),pivot,-.69,0,iron)
 for(const z of twins?[-3.35,3.35]:[0]){
 const end=twins?69:71
 add(new T.CylinderGeometry(.24,.32,end-52,20).rotateZ(pi/2),(end+52)/2,-4.25,z,iron)
 add(new T.CylinderGeometry(.42,.39,.86,20).rotateZ(pi/2),end-1.07,-4.25,z,0x514b39)
 if(twins)box(end-2,-2.61,z,.72,3.4,.28,iron)
 }
 const driveEnd=cursor
 // Mooring gear, vents and raised ends.
 for(const x of [-61,61]){
 const y=height(x)
 round(x,y+.74,0,1.23,1.48,iron)
 for(const z of [-2,2]){
 round(x+2,y+.68,z,.44,1.36,rail);round(x+2,y+1.41,z,.59,.22,iron)
 }
 }
 for(const [color,points] of panels){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.computeVertexNormals();add(g,0,0,0,color,labels.get(color))
 }
 // Append the stern casting after the plates to preserve saved face indices.
 tag='sternframe'
 const horn=new T.Shape()
 horn.moveTo(-.47,-.39);horn.lineTo(.43,-.39);horn.lineTo(.43,4.35)
 horn.lineTo(-5.3,4.35);horn.lineTo(-5.3,.55);horn.lineTo(-1.5,.15);horn.closePath()
 add(new T.ExtrudeGeometry(horn,{depth:.82,bevelSegments:2,bevelSize:.08,bevelThickness:.06}),pivot,0,-.41,0x652e25)
 round(pivot,-.42,0,.54,.27,iron)
 round(pivot,-.61,0,.4,.14,0x514b39)
 for(let j=0;j<8;j++){
 const a=j*pi/4
 round(pivot+.47*Math.cos(a),-.56,.47*Math.sin(a),.045,.085,0x272925)
 }
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.8,side:T.DoubleSide})
 material.onBeforeCompile=shader=>{
 shader.vertexShader='varying vec3 steel;varying float deckFace;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsteel=position;deckFace=abs(normal.y);')
 shader.uniforms.patina??={value:.45}
 shader.uniforms.livery??={value:0}
 shader.fragmentShader='uniform float livery;\n'+shader.fragmentShader
 shader.fragmentShader='uniform float patina; varying vec3 steel;varying float deckFace;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 float detail=1.-smoothstep(.2,1.6,fwidth(steel.x));
 float plank=fract(steel.z*3.2);
 float deckMask=step(7.,steel.y)*step(.81,deckFace)*step(.02,diffuseColor.r-diffuseColor.b);
 diffuseColor.rgb*=1.-deckMask*detail*(.28*(1.-smoothstep(.0,.11,plank))+.09*sin(floor(steel.z*3.2)*47.));
 float runoff=sin(steel.x*3.46)+.41*sin(steel.x*15.3)+.33*sin(steel.x*.82);
 float scale=fract(sin(dot(floor(steel.xy*12.),vec2(31.3,9.97)))*4331.);
 float plate=fract(steel.x/5.+floor(steel.y/1.6)*.5);
 float seam=1.-smoothstep(.0,.065,min(plate,fract(steel.y/1.6)));
 float lower=1.-smoothstep(6.7,8.8,steel.y);
 diffuseColor.rgb*=1.+detail*(scale-.5)*.11-lower*(.19*seam*detail+.28*(1.-smoothstep(0.,3.,steel.y)));
 // Unequal replacement plates and raised rivets. Filter detail by projected size.
 vec2 plateUV=vec2(steel.x/4.7+.51*floor(steel.y/1.49),steel.y/1.49);
 float tint=fract(sin(dot(floor(plateUV),vec2(23.41,47.23)))*837.18);
 vec2 edges=min(fract(plateUV),1.-fract(plateUV))*vec2(4.7,1.49);
 float joint=min(edges.x,edges.y);
 float rivet=length(vec2(joint-.091,fract((edges.x<edges.y?steel.y:steel.x)*4.6)*.217-.108));
 float sidewall=lower*(1.-deckFace)*detail;
 diffuseColor.rgb*=1.+sidewall*((tint-.5)*.24+.32*exp(-abs(joint-.046)*64.)-.52*exp(-joint*70.)+.7*exp(-rivet*rivet*575.));
 float gutter=abs(fract(steel.x/2.5+.5)-.5);
 float rust=exp(-gutter*16.)*smoothstep(1.,6.6,steel.y)*(1.-smoothstep(6.5,6.8,steel.y));
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.18,.06,.021),rust*detail*(.17+.08*sin(steel.x*68.))*(.64+.44*cos(floor(steel.x/2.5+.5)*7.08)));
 float ledge=mod(steel.y-9.,3.5);
 diffuseColor.rgb*=1.-.39*smoothstep(2.45,3.43,ledge)*step(9.,steel.y)*step(.18,diffuseColor.r);
 float oxide=sin(patina*21.+steel.x*1.8+steel.y*.18)+.6*sin(steel.x*7.53+sin(steel.y*2.7))+.37*sin(steel.x*33.4+steel.y*.73);
 float drip=smoothstep(.72,1.55,sin(steel.x*4.6+patina*37.)+.65*sin(steel.x*9.4+steel.y*.18));
 diffuseColor.rgb*=1.+sidewall*(patina-.5)*.24;
 oxide+=drip*detail*(.4+patina)*smoothstep(1.,6.,steel.y);
 float salt=exp(-abs(steel.y-1.08+.16*oxide)*1.5);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.21,.069,.021),sidewall*smoothstep(.86,1.91,oxide)*(.24+.54*salt));
 diffuseColor.rgb+=vec3(.035,.043,.039)*salt*sidewall*(.35+.65*scale);
 float mineral=exp(-abs(steel.y-1.11)*4.)*(.54+.4*sin(11.*steel.x));
 diffuseColor.rgb+=vec3(.04,.039,.028)*mineral*detail;
 float soot=.5+.5*sin(steel.x*.62+sin(steel.x*.25)*.46+steel.y*.085);
 diffuseColor.rgb*=1.-lower*(.1*soot+.08*smoothstep(.81,1.,soot));
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.21,.084,.033),lower*detail*.52*smoothstep(.72,1.5,runoff)*smoothstep(1.,8.,steel.y));
 float wetBand=1.-smoothstep(.3,2.4,steel.y+.18*runoff);
 float rustLine=pow(max(0.,sin(steel.x*3.19+patina*11.)),12.)*detail*sidewall;
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.21,.083,.036),rustLine*.32*lower);
 diffuseColor.rgb*=1.-.19*wetBand;
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.045,.073,.042),.38*wetBand*(1.-smoothstep(-2.,-.3,steel.y))*(.6+.4*sin(steel.x*1.87+oxide)));
 if(livery>.5 && steel.y>1.3 && steel.y<16. && deckFace<.6){
 float stripe=fract(.035*steel.x+.022*steel.y+.18*abs(sin(.16*steel.x))+.35*patina);
 diffuseColor.rgb*=stripe<.24?vec3(.61,.74,.77):stripe<.48?vec3(1.18,1.14,1.05):vec3(1.);
 }
 diffuseColor.rgb*=1.-.21*sidewall*step(9.,steel.y)*smoothstep(2.64,3.49,ledge);
 `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
 roughnessFactor=clamp(roughnessFactor+.1*oxide*detail-.38*wetBand-.12*deckFace,.24,.94);
 // Dry decks scatter low sunlight. Planking is duller than painted steel.
 roughnessFactor=mix(roughnessFactor,.84,.8*step(.81,deckFace)*step(7.,steel.y));
 roughnessFactor=mix(roughnessFactor,.97,deckMask);
 `)
 }
 const ship=new T.Mesh(mergeGeometries(pieces),material)
 const xyz=ship.geometry.attributes.position,point=new T.Vector3(),ids=new Uint16Array(xyz.count/3)
 const mount=new Int8Array(xyz.count)
 ship.geometry.setAttribute('mount',new T.BufferAttribute(mount,1))
 const rudder=new Uint8Array(xyz.count)
 rudder.fill(1,bladeStart,bladeEnd)
 ship.geometry.setAttribute('rudder',new T.BufferAttribute(rudder,1))
 for(const section of sections){
 for(const [a,b] of section.runs){
 if(section.name.startsWith('mount '))mount.fill(Number(section.name.split(' ')[1]),a,b)
 if(section.name==='flag 68')mount.fill(100,a,b)
 ids.fill(section.id,a/3,b/3)
 for(let j=a;j<b;j++)section.bounds.expandByPoint(point.fromBufferAttribute(xyz,j))
 }
 section.center=section.bounds.getCenter(new T.Vector3())
 section.size=section.bounds.getSize(new T.Vector3())
 section.kind=section.name.split(' ')[0]
 const start=section.runs[0][0]
 if(start>=bladeStart&&start<driveEnd)section.kind=start<bladeEnd?'rudder':'sternframe'
 }
 layouts.set(kind,{sections,ids,geometry:ship.geometry})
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
 // Fit a plane to the water under nine tapered hull sections. Include
 // centreline samples so a narrow ridge between the rails contributes.
 const sub=s.type===undefined
 const l=sub?31:span*64,w=sub?3.15:span*classes[s.type].beam*.94
 let weight=0,height=0,moment=0,heel=0,longArm=0,crossArm=0
 for(let j=-4;j<=4;j++){
 const u=j/4,along=u*l
 const beam=w*(1-(sub?.56:.66)*Math.abs(u)**3)
 const star=read(along,beam),port=read(along,-beam)
 const level=(star+port+4*read(along,0))/6
 weight+=beam
 height+=level*beam
 moment+=level*beam*along
 longArm+=beam*along*along
 heel+=(star-port)*beam*beam
 crossArm+=2*beam**3
 }
 return {rise:height/weight,pitch:Math.atan2(-moment,longArm),roll:Math.atan2(heel,crossArm)}
}

type Motion={rise:number,pitch:number,roll:number}
type Ride={mean?:number,time:number,pose:Motion,velocity:Motion}
// Exact critically damped response for a constant target over one frame.
// Each vessel carries its own momentum. Reset on a new patrol or a long gap.
export function settleHull(last:Ride|undefined,target:Motion,time:number,span:number):Ride{
 const dt=last?time-last.time:0
 if(!last||dt<0||dt>1.5)return {time,mean:target.rise,pose:{...target},velocity:{rise:0,pitch:0,roll:0}}
 const {pose,velocity}=last
 const inertia=Math.sqrt(span/.61)
 for(const axis of ['rise','pitch','roll'] as const){
 // The waterplane responds quickly to passing crests, but part of the
 // supported displacement follows a slower mean level. Integrate both
 // exponential terms exactly to keep the result frame-rate independent.
 const rate=(axis==='rise'?2.18:axis==='pitch'?1.36:1.04)/inertia
 const slow=.2/inertia
 const bias=axis==='rise'?.30*((last.mean??target.rise)-target.rise):0
 const offset=bias*(rate/(rate-slow))**2
 const meanDecay=Math.exp(-slow*dt)
 const decay=Math.exp(-rate*dt),error=pose[axis]-target[axis]-offset
 const impulse=velocity[axis]+slow*offset+rate*error
 pose[axis]=target[axis]+(error+impulse*dt)*decay+offset*meanDecay
 velocity[axis]=(velocity[axis]-rate*impulse*dt+slow*offset)*decay-slow*offset*meanDecay
 if(axis==='rise')last.mean=target.rise+((last.mean??target.rise)-target.rise)*meanDecay
 }
 last.time=time
 return last
}

// A separate studio light rig lets the player examine the same mesh at any hour.
let studio:T.WebGLRenderer
let closeStudio:()=>void
export function inspectFleet(host:HTMLElement,initial:number,titles:string[]){
 closeStudio?.()
 if(!studio)studio=new T.WebGLRenderer({antialias:true,alpha:true})
 const canvas=studio.domElement
 host.prepend(canvas)
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(26,2,1,1000)
 const key=new T.DirectionalLight(0xffe6c1,2.4),back=new T.DirectionalLight(0xa6cfff,1.3)
 studio.shadowMap.enabled=true;studio.shadowMap.type=T.PCFShadowMap
 key.castShadow=true;key.shadow.mapSize.set(1536,1536)
 Object.assign(key.shadow.camera,{left:-90,right:90,top:90,bottom:-90,near:1,far:300})
 key.shadow.camera.updateProjectionMatrix();key.shadow.normalBias=.06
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
 const r=Math.max(146,375/camera.aspect)/zoom
 camera.position.set(Math.sin(angle)*r*Math.cos(rise),14+r*Math.sin(rise),Math.cos(angle)*r*Math.cos(rise))
 camera.lookAt(0,14,0);camera.updateProjectionMatrix()
 studio.render(scene,camera)
 }
 const show=(i:number)=>{
 if(mesh)scene.remove(mesh)
 mesh=shipModel(i);mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh)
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
 const dialog=host.closest('dialog')
 closeStudio=()=>{
 spin=false;window.removeEventListener('resize',resize)
 dialog.removeEventListener('close',closeStudio)
 closeStudio=undefined
 }
 dialog.addEventListener('close',closeStudio)
 show(initial)
 return show
}

// Retain the painted hull and superstructure at long range. Omit small fittings.
const distant=new Map<number,T.BufferGeometry>()
export function distantHull(kind){
 if(!distant.has(kind)){
 const src=shipModel(kind).geometry,xyz=src.attributes.position
 const indices=[]
 for(let i=0;i<xyz.count;i+=3){
 const a=new T.Vector3().fromBufferAttribute(xyz,i)
 const b=new T.Vector3().fromBufferAttribute(xyz,i+1).sub(a)
 const c=new T.Vector3().fromBufferAttribute(xyz,i+2).sub(a)
 if(b.cross(c).lengthSq()>.15)indices.push(i,i+1,i+2)
 }
 const geo=new T.BufferGeometry()
 for(const name in src.attributes)geo.setAttribute(name,src.attributes[name])
 geo.setIndex(indices);distant.set(kind,geo)
 }
 return distant.get(kind)
}
