import * as T from 'three'
import {fittingOut,scaled} from './shipyard'
import {airframe} from './carrier'

// Assemblies shared by the battleship and the heavy cruiser. Parts named
// "mount" carry the main battery and turn with it.
const pi=Math.PI,sides=[-1,1]
export function capitalShip({add,panel,mark,height,width,paint,floor,rise=.78}){
 const kit=fittingOut(add,mark,paint)
 const {box,round,wire,guard,searchlight,steel,yellow,rope}=kit
 const {iron,charcoal,glass,canvas,base,house,rail}=paint
 const red=0x9c3a2b
 const small=(x,y,z,s=.72)=>fittingOut(scaled(add,s,x,y,z),mark,paint)
 // Closed prism from a plan drawn as [x, z] around the outline.
 function prism(points,y,h,c,roof=c){
 const p=new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)))
 add(new T.ExtrudeGeometry(p,{depth:h,bevelEnabled:false}).rotateX(-pi/2),0,y,0,c)
 if(roof!==c)add(new T.ShapeGeometry(p).rotateX(-pi/2),0,y+h+.03,0,roof)
 }
 const mirror=pts=>[...pts,...pts.map(([x,z])=>[x,-z]).reverse()]
 // A deck edge follows the same outline, with a coaming and guard rail.
 function platform(points,y,rails=true,c=floor){
 prism(points,y-.2,.2,iron,c)
 if(rails)for(let j=0;j<points.length;j++){
 const a=points[j],b=points[(j+1)%points.length]
 guard(a[0],y,a[1],b[0],b[1],rise,1.35)
 }
 }

 // Main battery. Armour plates slope to a flat roof with sighting hoods.
 function turret(x,h,superfiring,k=1,guns=[-2,0,2]){
 mark('mount '+x)
 // Smaller houses shrink about the turntable, down to the barbette foot.
 if(k!==1)kit.round(x,(h+8.4)/2,0,4.45*k,h-8.4,steel,4.45*k,28)
 const grown=add,flat=panel
 return gunhouse(k===1?add:scaled(grown,k,x-x*k,h-h*k,0),k===1?panel:(a,b,c,d,q)=>flat(...[a,b,c,d].map(([X,Y,Z])=>[x+(X-x)*k,h+(Y-h)*k,Z*k]),q),x,h,superfiring,guns)
 }
 function gunhouse(add,panel,x,h,superfiring,guns){
 const {box,round,wire,guard,raft}=fittingOut(add,mark,paint)
 const small=(x,y,z,s=.72)=>fittingOut(scaled(add,s,x,y,z),mark,paint)
 const dir=Math.sign(x),r=4.45
 const put=(u,y,v,w,hh,d,c)=>box(x+dir*u,y,v,w,hh,d,c)
 round(x,(h+8.6)/2,0,r,h-8.2,steel,r,28)
 for(const y of superfiring?[10.2,12.2,14.2]:[9.5])round(x,y,0,r+.07,.12,iron,r+.07,28)
 round(x,h+.05,0,r+.35,.34,iron,r+.35,28)
 const low=[[4.9,2.9],[2.6,4.7],[-3.9,4.7],[-6.3,3.1]],high=[[3.1,2.75],[1.7,3.95],[-3.9,4.05],[-5.9,2.8]]
 const y=h+.24,Y=h+3.95
 const A=mirror(low),B=mirror(high)
 for(let j=0;j<A.length;j++){
 const k=(j+1)%A.length,p=([u,v],q)=>[x+dir*u,q,v]
 panel(p(A[j],y),p(A[k],y),p(B[k],Y),p(B[j],Y),house)
 wire(...p(B[j],Y),...p(B[k],Y),.13,steel);wire(...p(A[j],y),...p(A[k],y),.15,iron)
 wire(...p(A[j],y),...p(B[j],Y),.11,steel)
 }
 // Roof plates in three strakes, with rows of bolts along the joints.
 for(let j=0;j<4;j++){
 const a=B[j],b=B[(j+1)%8],c=B[(6-j)%8],d=B[7-j]
 if(j<3)panel([x+dir*a[0],Y,a[1]],[x+dir*b[0],Y,b[1]],[x+dir*c[0],Y,c[1]],[x+dir*d[0],Y,d[1]],j===1?0xa3adaa:house)
 }
 for(const u of [-3.9,-1.2,1.6]){
 put(u,Y+.02,0,.09,.05,7.6,iron)
 for(let v=-3.4;v<=3.4;v+=.68)put(u+.2,Y+.03,v,.1,.07,.1,steel)
 }
 // Rangefinder with armoured end hoods.
 put(-3.3,Y+.42,0,1.25,.8,9.9,base)
 for(const side of sides){
 put(-3.3,Y+.42,side*5.15,1.5,1.05,.95,house);put(-2.52,Y+.45,side*5.15,.1,.4,.55,glass)
 put(-3.3,Y+.98,side*5.15,1.2,.08,.8,iron)
 // Sighting hoods, periscopes, rungs, a raft and side vents.
 put(.7,Y+.24,side*2.9,1.1,.5,.9,steel);put(1.28,Y+.28,side*2.9,.08,.2,.6,glass)
 round(x-dir*1.9,Y+.34,side*1.6,.16,.7,iron);round(x-dir*1.9,Y+.7,side*1.6,.24,.1,iron)
 for(let q=0;q<7;q++)put(-1.9,y+.5+q*.48,side*(4.72-q*.085),.62,.06,.18,iron)
 for(const u of [-.2,.9])put(u,y+1.5,side*4.55,.66,.5,.14,steel)
 mark('mount '+x);raft(x-dir*3.1,y+1.9,side*4.72,false)
 guard(x+dir*1.2,Y,side*3.7,x-dir*5.4,side*3.05,.62,1.1)
 }
 // Rear door and roof hatches.
 put(-6.2,y+1.5,0,.16,2,1.1,steel);put(-6.3,y+1.5,.3,.1,.3,.1,iron)
 for(const v of [-1.5,1.5]){round(x-dir*.4,Y+.1,v,.46,.2,iron,.46,14);round(x-dir*.4,Y+.22,v,.38,.08,steel,.38,14)}
 // Barrels: canvas blast bags, stepped jackets, hoops and a flared muzzle.
 const slope=.1
 for(const v of guns){
 const part=(from,to,r1,r2,c,n=16)=>{
 const m=(from+to)/2
 add(new T.CylinderGeometry(r2,r1,to-from,n).rotateZ(-dir*(pi/2-slope)),x+dir*m*Math.cos(slope),h+2+m*Math.sin(slope),v,c)
 }
 // The port lies on the sloping face, behind its canvas bag.
 const face=q=>4.94-1.8*(q-y)/3.71
 panel([x+dir*face(h+1.3),h+1.3,v-.84],[x+dir*face(h+1.3),h+1.3,v+.84],[x+dir*face(h+3.5),h+3.5,v+.84],[x+dir*face(h+3.5),h+3.5,v-.84],charcoal)
 add(new T.SphereGeometry(.86,18,12).scale(1.15,1,.92),x+dir*4,h+2.4,v,0xa89a7c)
 for(let j=0;j<5;j++)part(4.95+j*.27,5.08+j*.27,.8-j*.035,.8-j*.035,0x8d8066,16)
 part(4.4,7.3,.72,.62,base);part(7.2,10.6,.55,.48,base);part(10.5,15.2,.43,.33,steel)
 for(const [a,q] of [[7.2,.67],[8.9,.56],[10.5,.51]])part(a,a+.22,q,q,iron)
 part(14.85,15.3,.34,.42,iron);part(15.29,15.33,.27,.27,0x07090b,12)
 }
 // The superfiring roofs carry light guns that turn with the house.
 if(superfiring)for(const side of sides){
 const px=x-dir*1.3,k=small(px,Y,side*.0,.62)
 k.round(0,.1,side*2.6,1.25,.2,iron)
 add(new T.CylinderGeometry(.78,.78,.62,14,1,true),px,Y+.36,side*1.62,base)
 k.aagun(0,0,side*2.6,side,false,1.2)
 }
 }
 // One storey of a stepped superstructure.
 const storey=(name,x,l,b,y,h,cut=1.1)=>{
 mark('house '+name)
 const half=[[x-l,b-cut],[x-l+cut,b],[x+l-cut,b],[x+l,b-cut]]
 prism(mirror(half),y,h,house,floor)
 for(const side of sides)for(const q of [y+.08,y+h-.1])wire(x-l+cut,q,side*(b+.03),x+l-cut,q,side*(b+.03),.12,steel)
 return half
 }
 // Shielded single high-angle gun.
 function dome(x,side,out,s=1){
 mark('turret '+x+' '+side)
 const z=side*out,{box,round,wire}=s===1?kit:fittingOut(scaled(add,s,x-x*s,12.4-12.4*s,z-z*s),mark,paint)
 const put=s===1?add:scaled(add,s,x-x*s,12.4-12.4*s,z-z*s)
 round(x,12.6,z,1.2,.4,iron,1.2,16)
 put(new T.SphereGeometry(1.15,14,7,0,pi*2,0,pi/2).scale(1,1.32,1),x,12.8,z,house)
 for(const d of [-.72,.72])box(x+d,13.3,z+side*.55,.08,1,.9,steel)
 box(x,13.8,z+side*.85,.42,.85,.4,charcoal)
 wire(x,13.75,z+side*.8,x,15.5,z+side*3.1,.2,base);wire(x,15.45,z+side*3.05,x,15.72,z+side*3.4,.26,iron)
 box(x+1.5,12.75,z-side*.7,.55,.7,.6,steel);box(x+1.5,13.13,z-side*.7,.62,.07,.68,iron)
 }
 // Two halyards of signal flags from each side of a yard.
 function signals(M,top,[fx,fy],out){
 for(const side of sides)for(const [off,seed] of [[2.7,0],[4,4]]){
 const foot=[fx,fy,side*(off+out)],at=k=>[M+(foot[0]-M)*k,top+(foot[1]-top)*k,side*off+(foot[2]-side*off)*k]
 wire(M,top,side*off,...foot,.03,rope)
 for(let q=0;q<4;q++){
 const a=at(.14+q*.13),b=at(.22+q*.13)
 panel(a,b,[b[0]+.95,b[1]-.08,b[2]+side*.2],[a[0]+.95,a[1]-.08,a[2]+side*.25],[red,yellow,0x2f5377,canvas,0x2f5377,red,canvas,yellow][q+seed])
 }
 }
 }
 // Raked oval funnel with steam pipes, rungs and a searchlight each side.
 function uptake(F,r,top){
 mark('funnel '+F)
 const lean=.055,at=y=>F+(y-19)*lean
 const oval=(R,h,y,c,t=R,open=false)=>add(new T.CylinderGeometry(t,R,h,26,1,open).scale(1.24,1,.84).rotateZ(-lean),at(y),y,0,c)
 oval(r+.4,1,12.9,iron,r+.12);oval(r,top-15.2,(top+11.4)/2,base,r*.95)
 oval(r*.96,2,top-1.1,charcoal,r*1.06,true);oval(r*.9,.1,top-1.5,0x080a0b);oval(r*1.09,.2,top-.1,iron,r*1.1,true)
 for(let y=15;y<top-2.4;y+=2.3)oval(r+.03,.11,y,steel)
 for(let j=-2;j<=2;j++){box(at(top)+j*r*.42,top-.15,0,.07,.13,r*1.66,iron);box(at(top),top-.15,j*r*.29,r*2.4,.13,.07,iron)}
 for(const side of sides){
 for(const [dx,z,h] of [[r*1.27,.62,top-.2],[-r*1.27,.55,top-1]]){
 wire(at(12.6)+dx,12.5,side*z,at(h)+dx,h,side*z,.26,steel);round(at(h)+dx,h,side*z,.2,.18,iron,.2,8)
 for(const y of [15.6,19,22])box(at(y)+dx*.95,y,side*z,.44,.09,.34,iron)
 }
 wire(at(top-2),top-2,side*r*.82,F-4.4,12.5,side*3.4,.045,iron);wire(at(top-2),top-2,side*r*.82,F+4.6,12.5,side*3.4,.045,iron)
 for(const d of [-.24,.24])wire(at(13)+d,13,side*(r*.86),at(top)+d,top-.2,side*(r*.92),.055,iron)
 for(let y=13.4;y<top-.4;y+=.5)box(at(y),y,side*(r*.86+.07),.48,.05,.06,iron)
 mark('lamp '+F+' '+side)
 const X=at(20.4)+.2,z=side*(r*.84+1)
 round(X,20.4,z,.82,.13,iron,.82,14);wire(X,19,side*r*.8,X,20.4,z+side*.3,.14,steel)
 for(let j=0;j<8;j++){const a=j*pi/4,b=a+pi/4;wire(X+.78*Math.cos(a),21,z+.78*Math.sin(a),X+.78*Math.cos(b),21,z+.78*Math.sin(b),.042,rail);wire(X+.78*Math.cos(a),20.4,z+.78*Math.sin(a),X+.78*Math.cos(a),21,z+.78*Math.sin(a),.042,rail)}
 searchlight(X,20.45,z,side)
 mark('funnel '+F)
 }
 }
 // Athwartships catapult. A wheeled fighter waits on its cradle.
 function catapult(X,s){
 mark('catapult '+Math.floor(X))
 round(X,12.8,0,1.5,.8,iron,1.5,20)
 for(const d of [-.72,.72])for(const y of [13.35,14.1])wire(X+d,y,-7.6,X+d,y,7.6,.17,steel)
 for(let z=-7.4;z<7.2;z+=1.05){
 for(const d of [-.72,.72]){
 wire(X+d,13.35,z,X+d,14.1,z+.52,.08,steel);wire(X+d,14.1,z+.52,X+d,13.35,z+1.05,.08,steel)
 }
 wire(X-.72,14.1,z,X+.72,14.1,z,.08,iron)
 }
 for(const side of sides)round(X,13.7,side*7.5,.3,.9,iron)
 box(X,14.25,.2,1.9,.12,2.8,yellow)
 mark('airframe '+X+' 0')
 for(const [g,c] of airframe(false))add(g.clone().rotateY(pi/2).scale(s,s,s),X,14.32,.1,c)
 }
 // Lattice crane that serves the aircraft and boats.
 function crane(X,Z){
 mark('crane '+Math.floor(X)+' '+Z)
 round(X,14.2,Z,.42,3.6,yellow)
 for(const d of [-.24,.24]){wire(X+d,15.6,Z,X+d*.4,20.2,Z-5.8,.1,yellow);wire(X+d,16.6,Z,X+d*.4,20.5,Z-5.8,.08,yellow)}
 for(let q=0;q<9;q++){
 const at=(k,u)=>[X,u?16.6+3.9*k:15.6+4.6*k,Z-5.8*k]
 wire(...at(q/9,q%2),...at((q+1)/9,(q+1)%2),.06,yellow)
 }
 wire(X,20.2,Z-5.8,X,15.6,Z-5.8,.04,charcoal);add(new T.TorusGeometry(.15,.045,5,10,4.6),X,15.4,Z-5.8,iron)
 }
 // Forecastle: recognition stripes, breakwater and anchor cables.
 function foredeck(near,spread){
 const lay=(x,z)=>[x,height(x)+.045,z]
 mark('stripe -64 0')
 for(let j=0;j<7;j++)for(const side of sides)for(let q=0;q<4;q++){
 const z=q*1.6,Z=z+1.6,x=-72+j*1.9+z*.45,X=-72+j*1.9+Z*.45
 if(Z>width(X)-.35||Z>width(x)-.35||x>-57)continue
 panel(lay(x,side*z),lay(X,side*Z),lay(X+.95,side*Z),lay(x+.95,side*z),j%2?canvas:red)
 }
 mark('breakwater -57')
 for(const side of sides){
 const a=[-58.6,0],b=[-56,side*(width(-56)-.8)]
 panel([a[0],height(a[0]),a[1]],[b[0],height(b[0]),b[1]],[b[0]-.5,height(b[0])+1.15,b[1]],[a[0]-.5,height(a[0])+1.3,a[1]],base)
 for(const u of [.2,.5,.8]){
 const X=a[0]+(b[0]-a[0])*u,z=b[1]*u;wire(X,height(X)+1,z,X+1.1,height(X),z,.13,steel)
 }
 }
 for(const side of sides){
 mark('chain -64 '+side)
 for(let j=0;j<17;j++){
 const x=-61.6-j*.42,z=side*(near+j*spread)
 add(new T.TorusGeometry(.2,.06,4,8).scale(1.45,1,1).rotateX(j%2?pi/2:.3),x,height(x)+.16,z,iron)
 }
 box(-63.6,height(-63.6)+.25,side*(near+.15),.6,.5,.75,steel)
 }
 }
 return {...kit,small,prism,mirror,platform,storey,turret,signals,dome,uptake,catapult,crane,foredeck}
}
