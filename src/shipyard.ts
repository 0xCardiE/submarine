import * as T from 'three'

// Fittings shared by the detailed warships. Every part goes through one add()
// so a smaller kit can place the same mounts on a larger hull.
const pi=Math.PI,sides=[-1,1],up=new T.Vector3(0,1,0)
export function scaled(add,s,x,y,z){
 return (g,X,Y,Z,c)=>add(g.scale(s,s,s),x+X*s,y+Y*s,z+Z*s,c)
}
export function fittingOut(add,mark,paint){
 const {iron,charcoal,glass,canvas,house,rail}=paint
 const steel=0x7b8587,yellow=0xc39a3a,rope=0xa08c68
 const box=(x,y,z,w,h,d,c)=>add(new T.BoxGeometry(w,h,d),x,y,z,c)
 const round=(x,y,z,r,h,c,top=r,n=12)=>add(new T.CylinderGeometry(top,r,h,n),x,y,z,c)
 function wire(x,y,z,X,Y,Z,d=.09,c=iron){
 const v=new T.Vector3(X-x,Y-y,Z-z),geo=new T.BoxGeometry(d,v.length(),d)
 geo.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,v.normalize()))
 add(geo,(x+X)/2,(y+Y)/2,(z+Z)/2,c)
 }
 // Guard rail along a line, with stanchions at a regular pitch.
 function guard(x,y,z,X,Z,h=1.15,pitch=1.9){
 const n=Math.max(1,Math.round(Math.hypot(X-x,Z-z)/pitch))
 for(let j=0;j<=n;j++)wire(x+(X-x)*j/n,y,z+(Z-z)*j/n,x+(X-x)*j/n,y+h,z+(Z-z)*j/n,.075,rail)
 for(const u of [.5,1])wire(x,y+h*u,z,X,y+h*u,Z,.06,rail)
 }
 function ladder(x,y,z,h,along=true,off=0){
 for(const d of [-.3,.3])wire(x+(along?d:0),y,z+(along?0:d),x+(along?d:off),y+h,z+(along?off:d),.07,iron)
 for(let k=.35;k<h;k+=.42)box(x+(along?0:off*k/h),y+k,z+(along?off*k/h:0),along?.6:.06,.05,along?.06:.6,iron)
 }
 // Faceted deckhouse with bevelled corners.
 function block(x,y,z,l,b,h,c,cut=.8){
 const p=new T.Shape()
 p.moveTo(-l,-b+cut);p.lineTo(-l+cut,-b);p.lineTo(l-cut,-b);p.lineTo(l,-b+cut)
 p.lineTo(l,b-cut);p.lineTo(l-cut,b);p.lineTo(-l+cut,b);p.lineTo(-l,b-cut);p.closePath()
 add(new T.ExtrudeGeometry(p,{depth:h,bevelEnabled:false}).rotateX(-pi/2),x,y,z,c)
 }
 // Light automatic gun, elevated over the side.
 function aagun(x,y,z,side,heavy,r){
 const lift=.62,out=(d,off,h=0)=>[x+off,y+1.15+h+d*Math.sin(lift),z+side*d*Math.cos(lift)]
 const tube=(a,b,off,r1,r2,c,h=0)=>{
 const p=out(a,off,h),q=out(b,off,h),v=new T.Vector3(q[0]-p[0],q[1]-p[1],q[2]-p[2]),l=v.length()
 const g=new T.CylinderGeometry(r2,r1,l,8).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()))
 add(g,(p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2,c)
 }
 round(x,y+.5,z,heavy?.62:.3,.9,steel,heavy?.45:.2)
 for(const off of heavy?[-.3,.3]:[0]){
 tube(-.75,.35,off,heavy?.17:.11,heavy?.17:.1,iron)
 tube(.3,1.1,off,heavy?.13:.08,heavy?.1:.06,rail)
 tube(1,heavy?2.7:1.9,off,heavy?.07:.045,heavy?.06:.04,charcoal)
 if(heavy){
 tube(2.6,2.9,off,.07,.14,charcoal)
 for(let q=0;q<4;q++)tube(.36+q*.18,.42+q*.18,off,.17,.17,iron)
 tube(-.25,.1,off,.14,.14,yellow,.32)
 }else tube(-.2,.08,off,.2,.2,iron,.2)
 }
 for(const d of [-1,1]){
 const g=new T.BoxGeometry(heavy?.8:.5,heavy?1:.8,.06).rotateX(-side*.25)
 add(g,x+d*(heavy?.95:.4),y+1.35,z+side*.5,steel)
 if(heavy){
 box(x+d*.95,y+.7,z-side*.35,.42,.12,.42,iron)
 add(new T.TorusGeometry(.2,.03,4,10),x+d*.8,y+1.95,z+side*.45,iron)
 }
 }
 // Ready-use lockers behind the gun.
 for(const d of heavy?[-.85,0,.85]:[0])box(x+d,y+.4,z-side*(r-.35),.6,.56,.3,house)
 }
 // Waterline guard, side rungs and discharge pipes along a hull.
 function hullTrim(width){
 for(const side of sides){
 for(let x=-50;x<50;x+=5){
 mark('strake '+x+' '+side)
 wire(x,7.6,side*width(x)*1.005,x+5,7.6,side*width(x+5)*1.005,.2,iron)
 wire(x,8.15,side*width(x)*1.01,x+5,8.15,side*width(x+5)*1.01,.09,rope)
 }
 for(const x of [-38,8,46]){
 mark('rungs '+x+' '+side)
 for(let y=1.6;y<8.8;y+=.5)box(x,y,side*(width(x)*(.965+.0045*y)+.06),.7,.07,.14,iron)
 }
 for(const x of [-33,-12,16,31]){
 mark('drain '+x+' '+side)
 add(new T.CylinderGeometry(.23,.23,.4,10).rotateX(pi/2),x,3.1,side*width(x)*.985,iron)
 add(new T.CylinderGeometry(.15,.15,.44,10).rotateX(pi/2),x,3.1,side*width(x)*.985,charcoal)
 }
 }
 }
 // Row of framed windows on a wall facing the beam.
 function windows(x,X,y,z,side,pitch=1.05,h=.8){
 const n=Math.max(1,Math.round((X-x)/pitch)),w=(X-x)/n
 for(let j=0;j<n;j++){
 const c=x+w*(j+.5)
 box(c,y,z,w*.86,h+.16,.1,iron);box(c,y,z+side*.05,w*.7,h,.08,glass)
 box(c,y+h*.62,z+side*.13,w*.92,.06,.26,steel)
 }
 }
 function scuttles(x,X,y,z,side,pitch=1.7){
 for(let c=x;c<=X;c+=pitch){
 add(new T.CylinderGeometry(.25,.25,.12,10).rotateX(pi/2),c,y,z,iron)
 add(new T.CylinderGeometry(.17,.17,.16,8).rotateX(pi/2),c,y,z,glass)
 box(c,y+.33,z+side*.1,.54,.05,.16,iron)
 }
 }
 // Doors follow the height of the crew, who stand taller on a small model.
 function door(x,y,z,side,k=1,c=house){
 box(x,y+.8*k,z,.76*k,1.6*k,.1,steel);box(x,y+.8*k,z+side*.06,.58*k,1.4*k,.06,c)
 box(x+.2*k,y+.8*k,z+side*.11,.06,.24,.06,iron);box(x,y+1.72*k,z+side*.13,.95*k,.06,.28,iron)
 }
 function searchlight(x,y,z,side){
 round(x,y+.12,z,.3,.24,iron)
 for(const d of [-.52,.52])box(x+d,y+.72,z,.08,1,.2,iron)
 add(new T.CylinderGeometry(.48,.42,.66,14).rotateX(pi/2),x,y+1,z,steel)
 add(new T.CylinderGeometry(.42,.42,.06,14).rotateX(pi/2),x,y+1,z+side*.35,0xb7cdca)
 }
 function raft(x,y,z,flat=true){
 const g=new T.TorusGeometry(.62,.17,5,12).scale(1.5,.8,1)
 if(flat)g.rotateX(pi/2)
 add(g,x,y,z,canvas)
 for(let d=-.6;d<=.6;d+=.3)box(x+d,y,z,.05,flat?.05:.74,flat?.74:.05,0x826b50)
 }
 return {box,round,wire,guard,ladder,block,aagun,hullTrim,windows,scuttles,door,searchlight,raft,steel,yellow,rope}
}
