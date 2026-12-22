import * as T from 'three'
import {capitalShip} from './capital'

// Battleship upperworks: four trained triple turrets, a stepped bridge with a
// fire-control tower, wing batteries, and a fighter catapult abaft the funnel.
// The bow is at -x. Parts named "mount" turn with the main battery.
const pi=Math.PI,sides=[-1,1],planking=0x7d6a51
export function buildBattleship({add,panel,boats,aerial,stay,mark,height,width,paint}){
 const kit=capitalShip({add,panel,mark,height,width,paint,floor:planking})
 const {box,round,wire,guard,ladder,windows,scuttles,door,searchlight,raft,steel,yellow,rope}=kit
 const {iron,charcoal,glass,canvas,base,house,rail}=paint
 const red=0x9c3a2b,wood=0x826b50,brass=0xa98b4d
 const {small,prism,mirror,platform,storey,turret,signals,dome,catapult,crane,foredeck}=kit
 for(const x of [-49,-34,34,49])turret(x,Math.abs(x)===34?15:10,Math.abs(x)===34)

 // First level. Three bays fail separately under a hit.
 const wall=8.4
 const bays=[['-19',[[-28,4.6],[-25,wall],[-9.5,wall]]],['0',[[-9.5,wall],[9.5,wall]]],['19',[[9.5,wall],[25,wall],[28,4.6]]]]
 for(const [name,half] of bays){
 mark('house '+name+' 9')
 prism(mirror(half as number[][]),9,3.4,house,planking)
 const a=Math.max(-24.6,half[0][0] as number),b=Math.min(24.6,half.at(-1)[0] as number)
 for(const side of sides){
 scuttles(a+1,b-1,11.1,side*(wall+.05),side,2.15)
 for(let x=a+3;x<b;x+=7.6){door(x,9.05,side*(wall+.05),side);box(x+1.6,10.3,side*(wall+.12),.8,.9,.22,steel)}
 wire(a,12.35,side*(wall+.06),b,12.35,side*(wall+.06),.2,iron)
 wire(a,9.2,side*(wall+.05),b,9.2,side*(wall+.05),.14,steel)
 wire(a,11.95,side*(wall+.12),b,11.95,side*(wall+.12),.1,rope)
 guard(a,12.4,side*(wall-.1),b,side*(wall-.1),.78,1.5)
 raft(a+5.2,10.2,side*(wall+.3),false)
 }
 mark('')
 }
 for(const side of sides){
 mark('stairs -27 '+side)
 for(const [x,d] of [[-24.8,1],[24.8,-1]]){
 for(let q=0;q<9;q++)box(x+d*q*.24,9.2+q*.38,side*8.9,.28,.07,.9,iron)
 for(const z of [8.45,9.35]){wire(x-d*.15,9.05,side*z,x+d*2.05,12.4,side*z,.1,steel);wire(x-d*.15,9.9,side*z,x+d*2.05,13.2,side*z,.055,rail)}
 }
 }

 // Wing batteries: triple 152 mm houses at the corners, 90 mm mounts between.
 for(const side of sides){
 for(const x of [-21.4,21.6]){
 mark('turret '+x+' '+side)
 const z=side*6.55,lead=Math.sign(x)*.42,spin=(u,v)=>[x+u*Math.sin(lead)+v*Math.cos(lead),z+side*(u*Math.cos(lead)-v*Math.sin(lead))]
 round(x,12.7,z,1.95,.7,steel,1.95,20);round(x,13.08,z,2.05,.12,iron,2.05,20)
 const low=mirror([[2,1.2],[1,1.75],[-1.6,1.6],[-2.2,.9]]),high=mirror([[1.2,1.1],[.6,1.45],[-1.6,1.35],[-2,.8]])
 for(let j=0;j<8;j++){
 const k=(j+1)%8,p=(q,y)=>{const [X,Z]=spin(q[0],q[1]);return [X,y,Z]}
 panel(p(low[j],13.1),p(low[k],13.1),p(high[k],14.75),p(high[j],14.75),house)
 wire(...p(high[j],14.75),...p(high[k],14.75),.08,steel)
 }
 for(let j=0;j<3;j++){
 const p=q=>{const [X,Z]=spin(q[0],q[1]);return [X,14.75,Z]}
 panel(p(high[j]),p(high[j+1]),p(high[(6-j)%8]),p(high[7-j]),0xa3adaa)
 }
 round(x,14.9,z,.38,.3,iron)
 for(const v of [-.78,0,.78]){
 const a=spin(1.5,v),m=spin(3.4,v),b=spin(6.1,v)
 add(new T.SphereGeometry(.34,8,6),a[0],14,a[1],0xa89a7c)
 wire(a[0],14,a[1],m[0],14.35,m[1],.36,base);wire(m[0],14.35,m[1],b[0],14.85,b[1],.24,steel)
 const e=spin(6.25,v);wire(b[0],14.84,b[1],e[0],14.88,e[1],.32,charcoal)
 }
 }
 for(const x of [-15.2,-10.6,12.6,16.9])dome(x,side,6.9)
 }

 // Armoured conning tower ahead of the bridge.
 mark('house -24 12')
 round(-23.7,14.6,0,2.35,4.4,house,2.2,22);round(-23.7,16.9,0,2.4,.24,iron,2.4,22)
 for(let j=0;j<9;j++){
 const a=pi+(j-4)*.34
 box(-23.7+2.27*Math.cos(a),15.9,2.27*Math.sin(a),.34,.26,.34,charcoal)
 }
 round(-23.7,17.5,0,1.5,1,base,1.4,18)
 add(new T.CylinderGeometry(.42,.42,5.2,14).rotateX(pi/2),-23.7,17.8,0,base)
 for(const side of sides)add(new T.CylinderGeometry(.5,.5,.5,14).rotateX(pi/2),-23.7,17.8,side*2.6,house)

 // Bridge structure. Each storey steps back and carries its own walkway.
 storey('-15 12',-14.8,6.6,4.4,12.4,3.6)
 for(const side of sides){
 scuttles(-20,-9.4,14.7,side*4.45,side,1.6);door(-17.4,12.45,side*4.45,side);door(-11.6,12.45,side*4.45,side)
 ladder(-9,12.45,side*4.6,3.5)
 for(const x of [-19.6,-14.6,-10])box(x,13.2,side*4.55,.7,.9,.22,steel)
 }
 platform(mirror([[-21.6,4.4],[-20,6],[-8,6],[-7.8,3]]),16.1)
 storey('-16 16',-15.6,5.2,3.6,16.1,3.5)
 for(const side of sides){
 windows(-20,-11.4,18.3,side*3.65,side);door(-12.6,16.15,side*3.65,side)
 for(const x of [-20.5,-11.2])wire(x,16.2,side*3.7,x,19.4,side*7.1,.2,steel)
 mark('battery -9.6 '+side)
 const k=small(-9.7,16.1,0,.72)
 add(new T.CylinderGeometry(1.05,1.05,.72,14,1,true),-9.7,16.5,side*4.7,base)
 k.aagun(0,0,side*6.53,side,true,1.4)
 mark('house -16 16')
 }
 // Navigating bridge. The wings reach the ship's side.
 storey('-16 20',-16,5.4,7.45,19.6,3.4,1.5)
 for(const side of sides){
 windows(-20,-12,21.6,side*7.5,side,1,1.05);door(-11.4,19.7,side*7.4,side)
 for(const x of [-19,-15])box(x,20.4,side*7.52,1.2,.7,.12,steel)
 }
 for(let z=-5.4;z<=5.4;z+=1.08){
 box(-21.45,21.6,z,.1,1.2,.94,iron);box(-21.5,21.6,z,.08,1.02,.78,glass);box(-21.62,22.3,z,.3,.06,1,steel)
 }
 platform(mirror([[-21.8,6.1],[-20.3,7.75],[-11.2,7.75],[-10.2,6.4]]),23.2)
 for(const side of sides){
 for(let x=-20;x<-11.4;x+=.94)box(x,23.62,side*7.8,.9,.72,.05,Math.round(x)%2?0xb9b09a:0xc6bda7)
 mark('lamp -13 '+side)
 round(-12.2,23.7,side*6.8,.09,1,iron)
 add(new T.CylinderGeometry(.34,.28,.44,12).rotateX(pi/2),-12.2,24.3,side*6.9,base)
 add(new T.CylinderGeometry(.29,.29,.05,12).rotateX(pi/2),-12.2,24.3,side*7.14,0xaac3c4)
 mark('house -16 20')
 }
 storey('-16 23',-16,3.9,3.6,23.2,2.9,.9)
 for(const side of sides){windows(-18.8,-13.2,24.9,side*3.65,side,.95,.76);door(-12.9,23.25,side*3.62,side)}
 for(let z=-2.3;z<=2.3;z+=.92){box(-19.95,24.9,z,.1,.92,.8,iron);box(-20,24.9,z,.08,.76,.66,glass)}
 platform(mirror([[-20.4,3],[-19.4,4.1],[-12.6,4.1],[-11.8,3]]),26.2)
 round(-19.3,26.7,0,.22,.9,wood);add(new T.SphereGeometry(.24,10,6),-19.3,27.2,0,brass)
 for(const side of sides){
 box(-18.6,26.62,side*2.6,.7,.7,.5,house)
 round(-17.6,26.7,side*3.5,.07,.9,iron);box(-17.6,27.2,side*3.6,.28,.15,.46,charcoal)
 for(let z=.5;z<3;z+=.9)box(-20.3,26.62,side*z,.05,.7,.84,0xc0b69f)
 }
 // Fire-control tower with a trained director and long rangefinder.
 mark('house -15 26')
 round(-15.4,28,0,2.1,3.7,house,1.85,20)
 for(const y of [27.4,28.8])for(let j=0;j<8;j++){
 const a=j*pi/4+.2;box(-15.4+1.98*Math.cos(a),y,1.98*Math.sin(a),.3,.3,.3,charcoal)
 }
 ladder(-13.45,26.3,0,3.5,false)
 round(-15.4,29.95,0,2.75,.2,iron,2.75,22)
 for(let j=0;j<14;j++){
 const a=j*pi/7,b=a+pi/7,p=(q,y)=>[-15.4+2.65*Math.cos(q),y,2.65*Math.sin(q)]
 wire(...p(a,30),...p(a,30.75),.06,rail);wire(...p(a,30.75),...p(b,30.75),.05,rail);wire(...p(a,30.4),...p(b,30.4),.04,rail)
 }
 mark('house -15 30')
 round(-15.4,31.1,0,1.75,2.1,base,1.6,20);box(-15.7,32.7,0,2.7,1.25,2.6,house)
 add(new T.CylinderGeometry(.42,.42,8.2,14).rotateX(pi/2),-15.7,32.8,0,base)
 for(const side of sides){
 box(-15.7,32.8,side*4.1,1.05,1.02,.85,house);box(-16.26,32.85,side*4.1,.08,.42,.5,glass)
 box(-17.08,32.8,side*.8,.08,.34,.6,glass)
 }
 // Radar screen above the director.
 for(let j=-4;j<=4;j++)wire(-15.8,33.6,j*.4,-15.8,34.8,j*.4,.045,iron)
 for(let j=0;j<=3;j++)wire(-15.8,33.6+j*.4,-1.6,-15.8,33.6+j*.4,1.6,.045,iron)
 for(const z of [-1,1])wire(-15.2,33.3,z,-15.8,34.1,z,.09,iron)

 // Tripod foremast, with a lookout top and signal yards.
 mark('mast -9')
 const top=39,M=-9.2
 round(M,(23+top)/2,0,.42,top-23,steel,.16)
 for(const side of sides){
 wire(M+2.6,16.2,side*2.7,M,31.5,side*.25,.3,steel)
 for(const u of [.3,.55,.8])wire(M+2.6*(1-u),16.2+15.3*u,side*(2.7-2.45*u),M,16.2+15.3*u,0,.09,iron)
 }
 round(M,19.6,0,.46,7.2,steel)
 for(let y=17;y<31;y+=.6)box(M+.5,y,0,.1,.06,.56,iron)
 round(M,31.6,0,1.15,.16,iron,1.15,16);add(new T.CylinderGeometry(1.1,1,.85,16,1,true),M,32.1,0,base)
 for(const [y,l] of [[34.6,4.7],[36.6,2.9]]){
 wire(M,y,-l,M,y,l,.17,iron)
 for(const side of sides){wire(M,y+1.1,0,M,y,side*l*.92,.045,iron);round(M,y+.2,side*l*.95,.1,.3,0xd8c98e)}
 }
 round(M,top,0,.26,.5,canvas)
 signals(M,34.5,[-10.8,23.3],2.2)

 // Trunked funnel with a clinker screen, steam pipes and searchlights.
 mark('funnel 8')
 const F=8
 const oval=(r,h,y,c,t=r,open=false,dx=0)=>add(new T.CylinderGeometry(t,r,h,30,1,open).scale(1.22,1,.84),F+dx,y,0,c)
 oval(4,1.3,13,iron,3.7);oval(3.55,13.4,20,base,3.35);oval(3.38,2.2,27.6,charcoal,3.62,true)
 oval(3.2,.1,27.2,0x080a0b);oval(3.72,.24,28.7,iron,3.76,true)
 for(const y of [15.6,18.4,21.2,24])oval(3.6-(y-14)*.012,.13,y,steel)
 for(let j=-3;j<=3;j++){box(F+j*1.05,28.55,0,.08,.16,5.6,iron);box(F,28.55,j*.78,7.8,.16,.08,iron)}
 for(const side of sides){
 for(const [dx,z,h] of [[4.35,.9,28.4],[-4.4,.8,27.6],[2.9,2.35,29.2]]){
 round(F+dx,(12.6+h)/2,side*z,.17,h-12.6,steel,.17,8);round(F+dx,h,side*z,.25,.22,iron,.25,8)
 for(const y of [16,20,24])box(F+dx*.96,y,side*z*.96,.5,.1,.4,iron)
 }
 wire(F,27,side*2.8,F-6.6,12.6,side*4.2,.05,iron);wire(F,27,side*2.8,F+6.4,12.6,side*4.2,.05,iron)
 for(const d of [-.25,.25])wire(F+d-1.4,13,side*3.15,F+d-1.4,28.6,side*2.95,.06,iron)
 for(let y=13.6;y<28.4;y+=.5)box(F-1.4,y,side*(3.12-(y-13)*.011),.5,.05,.06,iron)
 for(const [dx,y] of [[-2.2,21.5],[2.4,21.5]]){
 mark('lamp '+dx+' '+side)
 round(F+dx,y,side*4.15,.95,.14,iron,.95,14);wire(F+dx,y-1.6,side*2.9,F+dx,y,side*4.5,.16,steel)
 for(let j=0;j<8;j++){const a=j*pi/4,b=a+pi/4;wire(F+dx+.9*Math.cos(a),y+.6,side*4.15+.9*Math.sin(a),F+dx+.9*Math.cos(b),y+.6,side*4.15+.9*Math.sin(b),.045,rail);wire(F+dx+.9*Math.cos(a),y,side*4.15+.9*Math.sin(a),F+dx+.9*Math.cos(a),y+.6,side*4.15+.9*Math.sin(a),.045,rail)}
 searchlight(F+dx,y+.05,side*4.15,side)
 mark('funnel 8')
 }
 }

 // Between bridge and funnel: vents, lockers, boat booms and skylights.
 mark('gear -3 0')
 for(const [x,z] of [[-5.6,-2.4],[-5.6,2.4],[-1.4,-3],[-1.4,3],[1.8,-2.2],[1.8,2.2]]){
 round(x,13.3,z,.42,1.7,house);round(x,14.2,z,.8,.34,house,.5,14);round(x,13.98,z,.82,.1,iron,.82,14)
 }
 box(-3.4,12.8,0,3,.8,2.4,steel)
 for(let j=0;j<5;j++)box(-4.5+j*.56,13.25,0,.44,.08,2,glass)
 for(const side of sides){
 for(let j=0;j<4;j++)box(-6+j*2.6,12.75,side*5,1.2,.7,.7,j%2?house:steel)
 }
 mark('');boats(-3.6,11.7,9.9);boats(5.1,11.7,9.9)

 catapult(15.4,.68);crane(12.9,-3.4)

 // After control position and tripod mainmast.
 storey('24 12',23.8,3.9,4.2,12.4,3.6,.9)
 for(const side of sides){scuttles(21.4,26.4,14.6,side*4.25,side,1.5);door(24.6,12.45,side*4.25,side);ladder(27.2,12.45,side*3.2,3.5)}
 platform(mirror([[19.4,3.6],[20.4,4.9],[27.2,4.9],[28.2,3.6]]),16.1)
 storey('24 16',23.6,2.7,2.4,16.1,2.8,.7)
 for(const side of sides){
 windows(21.6,25.6,17.7,side*2.45,side,.9,.7)
 mark('battery 26.6 '+side)
 add(new T.CylinderGeometry(.92,.92,.66,14,1,true),26.7,16.45,side*3.7,base)
 small(26.7,16.1,0,.66).aagun(0,0,side*5.6,side,true,1.35)
 mark('house 24 16')
 }
 platform(mirror([[20.4,1.8],[21.2,2.9],[26,2.9],[26.8,1.8]]),19)
 mark('house 24 19')
 round(24,19.9,0,1.25,1.7,base,1.15,18);box(24.2,21.2,0,2,1,1.9,house)
 add(new T.CylinderGeometry(.34,.34,5.6,14).rotateX(pi/2),24.2,21.3,0,base)
 for(const side of sides){box(24.2,21.3,side*2.8,.85,.84,.7,house);box(24.66,21.33,side*2.8,.08,.34,.42,glass)}
 mark('mast 21')
 const N=20.9
 round(N,24.6,0,.36,17,steel,.13)
 for(const side of sides){
 wire(N-1,16.2,side*3.2,N,25.6,side*.2,.24,steel)
 for(const u of [.35,.65])wire(N-1*(1-u),16.2+9.4*u,side*(3.2-3*u),N,16.2+9.4*u,0,.08,iron)
 wire(N,30.6,side*0,N,29.6,side*3.3,.045,iron)
 }
 wire(N,29.5,-3.6,N,29.5,3.6,.15,iron);round(N,26,0,.95,.14,iron,.95,14)
 for(let y=17;y<25.6;y+=.6)box(N-.42,y,0,.1,.06,.5,iron)
 round(N,33.2,0,.2,.4,canvas)
 mark('')
 aerial(M,36.5,0,N,32.6,0,1.1)
 for(const side of sides){aerial(M,34.5,side*4.3,N,29.4,side*3.3,1.3);aerial(N,29.4,side*3.3,66,height(66)+4.5,side*.4,.9)}
 stay(M,37,[-26,0]);stay(N,31.5,[30,0])

 foredeck(1.35,.05)
 for(const side of sides){
 round(-68.7,height(-68.7)+.16,side*2.2,.5,.3,iron,.5,14)
 for(const [x,z] of [[-60,3.2],[-41.6,6.8],[-39.8,3.1],[41.6,6.6],[56.4,3],[60.2,4.4]]){
 mark('gear '+x+' '+side*z)
 const y=height(x)
 round(x,y+.5,side*z,.3,1,house);round(x,y+1.05,side*z,.6,.24,house,.36,12)
 }
 for(const [x,z] of [[-42.4,2.6],[43,2.8],[57.4,1.6],[-55.4,2]]){
 mark('gear '+x+' '+side*z)
 const y=height(x)
 box(x,y+.2,side*z,1.4,.4,1.1,steel);box(x,y+.44,side*z,1.25,.1,.95,iron);round(x+.3,y+.52,side*z,.16,.08,yellow)
 }
 // Hose reels, bitts and paravanes beside the turrets.
 for(const x of [-37.5,31]){
 mark('gear '+x+' '+side*9)
 add(new T.CylinderGeometry(.42,.42,.8,12).rotateX(pi/2),x,9.75,side*8.8,rope)
 for(const d of [-.45,.45])add(new T.CylinderGeometry(.58,.58,.08,12).rotateX(pi/2),x,9.75,side*8.8+d,iron)
 }
 mark('gear -29.6 '+side*6)
 add(new T.CylinderGeometry(.27,.27,2.3,10).rotateZ(pi/2),-31,9.6,side*7.6,red);box(-30,9.6,side*7.6,.5,.1,1.3,red)
 add(new T.SphereGeometry(.27,10,6),-32.15,9.6,side*7.6,red)
 // Quarterdeck and forecastle light guns in shallow tubs.
 for(const [x,z] of [[-54.6,4.8],[58.6,5.4],[64.6,3.6]]){
 mark('battery '+x+' '+side)
 const y=height(x)
 round(x,y+.12,side*z,1.05,.24,iron,1.05,16)
 add(new T.CylinderGeometry(1.05,1.05,.8,16,1,true),x,y+.62,side*z,base)
 small(x,y+.2,0,.66).aagun(0,0,side*z/.66,side,true,1.4)
 }
 }
 // Jackstaff, stern anchor gear and a quarterdeck companion hatch.
 mark('jack -73')
 wire(-72.6,height(-72.6),0,-73.6,height(-72.6)+4.6,0,.11,iron);round(-73.6,height(-72.6)+4.7,0,.12,.16,brass)
 mark('gear 61 0')
 box(55.2,height(55)+.8,0,2.2,1.6,2,house);door(55.2,height(55)+.02,1.02,1);box(55.2,height(55)+1.65,0,2.5,.14,2.3,iron)
 // Side fittings and docked accommodation ladder.
 kit.hullTrim(width)
 for(const side of sides){
 mark('gangway 28 '+side)
 for(let q=0;q<15;q++)box(27+q*.5,8.4-q*.42,side*(width(27+q*.5)+.36),.44,.07,.7,iron)
 wire(27,8.8,side*(width(27)+.72),34.2,2.9,side*(width(34)+.72),.08,rail);wire(27,8.2,side*(width(27)+.1),34.2,2.3,side*(width(34)+.1),.16,steel)
 for(let q=0;q<15;q+=2)wire(27+q*.5,8.4-q*.42,side*(width(27+q*.5)+.7),27+q*.5,9-q*.42,side*(width(27+q*.5)+.72),.05,rail)
 }
 mark('')
}
