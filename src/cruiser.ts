import * as T from 'three'
import {capitalShip} from './capital'

// Heavy cruiser upperworks: four twin turrets, a tripod bridge, two raked
// funnels with the catapult between them, and a light after control position.
// The bow is at -x. Steel decks and slimmer houses set her apart from the
// battleship at a glance.
const pi=Math.PI,sides=[-1,1],plating=0x59666a
export function buildCruiser({add,panel,boats,aerial,stay,mark,height,width,paint}){
 const kit=capitalShip({add,panel,mark,height,width,paint,floor:plating})
 const {box,round,wire,guard,ladder,windows,scuttles,door,searchlight,raft,steel,yellow,rope}=kit
 const {small,prism,mirror,platform,storey,turret,signals,dome,uptake,catapult,crane,foredeck}=kit
 const {iron,charcoal,glass,canvas,base,house,rail}=paint
 const red=0x9c3a2b,brass=0xa98b4d
 for(const x of [-49,-34,34,49])turret(x,Math.abs(x)===34?15:10,Math.abs(x)===34,.8,[-1.45,1.45])

 // Long low deckhouse in three separately breakable bays.
 const wall=6.1
 const bays:[string,number[][]][]=[['-18',[[-27.2,3],[-24.6,wall],[-9.5,wall]]],['0',[[-9.5,wall],[9.5,wall]]],['18',[[9.5,wall],[25,wall],[27.4,3.4]]]]
 for(const [name,half] of bays){
 mark('house '+name+' 9')
 prism(mirror(half),9,3.4,house,plating)
 const a=Math.max(-24.2,half[0][0]),b=Math.min(24.6,half.at(-1)[0])
 for(const side of sides){
 scuttles(a+1,b-1,11.1,side*(wall+.05),side,2)
 for(let x=a+2.6;x<b;x+=6.9){door(x,9.05,side*(wall+.05),side);box(x+1.5,10.2,side*(wall+.12),.7,.9,.22,steel)}
 wire(a,12.35,side*(wall+.06),b,12.35,side*(wall+.06),.18,iron);wire(a,9.2,side*(wall+.05),b,9.2,side*(wall+.05),.14,steel)
 wire(a,11.95,side*(wall+.12),b,11.95,side*(wall+.12),.09,rope)
 guard(a,12.4,side*(wall-.1),b,side*(wall-.1),.86,1.5)
 raft(a+4.6,10.2,side*(wall+.3),false)
 }
 mark('')
 }
 for(const side of sides)for(const [x,d] of [[-23.8,1],[24.4,-1]]){
 mark('stairs '+x+' '+side)
 for(let q=0;q<9;q++)box(x+d*q*.24,9.2+q*.38,side*6.55,.28,.07,.74,iron)
 for(const z of [6.2,6.92]){wire(x-d*.15,9.05,side*z,x+d*2.05,12.4,side*z,.09,steel);wire(x-d*.15,9.95,side*z,x+d*2.05,13.3,side*z,.055,rail)}
 }
 // Four high-angle guns a side.
 for(const side of sides)for(const x of [-7.4,-3.3,15.4,22.3])dome(x,side,4.75,.86)

 // Bridge. A slim block carries wings out to the ship's side.
 storey('-16 12',-16.4,6.6,3.5,12.4,3.6)
 for(const side of sides){
 scuttles(-21.4,-11.4,14.7,side*3.55,side,1.6);door(-18.8,12.45,side*3.55,side);door(-12.8,12.45,side*3.55,side)
 ladder(-10.6,12.45,side*3.7,3.5);box(-15.8,13.2,side*3.66,.8,.9,.22,steel)
 }
 platform(mirror([[-23.6,2.6],[-21.8,5],[-10,5],[-8.6,3]]),16.1)
 storey('-17 16',-17.2,4.4,2.9,16.1,3.5)
 for(const side of sides){
 windows(-20.6,-14,18.2,side*2.95,side,1,.8);door(-13.6,16.15,side*2.95,side)
 for(const x of [-20.2,-12])wire(x,16.2,side*3,x,19.5,side*5.6,.17,steel)
 mark('battery -11 '+side)
 add(new T.CylinderGeometry(.95,.95,.7,14,1,true),-10.8,16.5,side*3.8,base)
 small(-10.8,16.1,0,.7).aagun(0,0,side*3.8/.7,side,true,1.3)
 mark('house -17 16')
 }
 storey('-16 20',-16.6,5,5.95,19.6,3.4,1.9)
 for(const side of sides){
 windows(-19.6,-12.2,21.6,side*6,side,.98,1.05)
 box(-17.4,20.3,side*6.02,1.1,.65,.12,steel);box(-14,20.3,side*6.02,1.1,.65,.12,steel)
 }
 for(let z=-3.6;z<=3.6;z+=1.02){
 box(-21.65,21.6,z,.1,1.2,.9,iron);box(-21.7,21.6,z,.08,1.02,.74,glass);box(-21.82,22.3,z,.3,.06,.96,steel)
 }
 // Open bridge with canvas screens, compass, chart table and signal lamps.
 platform(mirror([[-22,4.2],[-20,6.25],[-11.4,6.25],[-10.6,5]]),23.2)
 for(const side of sides){
 for(let x=-19.6;x<-11.6;x+=.94)box(x,23.62,side*6.3,.9,.76,.05,Math.round(x)%2?0xb9b09a:0xc6bda7)
 for(let z=.5;z<4;z+=.95)box(-22.02,23.62,side*z,.05,.76,.9,0xc0b69f)
 mark('lamp -13 '+side)
 round(-11.9,23.7,side*5.4,.09,1,iron)
 add(new T.CylinderGeometry(.34,.28,.44,12).rotateX(pi/2),-11.9,24.3,side*5.5,base)
 add(new T.CylinderGeometry(.29,.29,.05,12).rotateX(pi/2),-11.9,24.3,side*5.74,0xaac3c4)
 mark('house -16 20')
 round(-19.4,23.7,side*3.6,.07,.95,iron);box(-19.4,24.2,side*3.7,.28,.15,.46,charcoal)
 }
 round(-20.8,23.7,0,.22,.95,0x826b50);add(new T.SphereGeometry(.24,10,6),-20.8,24.25,0,brass)
 box(-20,23.6,1.4,.8,.76,.6,house)
 storey('-15 23',-15.4,2.6,2.3,23.2,2.7,.7)
 for(const side of sides){windows(-17.2,-13.6,24.8,side*2.35,side,.9,.74);door(-13.3,23.25,side*2.33,side)}
 for(let z=-1.35;z<=1.4;z+=.9){box(-18.05,24.8,z,.1,.9,.78,iron);box(-18.1,24.8,z,.08,.74,.64,glass)}
 platform(mirror([[-18.4,1.8],[-17.8,2.7],[-12.9,2.7],[-12.4,1.8]]),26)

 // The tripod foremast carries the gunnery director over the bridge.
 mark('mast -11')
 const M=-12.6
 round(M,22.2,0,.5,19,steel,.42)
 for(const side of sides){
 wire(M+3.4,16.2,side*2.5,M+.1,31.6,side*.5,.34,steel)
 for(const u of [.3,.55,.8])wire(M+3.4-3.3*u,16.2+15.4*u,side*(2.5-2*u),M,16.2+15.4*u,0,.09,iron)
 }
 for(let y=17;y<32;y+=.55)box(M+.6,y,0,.1,.06,.56,iron)
 prism(mirror([[M-2.3,1.1],[M-1.5,1.9],[M+1.5,1.9],[M+2,1.1]]),31.6,.2,iron,plating)
 for(const side of sides){
 wire(M-1.5,31.8,side*1.85,M+1.5,31.8,side*1.85,.1,steel)
 for(const x of [M-1.4,M,M+1.4])wire(x,31.7,side*.4,x,31.7,side*1.85,.12,steel)
 }
 round(M-.3,32.5,0,1.35,1.4,house,1.3,18);round(M-.3,33.3,0,1.5,.16,iron,1.5,18)
 for(let j=0;j<9;j++){const a=pi+(j-4)*.42;box(M-.3+1.33*Math.cos(a),32.75,1.33*Math.sin(a),.28,.36,.36,glass)}
 box(M-.4,33.9,0,1.8,1.05,1.9,base)
 add(new T.CylinderGeometry(.34,.34,6.2,14).rotateX(pi/2),M-.4,34,0,base)
 for(const side of sides){box(M-.4,34,side*3.1,.85,.84,.7,house);box(M-.86,34.03,side*3.1,.08,.34,.42,glass)}
 round(M+.9,36,0,.2,5.6,steel,.09)
 for(const [y,l] of [[36.2,3.9],[37.7,2.3]]){
 wire(M+.9,y,-l,M+.9,y,l,.14,iron)
 for(const side of sides){wire(M+.9,y+.9,0,M+.9,y,side*l*.92,.04,iron);round(M+.9,y+.18,side*l*.95,.09,.28,0xd8c98e)}
 }
 round(M+.9,38.9,0,.2,.36,canvas)
 // Air warning screen on the forward face of the top.
 for(let j=-3;j<=3;j++)wire(M-1.5,34.9,j*.42,M-1.5,36.1,j*.42,.045,iron)
 for(let j=0;j<=3;j++)wire(M-1.5,34.9+j*.4,-1.26,M-1.5,34.9+j*.4,1.26,.045,iron)
 for(const z of [-.8,.8])wire(M-.6,34.4,z,M-1.5,35.5,z,.08,iron)
 signals(M+.9,36.1,[-10.9,23.3],1.1)

 // Two oval funnels lean aft beneath deep black cowls.
 uptake(5,2.35,26.2);uptake(19,2.1,25.2)

 // Catapult and aircraft between the funnels, with boats abreast.
 catapult(12,.76);crane(8.9,-3.1)
 mark('');boats(1.9,11.7,7.75);boats(19.4,11.7,7.75)
 mark('gear -8 0')
 for(const [x,z] of [[-8,-1.7],[-8,1.7],[-.4,-2.6],[-.4,2.6]]){
 round(x,13.2,z,.36,1.6,house);round(x,14.05,z,.7,.3,house,.42,14);round(x,13.86,z,.72,.09,iron,.72,14)
 }
 box(-4.4,12.75,0,3.4,.7,1.9,steel);for(let j=0;j<6;j++)box(-5.8+j*.56,13.14,0,.44,.08,1.6,glass)
 for(const side of sides)for(let j=0;j<3;j++)box(-5.6+j*2.2,12.72,side*2.6,1.1,.64,.6,j%2?house:steel)

 // After control position, light guns and tripod mainmast.
 storey('25 12',24.8,2.1,2.7,12.4,3.2,.6)
 for(const side of sides){scuttles(23.6,26,14.4,side*2.75,side,1.1);ladder(24,12.45,side*2.9,3.1)}
 platform(mirror([[22.2,2],[23,3.4],[26.6,3.4],[27.2,2]]),15.7)
 mark('house 25 15')
 round(25,16.5,0,1,1.5,base,.95,18);box(25.2,17.7,0,1.7,.9,1.6,house)
 add(new T.CylinderGeometry(.28,.28,4.7,14).rotateX(pi/2),25.2,17.8,0,base)
 for(const side of sides){box(25.2,17.8,side*2.35,.72,.72,.6,house);box(25.58,17.82,side*2.35,.08,.28,.36,glass)}
 mark('mast 23')
 const N=22.9
 round(N,21.6,0,.32,18.4,steel,.12)
 for(const side of sides){
 wire(N-.6,12.5,side*2.4,N,24,side*.2,.22,steel)
 for(const u of [.35,.65])wire(N-.6*(1-u),12.5+11.5*u,side*(2.4-2.2*u),N,12.5+11.5*u,0,.075,iron)
 wire(N,29.6,0,N,28.6,side*2.7,.04,iron)
 }
 wire(N,28.5,-3,N,28.5,3,.13,iron);round(N,24.4,0,.85,.13,iron,.85,14);round(N,30.9,0,.18,.34,canvas)
 for(let y=16;y<24;y+=.58)box(N+.4,y,0,.1,.06,.5,iron)
 mark('')
 aerial(M+.9,37.6,0,N,30.4,0,1.1)
 for(const side of sides){aerial(M+.9,36.1,side*3.5,N,28.4,side*2.7,1.2);aerial(N,28.4,side*2.7,66,height(66)+4.5,side*.4,.85)}
 stay(M+.9,37.8,[-27,0]);stay(N,30,[31,0])

 // Weather deck fittings. The narrower bow brings the cables together.
 foredeck(.95,.018)
 for(const side of sides){
 round(-68.6,height(-68.6)+.16,side*1.2,.4,.3,iron,.4,14)
 for(const [x,z] of [[-58.4,2.5],[-41.6,5.2],[41.6,5.4],[56.6,2.6],[60.4,3.4]]){
 mark('gear '+x+' '+side*z)
 const y=height(x)
 round(x,y+.45,side*z,.26,.9,house);round(x,y+.95,side*z,.52,.22,house,.3,12)
 }
 for(const [x,z] of [[-42.2,2.2],[42.2,2.4],[57.8,1.3],[-55.6,1.6]]){
 mark('gear '+x+' '+side*z)
 const y=height(x)
 box(x,y+.2,side*z,1.2,.4,1,steel);box(x,y+.44,side*z,1.06,.1,.86,iron);round(x+.3,y+.52,side*z,.15,.08,yellow)
 }
 for(const x of [-37.8,30.4]){
 mark('gear '+x+' '+side*6.6)
 add(new T.CylinderGeometry(.38,.38,.7,12).rotateX(pi/2),x,9.68,side*6.5,rope)
 for(const d of [-.4,.4])add(new T.CylinderGeometry(.52,.52,.08,12).rotateX(pi/2),x,9.68,side*6.5+d,iron)
 }
 mark('gear -29.6 '+side*6)
 add(new T.CylinderGeometry(.24,.24,2,10).rotateZ(pi/2),-29.6,9.55,side*5.6,red);box(-28.7,9.55,side*5.6,.45,.1,1.1,red)
 add(new T.SphereGeometry(.24,10,6),-30.6,9.55,side*5.6,red)
 // Quarterdeck, forecastle and wing machine guns.
 for(const [x,z] of [[-54.2,3.3],[58.8,4.4],[65,2.9]]){
 mark('battery '+x+' '+side)
 const y=height(x)
 round(x,y+.12,side*z,.95,.24,iron,.95,16);add(new T.CylinderGeometry(.95,.95,.76,16,1,true),x,y+.6,side*z,base)
 small(x,y+.2,0,.62).aagun(0,0,side*z/.62,side,true,1.35)
 }
 // Smoke floats and depth charge racks at the stern.
 mark('rack 70 '+side)
 const y=height(70)
 for(let j=0;j<4;j++)add(new T.CylinderGeometry(.3,.3,.75,10).rotateX(pi/2),68.6+j*.66,y+.62,side*1.9,0x4c5550)
 for(const z of [1.5,2.3])wire(68.2,y+.28,side*z,71,y+.28,side*z,.1,iron)
 }
 mark('jack -73')
 wire(-72.6,height(-72.6),0,-73.6,height(-72.6)+4.4,0,.1,iron);round(-73.6,height(-72.6)+4.5,0,.11,.15,brass)
 mark('gear 55 0')
 box(55,height(55)+.7,0,1.9,1.4,1.7,house);box(55,height(55)+1.45,0,2.1,.12,1.9,iron)
 kit.hullTrim(width)
 for(const side of sides){
 mark('gangway 28 '+side)
 for(let q=0;q<14;q++)box(27+q*.5,8.4-q*.42,side*(width(27+q*.5)+.33),.44,.07,.6,iron)
 wire(27,8.2,side*(width(27)+.08),33.6,2.6,side*(width(33.6)+.08),.14,steel);wire(27,9,side*(width(27)+.62),33.6,3.4,side*(width(33.6)+.62),.06,rail)
 }
 mark('')
}
