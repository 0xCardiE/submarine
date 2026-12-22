import {classes} from './ships'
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
 const fittings=[]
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
 const cargo=kind===0,coaster=kind===4,liberty=kind===5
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
 function gallery(x,y,w,d,h=3.45){
 const prior=tag;tag='house '+x+' '+y
 box(x,y+h*.5,0,w,h,d,house)
 box(x,y+h-.29,0,w+.18,.42,d+.17,rail)
 box(x,y+h,0,w+1,.32,d+1,iron)
 box(x,y+h+.18,0,w+.92,.13,d+.92,deck)
 for(const sign of sides){
 for(let a=-w/2+1.2;a<w/2-.6;a+=2.1){
 const z=sign*(d/2+.035)
 box(x+a,y+h*.59,z,1.49,h*.41,.12,iron)
 box(x+a,y+h*.59,z+sign*.063,1.21,h*.32,.066,glass)
 box(x+a,y+h*.684,z+sign*.1,1.2,.19,.035,0x54737c)
 if(a<-w/2+1.5||a>w/2-3)box(x+a-.88,y+h*.5,z+sign*.32,.13,h,.15,house)
 if(Math.round(a*10)%3===0)box(x+a,y+h*.59,z+sign*.129,.075,h*.36,.08,rail)
 box(x+a,y+h*.42,z+sign*.14,1.52,.083,.32,iron)
 box(x+a,y+h*.82,sign*(d/2+.12),1.58,.12,.27,rail)
 }
 for(let a=-d/2+1;a<d/2-.5;a+=1.84)box(x+sign*w/2,y+h*.59,a,.18,h*.37,1.27,glass)
 for(let a=-w/2;a<=w/2;a+=2)box(x+a,y+h+.78,sign*(d/2+.38),.09,1.24,.09,rail)
 for(const u of [.8,1.38])box(x,y+h+u,sign*(d/2+.38),w+.7,.085,.085,rail)
 }
 tag=prior
 }
 function stack(x,top,r,c){
 const prior=tag;tag='funnel '+x
 const foot=liner?23:escort?12.5:tanker?17.5:15
 round(x,foot+.55,0,r+1.12,1.3,iron)
 round(x,(top+foot)/2,0,r,top-foot,c,r*.93)
 round(x,top-1,0,r*.98,2.4,charcoal)
 round(x,top+.24,0,r*1.03,.22,iron)
 round(x,top+.4,0,r*.82,.13,0x101514)
 if(!escort&&!liberty&&kind<6){
 round(x,top-4.9,0,r*.991,2.4,cargo?0xac4928:0x67332b)
 for(const h of [3.8,6])round(x,top-h,0,r,.28,canvas)
 }
 fittings.push(()=>{
 tag='funnel '+x
 for(const d of [-.36,.36])for(let h=foot+1;h<top;h+=2.4)
 wire(x+r*.86,h,d,x+r+.22,h,d,.1,iron)
 })
 for(const z of [-.36,.36])wire(x+r+.22,foot, z,x+r+.22,top,z,.1,iron)
 for(let y=foot;y<top;y+=.58)wire(x+r+.22,y,-.4,x+r+.22,y,.4,.077,iron)
 for(let i=0;i<3;i++)round(x,top-3-i*2.7,0,r*.99,.28,iron)
 for(const side of sides){
 wire(x,top-2,side*r,x+5,foot,side*5,.11)
 round(x+1,top-6,side*(r+.18),.24,13,iron)
 }
 tag=prior
 }
 function aerial(x,y,z,X,Y,Z,sag){
 const point=u=>new T.Vector3(x+(X-x)*u,y+(Y-y)*u-4*sag*u*(1-u),z+(Z-z)*u)
 for(let j=0;j<10;j++){
 const a=point(j/10),b=point((j+1)/10)
 wire(a.x,a.y,a.z,b.x,b.y,b.z,.055,charcoal)
 }
 for(const u of [.08,.92]){
 const v=point(u)
 add(new T.SphereGeometry(.14,6,4),v.x,v.y,v.z,canvas)
 }
 }
 function mast(x,h,y=9){
 const prior=tag;tag='mast '+x
 const c=escort?iron:0x968363
 round(x,(h+y)/2,0,.68,h-y,c,.19)
 for(const k of [h-7,h-3])wire(x,k,-5,x,k,5,.25,c)
 round(x,h-9,0,1.18,.97,rail)
 // Append detail after existing faces so older damage anchors remain valid.
 fittings.push(()=>{
 tag='mast '+x
 round(x,h-8.52,0,1.36,.15,iron)
 for(let j=y+.5;j<h-9;j+=.55)box(x+.6,j,0,.13,.09,.78,rail)
 for(const sign of sides){
 aerial(x,h-3,sign*4.85,x,h-10,sign*1.1,.19)
 aerial(x,h-7,sign*4.9,x+5,y,sign*3.1,.53)
 wire(x+.6,y,.38*sign,x+.6,h-9,.38*sign,.072,iron)
 }
 })
 for(const sign of sides){
 const end=x+sign*(x>45?10:16)
 stays.get(kind).push([x,h-2,end,height(end),sign*Math.min(6,width(end)*.82)])
 wire(x,h-3,sign*5,x,h,0)
 wire(x,h-7,sign*5,x,h-3,sign*5)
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
 box(X,(foot+cradle)/2,inside,.39,cradle-foot,.45,iron)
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
 if(kind===6){
 // Hangar, overhanging flight deck and offset island.
 gallery(0,9,112,16,5.6)
 for(const x of [-65,-59,59,65])for(const z of [-3,3])
 wire(x,height(x),z,x,15,z*2,.68,rail)
 tag='house 0 15'
 box(0,15.2,0,149,1.5,23,base)
 box(0,15.97,0,148,.06,22.7,0x806e54)
 for(const z of [-10.8,10.8])box(0,16.04,z,147,.07,.27,canvas)
 for(let x=-70;x<=70;x+=6)box(x,16.04,0,3,.07,.29,canvas)
 for(const x of [-39,36]){
 box(x,16.06,0,11,.12,12,iron)
 box(x,16.14,0,10.6,.06,11.6,0x786952)
 }
 for(let x=48;x<67;x+=3)box(x,16.09,0,.14,.12,20,charcoal)
 tag='house -5 16'
 box(-3,18.3,-10,19,4.6,4,house)
 box(-5,21,-10,12,1.6,4,house)
 box(-5,22,-10,12.1,.64,4.1,charcoal)
 box(-5,22.5,-10,13,.4,5,rail)
 tag='mast -5'
 wire(-5,22,-10,-5,35,-10,.38)
 for(const h of [28,32])box(-5,h,-10,.26,.28,7,iron)
 tag='funnel 4'
 round(4,23,-10,1.9,7,base);round(4,27,-10,1.96,1,charcoal)
 for(const [x,z] of [[-60,5],[-49,5],[16,5],[26,5],[16,-5],[26,-5]]){
 tag='airframe '+x+' '+z
 const paint=0x516367
 add(new T.SphereGeometry(1,12,8).scale(4,.69,.66),x,17.22,z,paint)
 box(x-.6,17,z,2,.22,9.2,paint)
 box(x+3,17.4,z,1,.16,3.8,paint)
 box(x+3,18,z,1.25,1.6,.18,paint)
 add(new T.SphereGeometry(.65,8,6).scale(1.7,1,.83),x,17.74,z,0x263e48)
 wire(x-3.95,16.3,z-.5,x-3.95,18.2,z+.5,.14,charcoal)
 for(const side of sides){
 round(x-.6,17.12,z+side*3.4,.48,.05,canvas)
 box(x-1,16.5,z+side,.38,1,.23,iron)
 }
 }
 tag=''
 }else if(kind===7||kind===8){
 const heavy=kind===7
 // Armoured casemate with an angled face and recessed scuttles.
 tag='house 0 9'
 const armoured=heavy?8.5:6.5
 for(const [x,y,length,b] of [[0,9,58,armoured],[-1,12.5,44,5.5],[-16,16,13,5]]){
 const plan=new T.Shape(),l=length/2
 plan.moveTo(-l,-b*.57);plan.lineTo(-l+2,-b);plan.lineTo(l-2,-b);plan.lineTo(l,-b*.55)
 plan.lineTo(l,b*.55);plan.lineTo(l-2,b);plan.lineTo(-l+2,b);plan.lineTo(-l,b*.57);plan.closePath()
 add(new T.ExtrudeGeometry(plan,{depth:3.34,bevelSegments:1,bevelSize:.08,bevelThickness:.08}).rotateX(-pi/2),x,y+.08,0,house)
 for(const sign of sides){
 wire(x-l+2,y+3.46,b*sign,x+l-2,y+3.46,b*sign,.22,iron)
 for(let k=-l+3;k<l-2;k+=3.4){
 add(new T.CylinderGeometry(.28,.28,.18,10).rotateX(pi/2),x+k,y+2,sign*(b+.07),iron)
 add(new T.CylinderGeometry(.21,.21,.21,10).rotateX(pi/2),x+k,y+2,sign*(b+.08),charcoal)
 }
 }
 }
 tag=''
 round(-17,25.9,0,3.8,5.8,base,3.22)
 round(-17,28.92,0,3.55,.45,iron)
 box(-17,29.8,0,3.7,1.4,8.9,house)
 for(const side of sides)box(-17,29.8,side*4.5,2.1,1.77,.91,base)
 gallery(-16,19.5,13,heavy?15:12)
 if(heavy)gallery(-16,23,9,9)
 mast(-13,heavy?37:33,heavy?26:23)
 mast(26,28,12)
 aerial(-13,heavy?36:32,0,26,27,0,1.4)
 aerial(26,25,0,68,height(68)+6,0,.75)
 for(const sign of sides){
 aerial(-13,heavy?34:30,sign*4.9,26,25,sign*4.9,1.75)
 aerial(-13,heavy?36:32,0,-59,11,sign*3,.86)
 // Bridge screens, braces and signal lamps.
 for(const [x,y,z] of [[-16,23,heavy?7.88:6.38],[-16,19.5,5.38],[0,12.5,heavy?8.88:6.88]]){
 for(let j=-6;j<6;j++)box(x+j+.5,y+.81,sign*(z+.11+.056*Math.sin(2.4*j)),1.016,1.04,.09,j%2?0xb7ac94:0xc2b8a1)
 for(const dx of [-5,0,5])wire(x+dx,y-2,sign*(z-2.6),x+dx,y,sign*z,.19,iron)
 }
 for(const x of [-21,20]){
 const z=sign*5.15
 round(x,16.9,z,.32,1.85,rail)
 add(new T.CylinderGeometry(.8,.73,1.3,12).rotateX(pi/2),x,18,z,base)
 add(new T.CylinderGeometry(.64,.64,.06,12).rotateX(pi/2),x,18,z+sign*.68,0x95afb2)
 }
 }
 tag='mast -13'
 for(let j=-4;j<=4;j++)box(-13,heavy?32:28,j*.6,.11,2,.07,iron)
 for(const y of [-1,0,1])box(-13,(heavy?32:28)+y,0,.12,.08,5,iron)
 tag=''

 stack(heavy?8:5,26,heavy?3.7:2.55,base)
 if(!heavy)stack(19,26,2.55,base)
 for(const x of [-49,-34,34,49]){
 tag='mount '+x
 const h=Math.abs(x)===34?15:10,r=heavy?4.7:4
 round(x,(h+9)/2,0,r,h-8,rail)
 for(const offset of [0,.38])round(x,h-offset,0,r+.18,.13,iron)
 const dir=Math.sign(x)
 add(new T.CylinderGeometry(r*.94,r*1.19,3.8,8,1,false,pi/8).scale(1.09,1,1),x,h+2,0,house)
 round(x,h+4.12,0,1.23,.52,rail)
 round(x,h+4.45,0,1,.16,house)
 box(x-dir*1.65,h+3.78,0,1.36,.86,r*2.35,base)
 for(const side of sides){
 box(x-dir*1.65,h+3.83,side*r*1.16,1.59,1.1,.74,house)
 box(x-dir*.89,h+3.87,side*r*1.16,.19,.32,.49,glass)
 }
 for(const z of heavy?[-2,0,2]:[-1.3,1.3]){
 const barrel=(start,end,r1,r2,c)=>{
 const mid=(start+end)/2
 add(new T.CylinderGeometry(r2,r1,(end-start)*1.005,14).rotateZ(-dir*(pi/2-.1)),x+dir*mid,h+2+.1*mid,z,c)
 }
 barrel(2,6,.99,.61,0x786e5d)
 for(let j=0;j<5;j++)barrel(4+j*.38,4.14+j*.38,.86-j*.052,.83-j*.052,0x958975)
 barrel(5.9,9,.57,.45,base);barrel(9,15,.41,.32,house)
 barrel(8.7,9.1,.5,.5,rail);barrel(14.55,15,.38,.38,iron)
 barrel(15,15.04,.26,.26,0x080c10)
 }
 }
 tag=''
 for(const side of sides)for(const x of [-23,-5,14,23]){
 const z=side*(heavy?7:5.8)
 round(x,13.4,z,1.6,2,house)
 wire(x,14,z,x+2,15,z+side*4,.31,iron)
 }
 }else if(liner){
 // Recessed promenade with an open colonnade below the boat deck.
 for(let k=0;k<4;k++)gallery(k*1.6,9+k*3.5,102-k*10,k===2?10:16-k)
 for(const side of sides){
 box(3,19.5,side*6.6,82,.31,3.8,house)
 box(3,16,side*7.4,83,.51,2.1,house)
 for(let x=-37;x<=43;x+=3.2)box(x,17.75,side*8.15,.24,3.5,.23,house)
 for(let x=-46;x<46;x+=3)box(x,9.33,side*8.6,2.7,.32,.11,wood)
 for(const x of [-23,-4,4,23]){
 round(x,24.6,side*4,.76,3.5,canvas)
 round(x,26.4,side*4,1.14,.36,iron)
 }
 }
 box(2,23.51,0,10,1.62,6,house)
 for(let j=-4;j<=8;j++)box(j,24.42,0,.76,.19,4.59,glass)
 gallery(-29,23,13,14)
 for(const x of [-14,14])stack(x,38,3.65,0xac652b)
 for(const x of [-32,-20,-8,6,18,30])boats(x,22,8.85)
 for(const x of [-53,50])mast(x,36)
 wire(-53,36,0,50,36,0)
 }else if(tanker){
 gallery(46,7,24,15);gallery(47,10.5,22,14);gallery(48,14,18,12);stack(51,30,3.3,0x924335)
 gallery(-14,7,13,14);gallery(-14,10.5,11,13);gallery(-15,14,10,16)
 boats(42,17,8.64);mast(-14,32,17);mast(39,31,16);mast(-53,23,8)
 for(let x=-50;x<34;x+=7){
 for(const z of [-5,5]){round(x,7.44,z,1.48,.9,iron);round(x,8.05,z,1.27,.35,deck)}
 box(x,8.54,0,.42,3.1,3.15,iron)
 }
 // Exposed pipes, flange collars, manifold wheels and loading posts.
 for(const side of sides){
 for(let x=-50;x<34;x+=5){
 box(x,10.76,side*1.4,.09,1.36,.1,iron)
 for(const z of [2,3])add(new T.CylinderGeometry(.51,.51,.22,10).rotateZ(pi/2),x,8,side*z,iron)
 }
 for(const x of [6,9,12]){
 box(x,7.53,side*6,1.76,1,6,iron)
 add(new T.CylinderGeometry(.47,.47,6.6,12).rotateX(pi/2),x,8.35,side*6.35,rail)
 round(x,9.01,side*6,.19,1.35,iron)
 add(new T.TorusGeometry(.61,.095,5,14).rotateX(pi/2),x,9.73,side*6,0xb64a29)
 }
 tag='derrick 2 '+side
 round(2,14.61,side*4.3,.39,15.2,canvas)
 wire(2,11,side*4.3,17,17.6,side*6,.42,canvas)
 wire(2,22,side*4.3,17,17.6,side*6)
 wire(17,17.6,side*6,17,8,side*6)
 wire(2,22,side*4.3,-14,29,0)
 tag=''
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
 if(kind===9){
 box(25,11,0,7,4,7,base)
 stack(25,25,2.45,base)
 round(-37,12,0,3,6,rail)
 box(-37,16,0,5,3,6,house)
 for(const z of [-.8,.8])wire(-37,16,z,-47,17,z,.4,iron)
 for(let j=-2;j<=2;j++)wire(34,13,j,42,13.5,j,.72,iron)
 }else boats(19,15,8.3)
 for(const z of [-5,5]){
 for(let x of [-38,-33,34,48])round(x,10.2,z,.86,2.4,rail)
 wire(-9,38,0,-49,10,z,.12)
 wire(-9,39,0,42,12,z,.13)
 }
 for(const x of [-52,58]){round(x,10.54,0,3.1,2.65,rail);round(x,11.94,0,3.34,.23,iron)}
 // Rangefinder, lattice platform and shielded bow and stern mounts.
 round(-21,25.9,0,1.6,2.1,iron)
 box(-21,27,0,2.64,1.22,7,house)
 for(const side of sides){
 box(-21,27,side*3.6,1.8,1.48,.69,iron)
 wire(-9,33,0,-12,24,side*4,.33,house)
 for(let j=0;j<4;j++)wire(-9,31+j*1.5,side*2,-9,32.5+j*1.5,side*4,.09,iron)
 }
 for(const x of [-52,58]){
 tag='mount '+x
 const sign=Math.sign(x)
 add(new T.CylinderGeometry(2.07,2.94,3.07,8),x,13.54,0,house)
 for(const z of [-.7,.7]){
 wire(x,13.81,z,x+sign*9,15.12,z,.36,iron)
 wire(x,13.81,z,x+sign*4,14.39,z,.67,rail)
 }
 }
 tag=''
 box(-25,24.7,0,2,2,4,iron)
 for(let x=28;x<52;x+=9){box(x,10.5,0,7,3,10,rail);box(x,12.1,0,7,.28,10,iron)}
 }else if(coaster||liberty){
 // The coaster carries both holds forward of the aft house. The Liberty
 // has three holds forward and two abaft the machinery island.
 const holds=coaster?[[-34,28],[3,29]]:[[-52,11],[-32,15],[-16,13],[25,14],[46,13]]
 for(const [x,w] of holds){
 tag='hatch '+x
 const d=coaster?13:10
 box(x,9.83,0,w,1.76,d,iron)
 box(x,10.85,0,w+.36,.34,d+.24,coaster?0x796c4b:0x696b58)
 for(let j=1;j<w;j+=2.6){
 box(x-w/2+j,11.06,0,.22,.11,d+.38,0x413b30)
 for(const side of sides)box(x-w/2+j,10.21,side*(d/2+.11),.26,1.18,.24,rail)
 }
 }
 tag=''
 if(coaster){
 gallery(38,9,29,17,4.8);gallery(33,14,16,15,4.4)
 gallery(30,18.6,11,17,4.2)
 stack(47,26,3.35,0x263839);boats(45,16,9)
 mast(-15,36);mast(33,30,23)
 wire(-15,36,0,33,30,0)
 for(const side of sides){
 tag='derrick -15 '+side
 wire(-15,14,0,-15+side*23,22,side*3,.83,wood)
 wire(-15,31,0,-15+side*23,22,side*3,.16)
 wire(-15+side*23,22,side*3,-15+side*23,11,side*3,.12)
 tag=''
 box(-15,10.52,side*4,5,3,3,iron)
 round(-15,12.41,side*4,1.1,1.16,wood)
 for(const x of [25,31,36])wire(x,14,side*7.5,x,18.45,side*9.3,.28,iron)
 box(30,18.52,side*8.6,13,.4,2,wood)
 }
 }else{
 gallery(4,9,22,15);gallery(3,12.5,20,14);gallery(1,16,16,12)
 gallery(-3,19.5,9,15)
 boats(10,17,8.82);stack(8,30,2.38,0x626f70)
 for(const x of [-43,-8,36]){
 tag='mast '+x
 const top=x===-8?40:35
 round(x,10.8,0,1.5,3.6,iron)
 round(x,(top+12)/2,0,.78,top-12,house,.4)
 wire(x,top-5,-5,x,top-5,5,.31,house)
 for(const side of sides){
 tag='derrick '+x+' '+side
 const end=x+(x===-8?-1:side)*(x===-8?19:11)
 const z=side*3.8
 wire(x,13,0,end,21,z,.54,house)
 wire(x,top-6,0,end,21,z,.13)
 wire(end,21,z,end,11,z,.091)
 wire(x,top-5,side*5,x,top,0)
 wire(x,top-8,0,x+side*6,9,side*6)
 tag=''
 round(x,10.22,z,1.28,2.44,iron)
 round(x,11.55,z,.91,.44,rail)
 round(end,20.77,z,.41,.88,iron)
 }
 }
 wire(-43,35,0,-8,40,0);wire(-8,40,0,36,35,0)
 for(const x of [-63,60]){
 round(x,11.51,0,3.31,3.1,rail)
 round(x,13.07,0,4,.39,iron)
 round(x,13.65,0,3.92,.86,house)
 round(x,14.11,0,3.65,.085,iron)
 }
 }
 }else{
 gallery(2,9,30,15);gallery(2,12.5,23,14);gallery(-3,16,14,13);gallery(-5,19.5,11,12)
 stack(10,31,2.76,0xb18751);boats(9,17,8.82)
 // Projecting bridge wings, engine casing and paired cowl ventilators.
 box(-6,19.56,0,10,.45,20,iron)
 box(12,15.82,0,10,2.7,9,house)
 for(const side of sides){
 const z=side*9.8
 box(-6,20.36,z,10,1.29,.21,house)
 box(-6,21.04,z,10,.12,.32,wood)
 box(-10.9,20.36,side*8,.23,1.29,4,house)
 for(const a of [-10,-7,-4,-1.5])wire(a,16,side*6.33,a,19.48,z,.24,iron)
 round(-9,21.27,side*9,.29,.69,side<0?0xab3421:0x247153)
 for(const a of [5.8,14.4]){
 round(a,19,side*3.4,.74,4.2,0xbcaa86)
 add(new T.SphereGeometry(.83,10,6),a,21,side*3.4,0xbcaa86)
 add(new T.CylinderGeometry(.76,1.09,1.4,14).rotateZ(-pi/2),a-.66,21,side*3.4,0xbcaa86)
 add(new T.CylinderGeometry(.91,.91,.06,14).rotateZ(pi/2),a-1.38,21,side*3.4,0x502e24)
 }
 for(let a=8;a<14;a+=.56)box(a,17.26,side*1.65,.42,.26,2.3,iron)
 }
 for(const x of [-48,-28,26,47]){
 tag='hatch '+x
 box(x,9.78,0,13,1.56,11,iron);box(x,10.59,0,12.7,.23,10.8,0x655f46)
 for(let a=-5;a<=5;a+=2.5){
 box(x+a,10.75,0,.21,.17,10.8,0x312f25)
 for(const side of sides)box(x+a,10.18,side*5.55,.29,.85,.28,0xb29b72)
 }
 }
 tag=''
 for(const x of [-39,36]){
 mast(x,39)
 box(x,10.35,0,4.9,2.7,13,house)
 box(x,11.72,0,5.3,.24,13.4,iron)
 for(const side of sides){
 for(let j=0;j<8;j++)box(x-1.79+.51*j,10.43,side*6.51,.25,1.42,.09,charcoal)
 round(x,13.9,side*5.73,.45,4.4,canvas)
 round(x,16.12,side*5.73,.7,.33,iron)
 for(let k=0;k<8;k++)wire(x,19+k*1.8,0,x,20+k*1.8,side*(3.7-k*.39),.055,iron)
 wire(x,19,side*4,x,34,0,.095,iron)
 }
 for(let k=0;k<27;k++)wire(x-.54,12+k*.65,-.42,x-.54,12+k*.65,.42,.08,iron)
 for(const z of [-2,2])for(const end of [-1,1]){
 const X=x+end*17
 const drum=x+end*1.58
 box(drum,12.23,z,.99,.96,2.1,iron)
 add(new T.CylinderGeometry(.51,.51,1.6,10).rotateX(pi/2),drum,12.87,z,wood)
 for(const off of [-.82,.82])add(new T.CylinderGeometry(.68,.68,.15,12).rotateX(pi/2),drum,12.87,z+off,iron)
 tag='derrick '+x+' '+z+' '+end
 wire(x,13,z,X,24,z*2,.47,0xb38b4e)
 wire(drum,13,z,X,24.55,z*2,.099,iron)
 wire(x,30,0,X,24.55,z*2,.072,iron)
 wire(X,24,z*2,X-end*5,9,Math.sign(z)*7,.081)
 round(X,23.86,z*2,.41,1.18,iron)
 round(X,11.66,z*2,.22,.85,0xb4863f)
 wire(x,34,z*.2,X,24,z*2,.14)
 wire(X,24,z*2,X,11,z*2,.09)
 tag=''
 }
 }
 mast(-4,33,23);wire(-39,39,0,36,39,0)
 }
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
 // Ladders, davits, signal pennants and the aft steering gear.
 const stairs=(x,y,z,levels)=>{
 for(let j=0;j<levels;j++){
 const foot=y+j*3.5
 fittings.push(()=>{
 tag='stairs '+x+' '+z
 for(const d of [-.54,.54])for(const f of [0,.5,1])
 wire(x+2.7*f,foot+3.5*f,z+d,x+2.7*f,foot+3.5*f+.93,z+d,.095,rail)
 box(x+2.94,foot+3.5,z,.74,.12,1.22,house)
 })
 for(const d of [-.54,.54]){
 wire(x,foot,z+d,x+2.7,foot+3.5,z+d,.14,iron)
 wire(x,foot+.93,z+d,x+2.7,foot+4.43,z+d,.09,rail)
 }
 for(let k=0;k<11;k++)box(x+k*.25,foot+.09+k*.25*3.5/2.7,z,.32,.11,1.16,house)
 }
 }
 for(const sign of sides){
 if(liner)stairs(-55,9,sign*4,1)
 if(escort)stairs(21,9,sign*5,1)
 if(coaster)stairs(20.8,9,sign*6,1)
 if(liberty)stairs(-9.7,9,sign*6,1)
 if(cargo)stairs(-16,9,sign*5,1)
 if(tanker)stairs(31,7,sign*5,1)
 for(const x of [-55,54]){
 const y=height(x),z=width(x)*sign*.63
 box(x,y+.16,z,2.4,.28,1.4,iron)
 for(let i of [-.63,.63]){
 round(x+i,y+.64,z,.32,1,iron)
 round(x+i,y+1.15,z,.42,.13,rail)
 }
 }
 for(const x of (coaster?[30,39]:liberty?[-4,3]:escort?[31,41]:tanker?[-20,36]:liner?[-44,44]:[-8,2])){
 const yy=escort?11:tanker?10:liner?13:12
 const z=sign*(coaster?8.66:escort?5.25:tanker?7.62:liner?8.12:7.65)
 fittings.push(()=>{
 tag='rack '+x+' '+sign
 for(const d of [-.38,.38])wire(x+d,height(x)-.1,z-sign*.23,x+d,yy+.48,z-sign*.13,.09,iron)
 wire(x-.43,yy+.45,z-sign*.13,x+.43,yy+.45,z-sign*.13,.12,rail)
 })
 const ring=new T.TorusGeometry(.61,.15,6,20)
 add(ring,x,yy,z,0xc86b37)
 for(let off of [-.6,.6])box(x,yy+off,z,.22,.35,.32,canvas)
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
 const aft=height(68)
 wire(68,aft,0,70,aft+7,0,.19,iron)
 for(let j=0;j<8;j++){
 const x=70+j*.49,y=aft+6.78-j*.095,z=.36*Math.sin(j*.72)
 const Z=.36*Math.sin((j+1)*.72)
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
 for(const sign of sides)for(const x of (coaster?[39,51]:liberty?[4,11]:tanker?[38,53]:liner?[-44,42]:[-11,14])){
 const y=coaster?14:tanker?17:liner?20:escort?13:13
 round(x,y+1,sign*5,.7,4.7,house)
 add(new T.CylinderGeometry(1.05,.64,1.78,10).rotateZ(pi/2),x-.39,y+3.21,sign*5,house)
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
 for(const build of fittings)build()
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
