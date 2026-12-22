import * as T from 'three'
import {fittingOut} from './shipyard'

// Escort carrier upperworks: hollow hangar, planked flight deck, stepped
// island, deck-edge batteries and the parked air group. The bow is at -x and
// starboard is -z. Named sections keep every assembly separately breakable.
const pi=Math.PI,sides=[-1,1]
const noise=n=>{const v=Math.sin(n*127.1)*43758.5453;return v-Math.floor(v)}
// Hangar bays and flight deck share these joints, so one bay fails alone.
const joints=[-74.5,-47,-18,12,44,74.5]
const well=[30.5,41.5,6]

// One aircraft, built once in flying trim and once with the wings folded.
const airframes=new Map<boolean,[T.BufferGeometry,number][]>()
export function airframe(folded:boolean){
 if(airframes.has(folded))return airframes.get(folded)
 const out:[T.BufferGeometry,number][]=[]
 const upper=0x3f5560,lower=0x8d9a9c,dark=0x14191b,metal=0x6d7475,white=0xd9d5c5,red=0x9b3427,glass=0x22404b,yellow=0xc99a35
 const put=(g:T.BufferGeometry,x,y,z,c)=>{g.translate(x,y,z);out.push([g,c])}
 const box=(x,y,z,w,h,d,c)=>put(new T.BoxGeometry(w,h,d),x,y,z,c)
 const rod=(a,b,r,c,n=5)=>{
 const v=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),g=new T.CylinderGeometry(r,r,v.length(),n)
 g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()))
 put(g,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,c)
 }
 const turned=(points,n,squash=1)=>new T.LatheGeometry(points.map(([x,r])=>new T.Vector2(r,x)),n).rotateZ(-pi/2).scale(1,1,squash)
 // Six-point aerofoil lofted through [span, leading edge, trailing edge, height, thickness].
 const aerofoil=sections=>{
 const ring=([z,a,b,y,t])=>[[0,0],[.12,.62],[.38,1],[1,.05],[.4,-.55],[.1,-.42]].map(([u,v])=>[a+(b-a)*u,y+v*t,z])
 const pos=[],rings=sections.map(ring)
 for(let i=0;i<rings.length-1;i++)for(let j=0;j<6;j++){
 const a=rings[i][j],b=rings[i][(j+1)%6],c=rings[i+1][(j+1)%6],d=rings[i+1][j]
 pos.push(...a,...b,...c,...a,...c,...d)
 }
 for(const r of [rings[0],rings.at(-1)])for(let j=1;j<5;j++)pos.push(...r[0],...r[j],...r[j+1])
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.computeVertexNormals()
 return g
 }
 // Fuselage, belly, cowling with its open face, and the radial engine.
 put(turned([[-2.7,.76],[-1.6,.8],[-.4,.79],[.9,.66],[2.2,.47],[3.3,.29],[4.12,.06]],12,.86),0,0,0,upper)
 put(turned([[-2.6,.7],[-1.2,.75],[.8,.62],[2.2,.42],[3,.27]],8,.8),0,-.1,0,lower)
 put(turned([[-3.72,.62],[-3.78,.7],[-3.6,.81],[-2.9,.86],[-2.62,.82]],14,.94),0,0,0,upper)
 put(turned([[-2.75,.88],[-2.6,.88]],16,.94),0,0,0,dark)
 put(new T.CylinderGeometry(.66,.66,.06,14).rotateZ(pi/2),-3.4,0,0,dark)
 for(let j=0;j<9;j++){
 const a=j*pi*2/9
 put(new T.BoxGeometry(.2,.36,.17).translate(0,.42,0).rotateX(a),-3.5,0,0,metal)
 }
 put(new T.SphereGeometry(.2,8,5),-3.66,0,0,metal)
 put(new T.ConeGeometry(.19,.46,10).rotateZ(pi/2),-4.02,0,0,yellow)
 for(let j=0;j<3;j++){
 const a=.35+j*pi*2/3
 put(new T.BoxGeometry(.07,1.2,.2).rotateY(.5).translate(0,.72,0).rotateX(a),-3.93,0,0,dark)
 put(new T.BoxGeometry(.075,.17,.18).rotateY(.5).translate(0,1.36,0).rotateX(a),-3.93,0,0,yellow)
 }
 // White theatre band, exhaust stubs and the aerial.
 put(turned([[1.55,.585],[2.1,.505]],14,.87),0,0,0,white)
 for(const side of sides)for(let j=0;j<3;j++)rod([-2.52,.18-j*.2,side*.72],[-2.12,.14-j*.2,side*.82],.055,dark)
 rod([.4,.7,0],[.5,1.5,0],.03,dark,4);rod([.5,1.48,0],[3.72,1.28,0],.012,dark,3)
 // Framed canopy, headrest and pilot's instrument coaming.
 put(new T.SphereGeometry(1,12,5,0,pi*2,0,pi/2).scale(1.18,.58,.47),-.52,.62,0,glass)
 for(const x of [-1.2,-.72,-.2,.25]){
 const s=Math.sqrt(1-((x+.52)/1.2)**2)
 put(new T.TorusGeometry(.5,.032,3,8,pi).rotateY(pi/2).scale(1,1.2*s,.98*s),x,.62,0,upper)
 }
 for(const side of sides)rod([-1.55,.72,side*.24],[.5,.72,side*.26],.03,upper,4)
 rod([-1.35,.98,0],[.35,1.15,0],.03,upper,4)
 // Tail surfaces with a striped rudder.
 for(const side of sides)put(aerofoil([[side*.12,2.72,3.95,.14,.075],[side*1.3,2.98,3.86,.17,.05],[side*1.72,3.24,3.72,.18,.02]]),0,0,0,upper)
 const fin=aerofoil([[.1,2.45,3.62,0,.07],[.9,2.98,3.66,0,.05],[1.34,3.3,3.64,0,.02]]).rotateX(-pi/2)
 put(fin,0,.12,0,upper)
 box(3.86,.42,0,.4,.42,.075,red);box(3.87,.84,0,.38,.42,.07,white);box(3.84,1.22,0,.3,.34,.06,red)
 // The centre section carries the undercarriage. The outer panels can fold.
 for(const side of sides){
 put(aerofoil([[side*.45,-1.72,.62,-.36,.2],[side*1.75,-1.62,.42,-.33,.16]]),0,0,0,upper)
 const hinge=(g:T.BufferGeometry,c)=>{
 if(folded)g.translate(0,.33,-side*1.75).rotateX(-side*1.86).translate(0,-.28,side*1.75)
 put(g,0,0,0,c)
 }
 hinge(aerofoil([[side*1.77,-1.62,.42,-.33,.16],[side*3.3,-1.38,.18,-.19,.11],[side*4.3,-1.08,-.05,-.1,.06],[side*4.64,-.72,-.22,-.07,.015]]),upper)
 // National disc, coloured tips and an aileron joint.
 hinge(new T.CylinderGeometry(.5,.5,.03,16).rotateX(-side*.09).translate(-.68,-.045,side*3.12),white)
 hinge(new T.CylinderGeometry(.27,.27,.04,14).rotateX(-side*.09).translate(-.68,-.04,side*3.12),red)
 hinge(new T.BoxGeometry(.035,.03,1.5).rotateX(-side*.1).translate(-.02,-.16,side*3.5),dark)
 hinge(new T.CylinderGeometry(.04,.04,.55,6).rotateZ(pi/2).translate(-1.76,-.28,side*2.2),dark)
 hinge(new T.CylinderGeometry(.04,.04,.55,6).rotateZ(pi/2).translate(-1.72,-.26,side*2.5),dark)
 // Undercarriage leg, wheel, hub and door.
 rod([-1.15,-.42,side*1.3],[-1.38,-1.38,side*1.36],.07,metal)
 rod([-.6,-.44,side*1.28],[-1.3,-1.05,side*1.35],.04,metal,4)
 put(new T.CylinderGeometry(.35,.35,.2,12).rotateX(pi/2),-1.38,-1.4,side*1.48,dark)
 put(new T.CylinderGeometry(.17,.17,.22,8).rotateX(pi/2),-1.38,-1.4,side*1.48,white)
 box(-1.36,-.92,side*1.2,.5,.72,.035,lower)
 box(-1.8,-1.66,side*1.48,.24,.2,.5,yellow);box(-.96,-1.66,side*1.48,.24,.2,.5,yellow)
 }
 rod([3.2,-.18,0],[3.5,-.72,0],.045,metal);put(new T.CylinderGeometry(.13,.13,.1,9).rotateX(pi/2),3.52,-.78,0,dark)
 rod([2.7,-.3,0],[4.1,-.36,0],.035,yellow,4)
 // Sit on the tail wheel, with both main wheels on the deck.
 for(const [g] of out)g.rotateZ(-.118).translate(0,1.55,0)
 const stand=Math.min(...out.map(([g])=>{g.computeBoundingBox();return g.boundingBox.min.y}))
 for(const [g] of out)g.translate(0,-stand,0)
 airframes.set(folded,out)
 return out
}

export function buildCarrier({add,panel,boats,mark,height,width,paint}){
 const {box,round,wire,guard,ladder,block,aagun,hullTrim}=fittingOut(add,mark,paint)
 const {iron,charcoal,glass,canvas,base,house,rail}=paint
 const steel=0x7b8587,yellow=0xc39a3a,red=0x9c3a2b,planking=0x7d6a51,rope=0xa08c68
 const turn=(g,x,y,z,yaw,c)=>add(g.rotateY(yaw),x,y,z,c)

 // Hangar. Solid bays carry stiffeners and scuttles. Open bays show the deck within.
 // The forward bays step inboard where the bow narrows.
 const neck=-39.9,wall=x=>x<neck?Math.min(4.7,width(x)*.86):8
 const open=new Set(['1 4','1 13','1 18','-1 3','-1 11','-1 17'])
 for(let k=0;k<5;k++){
 const from=Math.max(-57,joints[k]),to=Math.min(57,joints[k+1]),mid=(from+to)/2
 mark('house '+mid+' 9')
 for(const side of sides){
 for(const [a,b,z] of from<neck&&to>neck?[[from,neck,4.7],[neck,to,8]]:[[from,to,to<=neck?4.7:8]]){
 box((a+b)/2,14.05,side*z,b-a,.8,.42,house)
 box((a+b)/2,9.3,side*z,b-a,.6,.42,house)
 // Trunking and a cable run below the flight deck.
 wire(a,13.3,side*(z+.32),b,13.3,side*(z+.32),.16,iron)
 wire(a,13.05,side*(z+.32),b,13.05,side*(z+.32),.09,rope)
 }
 for(let j=0;j<20;j++){
 const x=-57+5.7*(j+.5)
 if(x<from||x>to)continue
 const l=Math.max(from,x-2.85),r=Math.min(to,x+2.85),c=(l+r)/2,hz=x<neck?4.7:8
 box(l+.12,11.75,side*(hz+.16),.26,5.4,.5,steel)
 if(open.has(side+' '+j)){
 // Roller shutter raised under the lintel, with guide rails and a lip.
 for(let q=0;q<4;q++)box(c,13.4-q*.2,side*(hz+.12),r-l-.6,.15,.16,steel)
 for(const X of [l+.4,r-.4])box(X,11.4,side*(hz+.2),.16,4,.2,iron)
 guard(l+.5,9.6,side*(hz+.1),r-.5,side*(hz+.1),1.05,1.6)
 continue
 }
 box(c,11.6,side*hz,r-l,4.1,.3,house)
 for(const y of [10.6,12.9])box(c,y,side*(hz+.17),r-l,.12,.1,steel)
 if(j%3===1){
 box(c,10.75,side*(hz+.2),1.1,2.2,.14,steel);box(c+.35,10.75,side*(hz+.3),.12,.3,.1,iron)
 box(c,11.98,side*(hz+.3),1.4,.1,.36,iron)
 }else for(const d of [-1.3,0,1.3]){
 add(new T.CylinderGeometry(.3,.3,.14,10).rotateX(pi/2),c+d,11.9,side*(hz+.17),iron)
 add(new T.CylinderGeometry(.21,.21,.18,10).rotateX(pi/2),c+d,11.9,side*(hz+.18),glass)
 box(c+d,12.28,side*(hz+.26),.68,.06,.2,iron)
 }
 }
 }
 if(k===0||k===4){
 const x=k?57:-57
 const l=k?8:4.7
 box(x,11.75,0,.4,5.5,l*2,house)
 for(const z of [-l*.45,l*.45]){
 box(x+Math.sign(x)*.24,11,z,.1,3.2,l*.6,steel)
 for(let q=0;q<6;q++)box(x+Math.sign(x)*.32,9.8+q*.5,z,.06,.06,l*.58,iron)
 }
 }

 if(k===1)for(const side of sides){
 box(neck,11.75,side*6.35,.4,5.5,3.7,house);box(neck-.24,10.75,side*6.3,.1,2.3,1.2,steel)
 }
 mark('')
 }

 // Flight deck. Weathered planks carry wheel tracks and oil from the lifts.
 const tint=(x,z,seed)=>{
 let v=.93+.17*noise(seed)
 v-=.3*Math.exp(-(((Math.abs(z)-1.7)/.62)**2))*T.MathUtils.smoothstep(x,24,46)
 v-=.12*Math.exp(-((z/4.5)**2))*T.MathUtils.smoothstep(x,-10,60)
 for(const [a,b,r,d] of [[-24,6,5,.24],[-13,7,4,.2],[-2,7,4,.22],[12,-6,4.5,.22],[-46,-3,4,.16],[28,3,4,.2],[-60,4,3.4,.18]])v-=d*Math.exp(-((x-a)**2+(z-b)**2)/r**2)*(.5+noise(seed+3))
 return v
 }
 const shades=new Map()
 const shade=v=>{
 const k=Math.max(4,Math.min(12,Math.round(v*11)))
 if(!shades.has(k))shades.set(k,new T.Color(planking).multiplyScalar(k/11).getHex())
 return shades.get(k)
 }
 const top=15.97
 for(let k=0;k<5;k++){
 const from=joints[k],to=joints[k+1],mid=(from+to)/2,pit=from<well[0]&&to>well[1]
 mark('house '+mid+' 15')
 const slab=(a,b,z,Z)=>box((a+b)/2,15.12,(z+Z)/2,b-a,1.26,Z-z,base)
 if(pit){
 slab(from,well[0],-11.4,11.4);slab(well[1],to,-11.4,11.4)
 slab(well[0],well[1],-11.4,-well[2]);slab(well[0],well[1],well[2],11.4)
 for(const z of [-well[2],well[2]])box((well[0]+well[1])/2,15.6,z,well[1]-well[0]+.5,.86,.3,yellow)
 for(const x of [well[0],well[1]])box(x,15.6,0,.3,.86,well[2]*2,yellow)
 }else slab(from,to,-11.4,11.4)
 const step=22.4/32
 for(let row=0;row<32;row++){
 const z=-11.2+row*step,Z=z+step,within=pit&&Z>-well[2]+.2&&z<well[2]-.2
 for(let a=from-(row%4)*.8,n=0;a<to;a+=3.2,n++){
 let l=Math.max(from,a),r=Math.min(to,a+3.2)
 if(r-l<.02)continue
 const seed=row*61+n*7+k*97
 const lay=(l,r)=>{if(r-l>.02)panel([l,top,z],[l,top,Z],[r,top,Z],[r,top,z],shade(tint((l+r)/2,(z+Z)/2,seed)))}
 if(within){lay(l,Math.min(r,well[0]));lay(Math.max(l,well[1]),r)}
 else lay(l,r)
 }
 }
 for(const side of sides){
 box(mid,15.86,side*11.36,to-from,.36,.34,iron)
 box(mid,15.3,side*11.45,to-from,.18,.12,steel)
 box(mid,16,side*10.5,to-from,.05,.24,canvas)
 // Flush deck lights and tie-down eyes.
 for(let x=Math.ceil(from/6)*6;x<to;x+=6){
 box(x,16.02,side*10.95,.22,.1,.22,0xd8c98e)
 for(const z of [3.6,6.4,9])if(!(pit&&x>well[0]-.5&&x<well[1]+.5&&z<7))box(x+1.4,15.98,side*z,.2,.05,.2,iron)
 }
 }
 // Expansion joint.
 if(k)box(from,15.985,0,.22,.05,22.4,iron)
 mark('')
 }
 mark('house -60.75 15')
 // Recognition chevrons on the bow.
 for(let j=0;j<6;j++)for(const side of sides){
 const a=-73.6+j*2,q=side*10.2
 panel([a,16.005,0],[a+3.6,16.005,q],[a+4.6,16.005,q],[a+1,16.005,0],j%2?canvas:red)
 }
 // Catapult slot, shuttle and blast plate.
 box(-60,15.99,4.2,24,.06,.5,iron);box(-60,16,4.2,24,.07,.14,charcoal)
 box(-63.3,16.09,4.2,.8,.2,.34,yellow);box(-49.6,16,4.2,2.6,.08,4.2,iron)
 // The deck falls away in a rounded lip at both ends.
 for(const [k,name] of [[-1,-60.75],[1,59.25]]){
 mark('house '+name+' 15')
 const at=u=>[k*(74.5+2.1*Math.sin(u*1.35)),top-2*(1-Math.cos(u*1.35))]
 for(let j=0;j<5;j++){
 const [x,y]=at(j/5),[X,Y]=at((j+1)/5)
 panel([x,y,-11.2],[x,y,11.2],[X,Y,11.2],[X,Y,-11.2],j<3?shade(.86):iron)
 for(const side of sides)panel([x,y,side*11.2],[X,Y,side*11.2],[X,Y-.5,side*11.2],[k*74.5,14.6,side*11.2],base)
 }
 for(let z=-10;z<=10;z+=2.5)wire(k*74.4,14.5,z,at(1)[0],at(1)[1],z,.14,iron)
 }
 // Centreline, forward lift and aft lift markings.
 for(let x=-55;x<74;x+=4.4){
 if(x>-46&&x<-32||x>28&&x<44)continue
 const k=joints.findIndex(v=>v>x+1.2)-1
 mark('house '+(joints[k]+joints[k+1])/2+' 15')
 box(x,16,0,2.4,.055,.27,canvas)
 }
 mark('house -32.5 15')
 for(const z of [-6,6])box(-39,16,z,11,.07,.22,iron)
 for(const x of [-44.5,-33.5])box(x,16,0,.22,.07,12,iron)
 for(const side of sides){
 box(-39,16.005,side*5.5,10.2,.06,.13,yellow)
 for(const x of [-43.8,-34.2])box(x,16.005,side*4.4,.13,.06,2.2,yellow)
 }
 // A large recognition letter amidships, read from astern.
 mark('house 59.25 15')
 for(const side of sides)panel([70.6,16.01,side*3],[70.6,16.01,side*1.9],[64,16.01,side*.02],[64,16.01,side*1.05],canvas)
 box(68,16,0,.95,.05,3.4,canvas)

 // Lowered lift. Guide rails and the platform stand inside the hangar.
 mark('lift 36')
 box(36,9.5,0,10.8,.34,11.6,iron);box(36,9.7,0,10.4,.07,11.2,shade(.75))
 for(const side of sides){
 box(36,9.76,side*5.3,10.3,.07,.2,yellow)
 for(const x of [well[0]+.2,well[1]-.2]){
 box(x,12.2,side*5.9,.3,6,.3,steel)
 for(let y=9.8;y<15;y+=.55)box(x,y,side*5.72,.38,.1,.1,iron)
 }
 guard(well[0]+.4,16,side*6.35,well[1]-.4,side*6.35,.9,1.8)
 }
 // Arrestor wires on bowed supports, each with deck sheaves.
 for(let x=48;x<67;x+=3){
 mark('arrestor '+x)
 for(const [a,b] of [[-10.4,-6.4],[-6.4,6.4],[6.4,10.4]])wire(x,Math.abs(a)>7?16.06:16.24,a,x,Math.abs(b)>7?16.06:16.24,b,.075,charcoal)
 for(const z of [-6.4,-2.1,2.1,6.4])box(x,16.08,z,.62,.17,.12,steel)
 for(const side of sides){
 round(x,16.08,side*10.55,.3,.2,iron);box(x+.7,16.06,side*10.6,.9,.16,.46,steel)
 }
 }
 // Raised crash barrier ahead of the landing area.
 mark('barrier 22')
 for(const side of sides){
 box(22,17.2,side*10.6,.3,2.6,.34,iron);wire(22,18.3,side*10.6,24.4,16,side*10.6,.14,iron)
 }
 for(const y of [16.7,17.5,18.3])wire(22,y,-10.6,22,y,10.6,.075,charcoal)
 for(let z=-9;z<=9;z+=2)wire(22,16.7,z,22,18.3,z,.05,rope)

 // Overhang brackets amidships. Open girders carry the ends.
 for(let x=-54;x<=54;x+=4.5)for(const side of sides){
 mark('bracket '+x+' '+side)
 wire(x,11.8,side*(wall(x)+.3),x,14.4,side*11.1,.24,steel);wire(x,14.35,side*(wall(x)+.2),x,14.35,side*11.3,.24,steel)
 wire(x,13.1,side*9.65,x,14.35,side*9.65,.14,steel)
 }
 for(const end of sides){
 const xs=[59,64,69,73].map(x=>x*end)
 xs.forEach((x,j)=>{
 mark('girder '+x)
 const foot=height(x),inner=Math.min(5.6,width(x)*.72)
 box(x,14.15,0,.4,.7,22,steel)
 for(const side of sides){
 wire(x,foot,side*inner,x,14.2,side*8.6,.42,steel)
 wire(x,foot,side*inner,x,14.2,side*3,.22,steel)
 if(j<3){
 const X=xs[j+1],f=height(X),q=Math.min(5.6,width(X)*.72)
 wire(x,foot,side*inner,X,14.2,side*8.6,.2,steel);wire(X,f,side*q,x,14.2,side*8.6,.2,steel)
 wire(x,14,side*8.6,X,14,side*8.6,.26,steel);wire(x,14,side*3,X,14,side*3,.22,steel)
 }
 }
 })
 }
 mark('');boats(-24,11,9.9);boats(20,11,9.9);mark('')

 // Deck-edge batteries: twin 40 mm tubs and lighter 20 mm mounts.
 function battery(x,side,heavy){
 mark('battery '+x+' '+side)
 const z=side*(heavy?13.35:12.9),r=heavy?1.95:1.25,y=14.5
 round(x,y,z,r,.24,iron);round(x,y-.42,z,r*.62,.66,steel,r*.96);round(x,y-.95,z,r*.3,.44,iron,r*.55)
 add(new T.CylinderGeometry(r,r,1.15,heavy?20:14,1,true),x,y+.62,z,base)
 add(new T.TorusGeometry(r,.075,5,heavy?22:16).rotateX(pi/2),x,y+1.2,z,steel)
 for(const d of [-1,1])wire(x+d*r*.5,11.9,side*wall(x),x+d*r*.55,y-.2,z,.2,steel)
 box(x,y+.02,side*11.6,1.3,.14,1.6,iron)
 aagun(x,y,z,side,heavy,r)
 }
 const heavy=[-63,-31,30,62],light=[-53,-47,-41,40,46,52]
 for(const side of sides){
 for(const x of heavy)battery(x,side,true)
 for(const x of side>0?[...light,-19,-13,-7,14]:[...light,15])battery(x,side,false)
 // Catwalk with rails, gratings and steps to the flight deck.
 for(const [a,b] of side>0?[[-57,-36],[-24,-2],[9,25],[35,57]]:[[-57,-36],[-26,-15],[10,25],[35,57]]){
 for(let x=a;x<b;x+=5.5){
 const X=Math.min(b,x+5.5)
 mark('catwalk '+x+' '+side)
 box((x+X)/2,14.52,side*12.1,X-x,.12,1.3,iron)
 for(let q=x+.3;q<X;q+=.55)box(q,14.6,side*12.1,.07,.05,1.2,rail)
 guard(x,14.55,side*12.72,X,side*12.72,1.1,1.85)
 wire(x+1,12.2,side*wall(x+1),x+1,14.45,side*12.5,.15,steel)
 }
 mark('catwalk '+(a+2)+' '+side)
 ladder(a+2,14.55,side*11.62,1.5)
 box(b-1.2,15.3,side*11.75,.9,1.1,.36,house)
 add(new T.TorusGeometry(.36,.12,6,12),b-3,15.35,side*11.72,red)
 }
 // Folding safety nets where no walkway protects the edge.
 for(const [a,b] of side>0?[[-74,-66],[-1,8],[66,74]]:[[-74,-66],[66,74]])for(let x=a;x<b;x+=3){
 const X=Math.min(b,x+3)
 mark('net '+x+' '+side)
 for(const q of [x,X])wire(q,15.4,side*11.5,q,15,side*13.3,.09,iron)
 for(let j=1;j<=4;j++)wire(x,15.4-j*.1,side*(11.5+j*.45),X,15.4-j*.1,side*(11.5+j*.45),.045,rope)
 for(let q=x+.5;q<X;q+=.5)wire(q,15.4,side*11.5,q,15,side*13.3,.035,rope)
 }
 // Oval floats lashed below the walkway.
 for(const x of [-51,-44,-21,-10,17,38,44,50]){
 mark('float '+x+' '+side)
 add(new T.TorusGeometry(.72,.2,6,14).scale(1.45,.8,1).rotateX(side*.2),x,13.55,side*11.55,canvas)
 for(let d=-.7;d<=.7;d+=.35)box(x+d,13.55,side*11.55,.05,.9,.06,wood())
 wire(x-.6,14.4,side*11.6,x+.6,12.9,side*11.75,.05,rope)
 }
 // Whip aerials tilt clear of flying operations.
 for(const x of [-36,34]){
 mark('whip '+x+' '+side)
 round(x,14.8,side*13.2,.2,.7,canvas);wire(x,15,side*13.2,x+.6,21.5,side*14.6,.09,iron)
 for(const h of [.33,.66])wire(x+.6*h-.5,15+6.5*h,side*(13.2+1.4*h),x+.6*h+.5,15+6.5*h,side*(13.2+1.4*h),.05,iron)
 }
 }
 function wood(){return 0x826b50}

 // Island. Three stepped levels stand on the starboard deck edge.
 const Z=-10
 mark('house -3 16')
 block(-3,15.9,Z,9.6,2.05,3.6,house,.6)
 for(const y of [16.15,19.3])for(const side of sides)wire(-12,y,Z+side*2.06,6,y,Z+side*2.06,.13,steel)
 for(const side of sides){
 const f=Z+side*2.08
 for(const x of [-10.6,-4.6,2.6]){
 box(x,17.2,f,.98,2.1,.12,steel);box(x,17.2,f+side*.07,.76,1.86,.06,house)
 box(x+.27,17.2,f+side*.13,.08,.3,.08,iron);box(x,18.36,f+side*.16,1.25,.08,.34,iron)
 }
 for(const x of [-8.8,-7.2,-2.8,-1,.8,4.6]){
 add(new T.CylinderGeometry(.33,.33,.14,12).rotateX(pi/2),x,17.8,f,iron)
 add(new T.CylinderGeometry(.23,.23,.2,12).rotateX(pi/2),x,17.8,f,glass)
 box(x,18.2,f+side*.12,.72,.06,.2,iron)
 }
 for(const x of [-6,.2,5.6]){
 box(x,16.85,f+side*.1,.72,1.1,.24,steel)
 for(let q=0;q<4;q++)box(x,16.5+q*.23,f+side*.24,.6,.06,.05,iron)
 }
 wire(-9.7,16,f+side*.1,-9.7,19.4,f+side*.1,.13,steel);wire(1.7,16,f+side*.1,1.7,19.4,f+side*.1,.1,iron)
 add(new T.TorusGeometry(.4,.13,6,14),-3.7,17,f+side*.12,red)
 ladder(6,16,f+side*.14,3.5)
 }
 // Walkway around the lower roof.
 box(-3,19.62,Z,20.4,.22,5.3,iron);box(-3,19.75,Z,20.2,.06,5.1,steel)
 for(const side of sides){
 guard(-13,19.75,Z+side*2.55,7,Z+side*2.55)
 for(let x=-12;x<7;x+=3)wire(x,18.6,Z+side*2.05,x,19.5,Z+side*2.6,.13,steel)
 }
 guard(-13.1,19.75,Z-2.55,-13.1,Z+2.55);guard(7.1,19.75,Z-2.55,7.1,Z+2.55)
 mark('house -5 19')
 block(-5.5,19.7,Z,6.2,1.85,3.7,house,.6)
 for(const side of sides){
 const f=Z+side*1.88
 for(let x=-10.4;x<0;x+=1.36){
 box(x,22,f,1.12,1.04,.12,iron);box(x,22,f+side*.05,.94,.86,.1,glass)
 box(x,22,f+side*.12,.05,.86,.05,steel);box(x,22.62,f+side*.17,1.2,.07,.36,steel)
 }
 box(-1.9,20.8,f+side*.02,.9,1.95,.1,steel)
 for(const x of [-9,-6.4,-4])add(new T.CylinderGeometry(.24,.24,.16,10).rotateX(pi/2),x,20.7,f,glass)
 box(-7.7,20.55,f+side*.12,.9,.8,.24,steel)
 ladder(-.2,19.75,f+side*.12,3.6)
 }
 for(let z=-1;z<=1;z+=.68)box(-11.72,22,Z+z,.1,.9,.52,glass)
 // Bridge wings carry signal lamps and binoculars.
 box(-5.4,23.46,Z,13.6,.2,5.9,iron);box(-5.4,23.58,Z,13.4,.06,5.7,steel)
 for(const side of sides){
 guard(-12.1,23.6,Z+side*2.85,1.3,Z+side*2.85)
 for(let x=-11.4;x<-4.6;x+=.98)box(x,24.12,Z+side*2.9,.9,.92,.05,x%2>-1?0xb9b09a:0xc6bda7)
 for(const x of [-10.4,-3.2]){
 round(x,24.05,Z+side*2.35,.09,1,iron)
 add(new T.CylinderGeometry(.34,.28,.46,12).rotateX(pi/2),x,24.7,Z+side*2.42,base)
 add(new T.CylinderGeometry(.29,.29,.05,12).rotateX(pi/2),x,24.7,Z+side*2.67,0xaac3c4)
 }
 round(-7.2,24.05,Z+side*2.35,.08,.95,iron);box(-7.2,24.62,Z+side*2.45,.32,.16,.5,charcoal)
 }
 guard(1.3,23.6,Z-2.85,1.3,Z+2.85)
 mark('house -8 23')
 block(-7.9,23.55,Z,3.3,1.7,2.55,house,.7)
 for(const side of sides)for(let x=-10.3;x<-5.1;x+=1.05){
 box(x,25.15,Z+side*1.72,.9,.94,.1,iron);box(x,25.15,Z+side*1.77,.74,.78,.08,glass)
 }
 for(let z=-1.05;z<=1.05;z+=.7){
 box(-11.22,25.15,Z+z,.1,.94,.62,iron);box(-11.27,25.15,Z+z,.08,.78,.48,glass)
 }
 box(-8.1,26.2,Z,7.6,.2,4.2,iron)
 // Open bridge: canvas dodger, compass, chart table and gun director.
 for(const side of sides){
 guard(-11.8,26.3,Z+side*2,-4.4,Z+side*2,1.05,1.5)
 for(let x=-11.4;x<-4.6;x+=.95)box(x,26.8,Z+side*2.04,.9,.86,.05,x%2>-1?0xc6bda7:0xb5ab93)
 }
 for(let z=-1.5;z<=1.6;z+=1)box(-11.85,26.85,Z+z,.05,.95,.94,0xc0b69f)
 round(-10.3,26.8,Z,.26,1,wood());add(new T.SphereGeometry(.27,10,6),-10.3,27.36,Z,0xa98b4d)
 box(-9,26.7,Z+1,.9,.8,.6,house)
 round(-7.4,27,Z,.85,1.3,house);round(-7.4,27.75,Z,1,.24,iron)
 box(-7.4,28.3,Z,1.5,.95,1.4,base)
 add(new T.CylinderGeometry(.16,.16,3.3,10).rotateX(pi/2),-7.7,28.5,Z,steel)
 for(const side of sides)add(new T.CylinderGeometry(.2,.2,.12,10).rotateX(pi/2),-7.7,28.5,Z+side*1.66,glass)
 // Searchlight platforms abreast the funnel.
 for(const side of sides){
 mark('lamp 0 '+side)
 const z=Z+side*3.7
 wire(1.2,23.4,Z+side*2.6,.6,24,z,.2,steel);wire(-.4,23.4,Z+side*2.6,.4,24,z,.2,steel)
 round(.5,24.1,z,.85,.16,iron)
 add(new T.CylinderGeometry(.85,.85,.7,14,1,true),.5,24.5,z,base)
 for(const d of [-.52,.52])box(.5+d,24.95,z,.09,1.1,.24,iron)
 add(new T.CylinderGeometry(.48,.42,.7,16).rotateX(pi/2),.5,25.35,z,base)
 add(new T.CylinderGeometry(.42,.42,.06,16).rotateX(pi/2),.5,25.35,z+side*.37,0xb7cdca)
 }

 // Oval funnel with an open cap, steam pipes, grab rails and a ladder.
 mark('funnel 4')
 const oval=(r,h,y,c,t=r,open=false)=>add(new T.CylinderGeometry(t,r,h,24,1,open).scale(1.12,1,.92),4,y,Z,c)
 oval(2.25,1,20.2,iron,2.05);oval(1.95,6.2,23.2,base,1.8);oval(1.83,1.1,26.4,charcoal,1.95,true)
 oval(1.6,.1,26.3,0x0a0d0d);oval(2,.18,26.95,iron,2.02,true)
 for(const y of [21.6,23.3,25])oval(1.97,.12,y,steel)
 for(let j=-2;j<=2;j++){
 box(4+j*.62,26.85,Z,.07,.12,3.2,iron);box(4,26.85,Z+j*.52,3.8,.12,.07,iron)
 }
 for(const side of sides){
 round(5.75,23.4,Z+side*1.35,.17,7.4,steel);round(5.75,27.15,Z+side*1.35,.24,.2,iron)
 round(2.5,23.2,Z+side*1.5,.11,6.8,iron)
 for(const y of [21.4,24.4])box(5.5,y,Z+side*1.35,.5,.12,.5,iron)
 wire(4,26.2,Z+side*1.7,6.8,19.8,Z+side*2.4,.06,iron)
 }
 for(const d of [-.3,.3])wire(6.35,19.8,Z+d,6.1,26.9,Z+d,.07,iron)
 for(let y=20.2;y<26.8;y+=.45)box(6.34-(y-19.8)*.035,y,Z,.06,.05,.6,iron)
 // Siren on its own bracket.
 add(new T.CylinderGeometry(.2,.1,.6,10).rotateZ(pi/2),1.8,25.6,Z+.6,0xa98b4d);box(2.1,25.35,Z+.6,.6,.08,.2,iron)

 // Lattice mast with radar, yard, signal halyards and masthead lights.
 mark('mast -5')
 const M=-3.6,half=y=>1.25-(y-23.5)*.075
 const corner=(j,y)=>[M+[-1,1,1,-1][j]*half(y),y,Z+[-1,-1,1,1][j]*half(y)]
 for(let j=0;j<4;j++){
 wire(...corner(j,23.5),...corner(j,35),.2,iron)
 for(let y=23.5;y<34.4;y+=1.64){
 const q=(j+1)%4
 wire(...corner(j,y),...corner(q,y+1.64),.075,steel);wire(...corner(q,y),...corner(j,y+1.64),.075,steel)
 wire(...corner(j,y+1.64),...corner(q,y+1.64),.09,iron)
 }
 }
 for(const [y,r] of [[29.9,1.75],[34.9,1.35]]){
 round(M,y,Z,r,.16,iron)
 for(let j=0;j<8;j++){
 const a=j*pi/4,b=a+pi/4
 wire(M+r*Math.cos(a),y,Z+r*Math.sin(a),M+r*Math.cos(a),y+.95,Z+r*Math.sin(a),.06,rail)
 wire(M+r*Math.cos(a),y+.95,Z+r*Math.sin(a),M+r*Math.cos(b),y+.95,Z+r*Math.sin(b),.05,rail)
 }
 }
 round(M,37,Z,.13,4.4,iron,.07)
 // Open-mesh air warning aerial.
 for(let j=-5;j<=5;j++)wire(M-.45,35.6,Z+j*.42,M-.45,37.7,Z+j*.42,.05,steel)
 for(let j=0;j<=5;j++)wire(M-.45,35.6+j*.42,Z-2.1,M-.45,35.6+j*.42,Z+2.1,.05,steel)
 for(const z of [-1.3,1.3])for(const y of [36,37.3]){box(M-.75,y,Z+z,.5,.06,.06,iron);box(M-.98,y,Z+z,.05,.05,.8,iron)}
 for(const z of [-1.2,1.2])wire(M,36.4,Z,M-.45,36.6,Z+z,.09,iron)
 // Surface search dish on the lower platform.
 round(M-1.05,30.5,Z,.14,1.1,iron)
 add(new T.SphereGeometry(.95,12,5,0,pi*2,0,.85).rotateZ(pi/2).scale(1,.62,1.2),M-.55,31.25,Z,steel)
 wire(M-1.1,31.2,Z,M-1.8,31.25,Z,.06,iron)
 for(const y of [32.4,33.7])box(M,y,Z,.2,.2,y>33?5.2:8.4,iron)
 for(const side of sides){
 wire(M,34.6,Z,M,32.5,Z+side*4.1,.055,iron);round(M,32.75,Z+side*4.1,.13,.35,0xd8c98e)
 // Signal flags on the halyards.
 for(const [off,seed] of [[2.6,0],[3.7,4]]){
 const foot=[-2,23.7,Z+side*2.75]
 wire(M,32.3,Z+side*off,...foot,.035,rope)
 for(let q=0;q<4;q++){
 const u=.13+q*.15,v=u+.1,at=k=>[M+(foot[0]-M)*k,32.3+(foot[1]-32.3)*k,Z+side*off+(foot[2]-Z-side*off)*k]
 const a=at(u),b=at(v),c=[red,yellow,0x2f5377,canvas,0x2f5377,red,canvas,yellow][q+seed]
 panel(a,b,[b[0]+1.15,b[1]-.1,b[2]+side*.24],[a[0]+1.15,a[1]-.1,a[2]+side*.3],c)
 }
 }
 }
 for(const y of [35.1,38.9])add(new T.SphereGeometry(.14,8,5),M,y+.2,Z,0xd8c98e)
 // Homing beacon drum at the truck.
 round(M,39,Z,.36,.7,canvas);round(M,39.4,Z,.42,.08,iron)
 mark('')

 // Air group. Folded aircraft crowd the port side; the lift brings up another.
 function park(x,y,z,yaw,folded,lashed=true){
 mark('airframe '+x+' '+z)
 for(const [g,c] of airframe(folded))turn(g.clone(),x,y,z,yaw,c)
 if(!lashed)return
 const s=Math.sin(yaw),k=Math.cos(yaw)
 for(const [a,b] of [[-1.3,2.7],[-1.3,-2.7],[3.6,.9]]){
 const at=(u,v)=>[x+u*k+v*s,z-u*s+v*k],p=at(a,b*.5),q=at(a+.3,b)
 wire(p[0],y+1.1,p[1],q[0],y+.05,q[1],.035,rope)
 }
 }
 for(let j=0;j<6;j++)park(-27+j*5.3,16,6.9,-.95,true)
 park(-59,16,4.2,0,false);park(-52,16,-5.4,-.12,false);park(13.4,16,-6,.5,false)
 park(-23.5,16,-6.6,.8,true)
 park(36,9.74,.4,0,true,false)
 park(18.4,9.1,4.4,.25,true,false);park(-31.7,9.1,-4.6,2.9,true,false)

 // Flight deck vehicles and stores.
 const wheel=(x,y,z,r=.3)=>{
 add(new T.CylinderGeometry(r,r,.22,12).rotateX(pi/2),x,y,z,charcoal)
 add(new T.CylinderGeometry(r*.5,r*.5,.25,8).rotateX(pi/2),x,y,z,canvas)
 }
 function tractor(x,z){
 mark('gear '+x+' '+z)
 box(x,16.55,z,2.3,.5,1.25,yellow);box(x-.75,16.95,z,.8,.42,1.05,yellow);box(x-1.18,16.8,z,.06,.5,.9,charcoal)
 for(let q=0;q<4;q++)box(x-1.22,16.62+q*.12,z,.04,.04,.85,canvas)
 box(x+.45,16.95,z,.5,.14,.7,charcoal);box(x+.72,17.25,z,.1,.6,.7,charcoal)
 wire(x-.3,16.95,z,x-.05,17.4,z,.05,iron);add(new T.TorusGeometry(.19,.03,5,12).rotateY(pi/2).rotateZ(.5),x-.05,17.42,z,charcoal)
 for(const side of sides){wheel(x-.72,16.32,z+side*.62);wheel(x+.72,16.36,z+side*.62,.36)}
 wire(x+1.15,16.4,z,x+2.5,16.25,z,.07,iron)
 }
 tractor(-41,-2.4);tractor(9.2,.6);tractor(-15,-1.8)
 for(const [x,z] of [[-46.5,-7.5],[-35.6,-7.8],[8.4,-3.2]]){
 mark('gear '+x+' '+z)
 box(x,16.42,z,2.6,.12,1,iron)
 for(const d of [-.9,.9])for(const side of sides)wheel(x+d,16.22,z+side*.5,.21)
 for(const side of sides){
 add(new T.CylinderGeometry(.2,.2,1.35,10).rotateZ(pi/2),x-.1,16.7,z+side*.25,0x4f5943)
 add(new T.SphereGeometry(.2,10,6).scale(1.7,1,1),x-.78,16.7,z+side*.25,0x4f5943)
 add(new T.CylinderGeometry(.2,.06,.4,8).rotateZ(-pi/2),x+.76,16.7,z+side*.25,0x4f5943)
 box(x+.88,16.7,z+side*.25,.34,.48,.04,iron);box(x+.88,16.7,z+side*.25,.34,.04,.48,iron)
 box(x-.35,16.7,z+side*.25,.1,.42,.42,yellow)
 }
 wire(x-1.3,16.4,z,x-2.2,16.75,z,.06,iron)
 }
 // Fuel bowser and the crash crew's hose cart.
 mark('gear 16.4 2')
 add(new T.CylinderGeometry(.55,.55,2,14).rotateZ(pi/2),16.4,17.05,2,0x7a8075)
 for(const x of [15.7,16.4,17.1])add(new T.CylinderGeometry(.57,.57,.08,14).rotateZ(pi/2),x,17.05,2,iron)
 box(16.4,16.5,2,2.4,.12,.95,iron)
 for(const d of [-.75,.75])for(const side of sides)wheel(16.4+d,16.26,2+side*.52,.25)
 for(let q=0;q<4;q++)add(new T.TorusGeometry(.36-.045*q,.05,5,14).rotateY(pi/2),17.72,16.9,2,charcoal)
 mark('gear 9.6 -7.6')
 box(9.6,16.6,-8.2,1.9,.6,.95,red);box(9.6,17,-8.2,1.5,.2,.8,canvas)
 for(const d of [-.6,.6])for(const side of sides)wheel(9.6+d,16.25,-8.2+side*.5,.24)
 add(new T.CylinderGeometry(.33,.33,.7,12).rotateX(pi/2),9.3,17.3,-8.2,rope)
 for(const d of [-.5,.5])add(new T.CylinderGeometry(.13,.13,.7,8),9.6+d*1.5,17.1,-7.95,red)
 // Crash crane beside the island.
 mark('crane 9 -10')
 round(9.4,17,-10.4,.5,2.2,yellow);round(9.4,18.2,-10.4,.62,.24,iron)
 for(const side of sides){
 wire(9.4,18.2,-10.4+side*.4,16.6,21.2,-10.2+side*.12,.13,yellow);wire(9.4,19.3,-10.4+side*.3,16.6,21.4,-10.2+side*.12,.1,yellow)
 }
 for(let q=0;q<8;q++){
 const u=q/8,v=(q+1)/8,at=(k,h)=>[9.4+7.2*k,h?19.3+2.1*k:18.2+3*k,-10.4+.2*k]
 wire(...at(u,q%2),...at(v,(q+1)%2),.07,yellow)
 }
 wire(16.6,21.2,-10.2,16.6,17.8,-10.2,.05,charcoal);add(new T.TorusGeometry(.17,.05,5,10,4.6),16.6,17.6,-10.2,iron)
 mark('')

 // Hull fittings: waterline guard, side ladders and discharge pipes.
 hullTrim(width)
 // Stowed accommodation ladder below the port walkway.
 mark('gangway 0 1')
 box(0,10.6,10.25,9,.3,.9,house)
 for(let q=0;q<22;q++)box(-4.4+q*.42,10.82,10.25,.08,.14,.86,iron)
 guard(-4.5,10.7,10.72,4.5,10.72,.7,1.5)
 mark('')
}
