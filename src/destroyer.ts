import * as T from 'three'
import {capitalShip} from './capital'

// Destroyer upperworks. The fleet destroyer adds a raised gun at each end, a
// second funnel and quintuple tubes to the common narrow bridge. Bow at -x.
const pi=Math.PI,sides=[-1,1],plating=0x59666a
export function buildDestroyer({add,panel,boats,aerial,stay,mark,height,width,paint,fleet}){
 const kit=capitalShip({add,panel,mark,height,width,paint,floor:plating,rise:1.25})
 const {box,round,wire,guard,ladder,windows,scuttles,door,raft,steel,yellow,rope}=kit
 const {small,prism,mirror,platform,storey,signals,uptake,foredeck}=kit
 const {iron,charcoal,glass,canvas,base,house,rail}=paint
 const red=0x9c3a2b,brass=0xa98b4d,shell=0x4c5550

 // Dual-purpose gun in a splinter shield, open at the back.
 function shield(x,foot,h){
 mark('mount '+x)
 const dir=Math.sign(x),axis=h+2.6
 const at=(u,y,v)=>[x+dir*u,y,v]
 const put=(u,y,v,w,hh,d,c)=>box(x+dir*u,y,v,w,hh,d,c)
 round(x,(foot+h)/2,0,2.5,h-foot,steel,2.35,24);round(x,h+.02,0,2.65,.16,iron,2.65,24)
 const plan=[[-1.7,2.15],[1.2,2.15],[2.3,1.35]],roof=[[-1.7,1.85],[.7,1.85],[1.35,1.2]]
 const A=[...plan,...plan.map(([u,v])=>[u,-v]).reverse()],B=[...roof,...roof.map(([u,v])=>[u,-v]).reverse()]
 const y=h+.3,Y=h+3.8
 for(let j=0;j<5;j++){
 panel(at(A[j][0],y,A[j][1]),at(A[j+1][0],y,A[j+1][1]),at(B[j+1][0],Y,B[j+1][1]),at(B[j][0],Y,B[j][1]),house)
 wire(...at(B[j][0],Y,B[j][1]),...at(B[j+1][0],Y,B[j+1][1]),.1,steel);wire(...at(A[j][0],y,A[j][1]),...at(A[j+1][0],y,A[j+1][1]),.12,iron)
 wire(...at(A[j][0],y,A[j][1]),...at(B[j][0],Y,B[j][1]),.08,steel)
 }
 for(const side of sides)panel(at(-1.7,Y,side*1.85),at(.7,Y,side*1.85),at(1.35,Y,side*1.2),at(-1.7,Y,0),0xa3adaa)
 panel(at(-1.7,Y,0),at(1.35,Y,1.2),at(1.35,Y,-1.2),at(-1.7,Y,0),0xa3adaa)
 // Breech, sights, seats and ready rounds show through the open rear.
 for(const v of fleet?[-.62,.62]:[0]){
 const bar=(a,b,r,R,c,n=14)=>add(new T.CylinderGeometry(R,r,b-a,n).rotateZ(-dir*(pi/2-.03)),x+dir*(a+b)/2,axis+(a+b)*.015,v,c)
 put(-.5,axis,v,1.9,.72,.62,charcoal);put(-1.55,axis+.05,v,.35,.55,.5,steel)
 panel(at(2.24,axis-.7,v-.42),at(2.24,axis-.7,v+.42),at(1.62,axis+1,v+.42),at(1.62,axis+1,v-.42),charcoal)
 bar(1.5,3.1,.46,.4,0xa89a7c);for(let q=0;q<4;q++)bar(2.1+q*.22,2.2+q*.22,.48,.47,0x8d8066)
 bar(3.05,5.2,.33,.29,base);bar(5.15,8.8,.25,.18,steel);bar(5.1,5.28,.35,.35,iron);bar(8.6,9,.19,.25,iron);bar(8.98,9.02,.14,.14,0x07090b)
 }
 for(const side of sides){
 put(-1.1,h+1.3,side*1.35,.5,.12,.5,iron);round(x-dir*1.1,h+.75,side*1.35,.09,1,iron)
 put(1.1,Y+.18,side*.75,.7,.36,.5,steel);put(1.46,Y+.2,side*.75,.06,.16,.36,glass)
 for(let q=0;q<6;q++)put(-.9,y+.4+q*.5,side*(2.18-q*.04),.5,.05,.14,iron)
 for(const u of [-.1,.6])put(u,y+1.7,side*2.1,.42,.4,.12,steel)
 for(let q=0;q<3;q++)round(x-dir*(1.95+q*.02),h+.62,side*(1.1+q*.34),.13,.9,brass,.08,8)
 }
 wire(...at(-1.75,Y-.05,-1.85),...at(-1.75,Y-.05,1.85),.14,iron)
 mark('')
 }
 shield(-52,8.6,10.3);shield(58,8.6,10.3)
 if(fleet){shield(-37,12.3,14.2);shield(46,12.3,14.2)}

 // Deckhouses, split into bays so that each breaks on its own.
 const from=fleet?-41:-30.5
 const bays:[string,number[][]][]=[['-22',[[from,2.6],[from+2.6,4.9],[-12,4.9]]],['0',[[-12,3.9],[8,3.9]]],['18',[[8,3.9],[27.5,3.9],[29,2.6]]]]
 bays.push(['45',fleet?[[39.8,2.4],[41,3.4],[50.4,3.4],[51,2.6]]:[[40.5,2],[41.5,3],[50,3],[51,2]]])
 for(const [name,half] of bays){
 mark('house '+name+' 9')
 prism(mirror(half),9,3.4,house,plating)
 const long=half.filter(([,z])=>z===Math.max(...half.map(p=>p[1]))),a=long[0][0],b=long.at(-1)[0],wall=long[0][1]
 for(const side of sides){
 scuttles(a+1,b-.8,11.2,side*(wall+.05),side,1.9)
 for(let x=a+2.2;x<b-1;x+=6.3){door(x,9.05,side*(wall+.05),side,1.5);box(x+1.4,10.2,side*(wall+.12),.7,.9,.22,steel)}
 wire(a,12.32,side*(wall+.05),b,12.32,side*(wall+.05),.16,iron);wire(a,9.2,side*(wall+.05),b,9.2,side*(wall+.05),.13,steel)
 wire(a,11.9,side*(wall+.1),b,11.9,side*(wall+.1),.08,rope)
 guard(a,12.4,side*(wall-.08),b,side*(wall-.08),1.25,1.6)
 }
 mark('')
 }
 for(const side of sides)for(const [x,d,z] of [[-10.4,-1,5.5],[24.6,-1,4.5],[41.4,1,4]]){
 mark('stairs '+x+' '+side)
 for(let q=0;q<9;q++)box(x+d*q*.22,9.2+q*.38,side*z,.28,.07,.72,iron)
 for(const o of [-.36,.36]){wire(x,9.05,side*(z+o),x+d*1.95,12.4,side*(z+o),.08,steel);wire(x,9.95,side*(z+o),x+d*1.95,13.3,side*(z+o),.05,rail)}
 }

 // Narrow bridge: signal deck, wheelhouse, open compass platform.
 storey('-21 12',-21,6.3,4,12.4,3.4)
 for(const side of sides){
 scuttles(-25.6,-16.4,14.5,side*4.05,side,1.55);door(-18.4,12.45,side*4.05,side,1.5);ladder(-16.2,12.45,side*4.2,3.3)
 box(-23,13.3,side*4.14,.8,.9,.2,steel);raft(-20.6,13.6,side*4.3,false)
 }
 platform(mirror([[-28,2.6],[-26.4,5.4],[-14.6,5.4],[-13.4,3.6]]),15.95)
 storey('-21 16',-21.6,4.8,3.9,15.8,3.3,1.2)
 for(const side of sides){
 windows(-25,-18.6,17.8,side*3.95,side,.92,.95);door(-17.7,15.9,side*3.95,side,1.45)
 for(const x of [-25,-18])wire(x,16,side*4,x,19,side*5.1,.15,steel)
 mark('battery -15 '+side)
 round(-15.4,16.1,side*4.1,.9,.2,iron,.9,16)
 add(new T.CylinderGeometry(.9,.9,.7,14,1,true),-15.4,16.45,side*4.1,base)
 small(-15.4,16,0,.62).aagun(0,0,side*4.1/.62,side,true,1.3)
 mark('house -21 16')
 }
 for(let z=-2.4;z<=2.41;z+=.96){box(-26.45,17.8,z,.1,1.1,.86,iron);box(-26.5,17.8,z,.08,.93,.7,glass);box(-26.62,18.45,z,.28,.06,.9,steel)}
 platform(mirror([[-27,2.8],[-25.8,5.2],[-17.6,5.2],[-16.8,3.6]]),19.25)
 for(const side of sides){
 for(let x=-25.4;x<-17.8;x+=.92)box(x,19.68,side*5.24,.88,.76,.05,Math.round(x)%2?0xb9b09a:0xc6bda7)
 for(let z=.45;z<2.8;z+=.92)box(-27.03,19.68,side*z,.05,.76,.86,0xc0b69f)
 mark('lamp -18 '+side)
 round(-18.4,19.75,side*4.5,.09,1,iron)
 add(new T.CylinderGeometry(.32,.26,.42,12).rotateX(pi/2),-18.4,20.35,side*4.6,base)
 add(new T.CylinderGeometry(.27,.27,.05,12).rotateX(pi/2),-18.4,20.35,side*4.83,0xaac3c4)
 mark('house -21 16')
 round(-24.6,19.75,side*2.7,.07,.95,iron);box(-24.6,20.25,side*2.8,.28,.15,.44,charcoal)
 }
 round(-25.6,19.75,0,.22,.95,0x826b50);add(new T.SphereGeometry(.23,10,6),-25.6,20.3,0,brass)
 box(-24.4,19.65,-1.3,.8,.74,.6,house)
 // Gunnery director on its tower, with rangefinder arms and dish.
 storey('-20 19',-20,1.9,1.7,19.25,2.6,.6)
 for(const side of sides)windows(-21.2,-18.8,20.9,side*1.76,side,.8,.6)
 mark('house -20 22')
 round(-20,22.4,0,1.25,1.1,steel,1.2,20);round(-20,22.9,0,1.75,.18,iron,1.75,20)
 prism(mirror([[-21.9,.8],[-21.2,1.5],[-18.7,1.5],[-18.4,1]]),23,1.7,house,plating)
 add(new T.CylinderGeometry(.3,.3,5.4,14).rotateX(pi/2),-20.3,23.8,0,base)
 for(const side of sides){box(-20.3,23.8,side*2.7,.78,.78,.6,house);box(-20.72,23.82,side*2.7,.08,.3,.38,glass);box(-21.75,24,side*.7,.1,.4,.5,glass)}
 if(fleet){
 for(const z of [-.8,.8])wire(-20,24.7,z,-20.3,25.3,z,.1,iron)
 const mesh=new T.SphereGeometry(1.25,14,6,0,pi*2,0,.95).rotateZ(pi/2-.12);add(mesh,-19.8,25.7,0,steel)
 wire(-20.8,25.8,0,-21.8,25.9,0,.07,iron)
 }

 // Tripod mast with search aerial, yards and signal flags.
 mark('mast -11')
 const M=-11
 round(M,22.8,0,.42,20.8,steel,.3)
 for(const side of sides){
 wire(M+4,12.4,side*2.7,M+.1,29.4,side*.35,.28,steel)
 for(const u of [.25,.5,.75])wire(M+4-3.9*u,12.4+17*u,side*(2.7-2.35*u),M,12.4+17*u,0,.08,iron)
 }
 for(let y=13;y<32;y+=.55)box(M-.5,y,0,.1,.06,.5,iron)
 round(M,29.4,0,1.25,.16,iron,1.25,16)
 for(let j=0;j<10;j++){const a=j*pi/5,b=a+pi/5;for(const y of [29.9,30.3])wire(M+1.2*Math.cos(a),y,1.2*Math.sin(a),M+1.2*Math.cos(b),y,1.2*Math.sin(b),.05,rail);wire(M+1.2*Math.cos(a),29.4,1.2*Math.sin(a),M+1.2*Math.cos(a),30.3,1.2*Math.sin(a),.05,rail)}
 round(M,35.4,0,.17,5,steel,.08)
 for(const [y,l] of [[33.2,4.4],[35.6,2.4]]){
 wire(M,y,-l,M,y,l,.13,iron)
 for(const side of sides){wire(M,y+1,0,M,y,side*l*.92,.04,iron);round(M,y+.18,side*l*.95,.09,.28,0xd8c98e)}
 }
 for(let j=-3;j<=3;j++)wire(M-.7,36.6,j*.4,M-.7,38,j*.4,.04,iron)
 for(let j=0;j<=3;j++)wire(M-.7,36.6+j*.46,-1.2,M-.7,36.6+j*.46,1.2,.04,iron)
 wire(M,37.2,0,M-.7,37.2,0,.1,iron)
 signals(M,33.1,[-14.4,16.1],.4)

 uptake(10,fleet?2:2.35,27);if(fleet)uptake(25,1.75,25)
 mark('');boats(1,11.8,7);if(!fleet)boats(20,11.8,6.6)

 // Torpedo tubes on a turntable, with training seat and davit.
 function tubes(x,y,n){
 mark('tubes '+x)
 round(x,y+.45,0,1.7,.9,steel,1.55,24);round(x,y+.95,0,1.9,.14,iron,1.9,24)
 for(let j=0;j<n;j++){
 const z=(j-(n-1)/2)*.86
 add(new T.CylinderGeometry(.38,.38,8.4,14).rotateZ(pi/2),x,y+1.5,z,base)
 for(const d of [-4.15,-2.4,-.8,.8,2.4,4.05])add(new T.CylinderGeometry(.43,.43,.16,14).rotateZ(pi/2),x+d,y+1.5,z,iron)
 add(new T.SphereGeometry(.33,12,6,0,pi*2,0,pi/2).rotateZ(-pi/2),x+4.25,y+1.5,z,brass)
 add(new T.CylinderGeometry(.29,.29,.05,12).rotateZ(pi/2),x-4.24,y+1.5,z,charcoal)
 round(x-1.6,y+2.02,z,.13,.32,steel)
 }
 const w=n*.43
 for(const d of [-2,2])box(x+d,y+1.05,0,.4,.2,w*2,iron)
 box(x+.4,y+2.5,0,1.7,1.2,1.5,house);box(x-.48,y+2.7,0,.07,.4,1,glass);guard(x-.6,y+1.95,w+.1,x+2.6,w+.1,.8,1.1);guard(x-.6,y+1.95,-w-.1,x+2.6,-w-.1,.8,1.1)
 }
 tubes(34,9,fleet?5:3)
 mark('crane 30 0');round(30.2,10.6,4.6,.16,3.2,yellow);wire(30.2,12.1,4.6,33.2,13.4,4.2,.16,yellow);wire(33.2,13.4,4.2,33.2,11.6,4.2,.04,charcoal)

 // Light guns and searchlight amidships.
 for(const side of sides)for(const x of fleet?[17.4]:[15.8]){
 mark('battery '+x+' '+side)
 round(x,12.55,side*2.6,1.15,.3,iron,1.15,18)
 add(new T.CylinderGeometry(1.2,1.2,.85,18,1,true),x,13,side*2.6,base)
 small(x,12.65,0,.8).aagun(0,0,side*2.6/.8,side,true,1.35)
 }
 if(!fleet)for(const x of [43.6,48]){
 mark('battery '+x+' 0')
 round(x,12.7,0,1.55,.6,steel,1.55,20);add(new T.CylinderGeometry(1.6,1.6,.95,20,1,true),x,13.4,0,base)
 for(const side of sides)small(x,12.9,0,.85).aagun(0,0,side*.45,side,true,1.4)
 }
 mark('mast 39')
 const N=fleet?38.4:39.4
 round(N,14.8,0,.24,11.6,steel,.09)
 for(const side of sides){wire(N+1.6,12.4,side*2,N,17.2,side*.1,.15,steel);wire(N,20.2,0,N,19.2,side*2.2,.04,iron)}
 wire(N,19.1,-2.4,N,19.1,2.4,.11,iron)
 mark('')
 aerial(M,35.4,0,N,20.5,0,1.1)
 for(const side of sides){aerial(M,33.1,side*3.9,N,19,side*2.2,1.2);aerial(N,19,side*2.2,66,height(66)+3.4,side*.4,.6)}
 stay(M,35,[-29,fleet?6:5])

 // Deck fittings between the houses: vents, lockers, rafts and hose reels.
 for(const side of sides){
 for(const [x,z] of [[-5.4,2.4],[-2.2,1.2],[5.4,2.7],[14.2,1],[21,2.8]]){
 mark('gear '+x+' '+side*z)
 round(x,13.1,side*z,.28,1.4,house);round(x,13.85,side*z,.56,.26,house,.34,14);round(x,13.7,side*z,.58,.08,iron,.58,14)
 }
 for(const [x,z] of [[-7.6,1.5],[3.4,1.2]]){mark('gear '+x+' '+side*z);box(x,12.75,side*z,1.3,.7,.8,x<0?steel:house);box(x,13.13,side*z,1.36,.07,.86,iron)}
 for(const x of [-6.6,14.6]){mark('raft '+x+' '+side);raft(x,10.4,side*4.15,false)}
 for(const [x,z] of [[-57.4,2.2],[-45.4,4.8],[31,6],[53.6,3.8]]){
 mark('gear '+x+' '+side*z);const y=height(x)
 round(x,y+.4,side*z,.24,.8,house);round(x,y+.86,side*z,.48,.2,house,.28,12)
 }
 for(const [x,z] of [[-46.6,1.4],[41.4,5.3],[53,1.5]]){
 mark('gear '+x+' '+side*z);const y=height(x)
 box(x,y+.18,side*z,1.1,.36,.9,steel);box(x,y+.4,side*z,.96,.09,.76,iron);round(x+.25,y+.48,side*z,.14,.08,yellow)
 }
 for(const x of [-43.6,30.2]){
 mark('gear '+x+' '+side*3)
 const y=height(x)+.62
 add(new T.CylinderGeometry(.34,.34,.66,12).rotateX(pi/2),x,y,side*3.2,rope)
 for(const d of [-.37,.37])add(new T.CylinderGeometry(.48,.48,.08,12).rotateX(pi/2),x,y,side*3.2+d,iron)
 }
 // Depth charge throwers with their reload stowage.
 const drum=(x,y,z,turn=false)=>{
 const g=new T.CylinderGeometry(.33,.33,.82,12),G=new T.CylinderGeometry(.35,.35,.09,12)
 add(turn?g.rotateX(pi/2):g,x,y,z,shell)
 for(const d of [-.26,.26])add(turn?G.clone().rotateX(pi/2):G.clone(),x,y+(turn?0:d),z+(turn?d:0),iron)
 }
 for(const x of fleet?[52.8,56.4,60]:[31.4,53.4,57,60.6]){
 if(Math.abs(x-39)<3)continue
 mark('rack '+x+' '+side)
 const y=height(x),z=side*(width(x)-1.5)
 round(x,y+.3,z,.4,.6,iron,.3);wire(x,y+.5,z,x,y+1.3,z+side*.7,.24,steel);drum(x,y+1.55,z+side*.85,false)
 drum(x+1.1,y+.42,z);drum(x+1.8,y+.42,z)
 }
 mark('rack 68 '+side)
 const y=height(69)
 for(let j=0;j<7;j++)drum(65.2+j*.72,y+.86-j*.045,side*2.1,true)
 for(let j=0;j<5;j++)drum(65.5+j*.72,y+1.56-j*.045,side*2.1,true)
 for(const z of [1.6,2.6])for(const h of [.42,1.95])wire(64.8,y+h+.08,side*z,70.4,y+h-.26,side*z,.1,iron)
 for(const x of [64.9,67.6,70.3])for(const z of [1.6,2.6])wire(x,height(x)-.05,side*z,x,y+2,side*z,.1,iron)
 }
 foredeck(.8,.018)
 mark('jack -73');wire(-72.6,height(-72.6),0,-73.5,height(-72.6)+4,0,.09,iron);round(-73.5,height(-72.6)+4.1,0,.1,.14,brass)
 kit.hullTrim(width);mark('')
}
