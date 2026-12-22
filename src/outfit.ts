import * as T from 'three'

// Hull and tower fittings for the player's boat, bow at -Z. The first set is
// common. The second gives each class its own silhouette. Nothing on the tower
// rises into the watch officer's view forward.
const pi=Math.PI,sides=[-1,1]
const shade=0x253437,metal=0x46575a,edge=0x718283,black=0x131f23,brass=0xc19d59,ivory=0xe7dcb9,red=0xa63b2c,lead=0x8d9797
const skinTop=z=>1.79*Math.sqrt(Math.max(0,1-((z-.7)/4.99)**2))
export function commonFittings({piece,box,disc,rod,ring,vec,width,radius}){
 const roll=(x,y,z,r,l,c,n=18)=>piece(new T.CylinderGeometry(r,r,l,n).rotateX(pi/2),x,y,z,c)
 for(const s of sides){
 // Bow torpedo tubes: faired mouths, shutters and hinge lines.
 for(const y of [-1.35,-2.75]){
 const z=-33.4,x=s*.98
 piece(new T.CylinderGeometry(.42,.42,2.6,26,1,true).rotateX(pi/2).rotateY(s*-.12),x,y,z,shade)
 piece(new T.TorusGeometry(.42,.05,8,28).rotateY(s*-.12),x+s*.16,y,z-1.3,edge)
 piece(new T.CircleGeometry(.39,24).rotateY(pi+s*-.12),x+s*.14,y,z-1.16,black)
 piece(new T.SphereGeometry(.3,16,8).scale(1,1,.7),x+s*.13,y,z-1.05,brass)
 }
 // Forward diving planes in their guards.
 const root=s*2.35,tip=s*4.5
 const plane=new T.Shape();plane.moveTo(0,-.95);plane.lineTo(s*2.15,-.55);plane.quadraticCurveTo(s*2.4,.1,s*2.15,.7);plane.lineTo(0,1);plane.closePath()
 piece(new T.ExtrudeGeometry(plane,{depth:.12,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:2}).rotateX(pi/2),root,-1.9,-27.6,shade)
 rod(vec(root,-1.94,-27.6),vec(tip,-1.94,-27.5),.13,metal,14)
 rod(vec(s*2.2,-1.94,-30.2),vec(tip+s*.2,-1.94,-28.4),.07,metal);rod(vec(tip+s*.2,-1.94,-28.4),vec(tip+s*.2,-1.94,-26.6),.07,metal);rod(vec(tip+s*.2,-1.94,-26.6),vec(s*3,-1.94,-25.3),.07,metal)
 // Aft plane guards, hinges and tips.
 for(const x of [1.4,2.8,4.2])disc(s*x,-2.14,29.72,.13,.34,edge,12)
 rod(vec(s*2.3,-2.14,28.2),vec(s*5.3,-2.14,29.5),.075,metal);rod(vec(s*5.3,-2.14,29.5),vec(s*5.3,-2.14,32.3),.075,metal)
 // Free-flood holes low on the casing and a second row by the ballast tanks.
 for(let z=-28;z<28;z+=1.5){
 const x=s*width(z)
 box(x,.62,z,.07,.17,.62,black);box(x+s*.012,.74,z,.06,.035,.72,edge)
 }
 // Bilge keel, docking strake and ballast vents along the pressure hull.
 for(let z=-17;z<17;z+=1){
 const r=radius(z+.5),a=2.35
 const at=(d,q)=>vec(s*Math.sin(a)*(r+d),-1.98+Math.cos(a)*(r+d),q)
 rod(at(.02,z),at(.02,z+1),.06,metal,5);rod(at(.3,z),at(.3,z+1),.045,shade,5);rod(at(0,z+.5),at(.3,z+.5),.05,metal,5)
 }
 for(let j=-3;j<=3;j++){
 const z=j*4.6,r=radius(z),a=2.72,g=new T.BoxGeometry(.72,.07,1.5).rotateZ(-s*(a-pi)-pi)
 piece(g,s*Math.sin(a)*r,-1.98+Math.cos(a)*r,z,black)
 for(let k=-3;k<=3;k++)piece(new T.BoxGeometry(.7,.1,.05).rotateZ(-s*(a-pi)-pi),s*Math.sin(a)*(r+.02),-1.98+Math.cos(a)*(r+.02),z+k*.21,edge)
 }
 // Passive listening array: rows of small receivers around the bow.
 for(let k=0;k<2;k++)for(let j=0;j<12;j++){
 const z=-31.6+j*.34,r=radius(z),a=2.02+.17*k
 piece(new T.CylinderGeometry(.1,.1,.09,12).rotateZ(pi/2),s*Math.sin(a)*r,-1.98+Math.cos(a)*r,z,j%2?lead:edge)
 }
 // Draft marks, engine exhausts and zinc plates near the screws.
 for(const z of [-27,25])for(let j=0;j<7;j++){const y=-1.9+j*.34,r=radius(z),x=Math.sqrt(Math.max(.1,r*r-(y+1.98)**2));if(y<.1)box(s*(x+.01),y,z,.05,.06,j%2?.16:.3,ivory)}
 for(const z of [14.4,15.6]){roll(s*(width(z)+.02),.96,z,.2,.42,shade,16);box(s*(width(z)+.06),1.2,z,.2,.05,.62,edge)}
 for(const z of [26.4,28,29.4]){const r=radius(z);box(s*r*.93,-1.98-r*.36,z,.1,.22,.8,lead)}
 // Hinged bitts, cable reels and pressure-proof lockers under the deck edge.
 box(s*1.4,1.84,-6.7,.62,.16,1.5,shade);for(const z of [-7.2,-6.2])disc(s*1.4,1.95,z,.07,.05,brass,10)
 disc(s*.72,1.83,8.6,.3,.09,shade,24);ring(s*.72,1.88,8.6,.22,.02,brass)
 // Running lights, grab rails and a lower spray strake on the tower.
 const z=-1.9,x=s*skinTop(z)
 box(x+s*.1,4.72,z,.24,.3,.42,black);piece(new T.SphereGeometry(.11,12,8),x+s*.2,4.72,z-.12,s<0?0xc9402e:0x2f9a68)
 for(let j=0;j<22;j++){
 const p=(k,y,d)=>vec(s*(1.79+d)*Math.sin(k*pi/22),y,.7+(4.99+d)*Math.cos(k*pi/22))
 rod(p(j,3.42,.06),p(j+1,3.42,.06),.055,shade,6)
 if(j>1&&j<20){rod(p(j,2.74,.1),p(j+1,2.74,.1),.025,edge,6);if(j%3===0)rod(p(j,2.74,-.02),p(j,2.74,.1),.025,edge,6)}
 // Rivet rows close the plating of the fairwater.
 for(const y of [2.02,3.66,4.6])for(const u of [.25,.75]){const q=p(j+u,y,.045);piece(new T.SphereGeometry(.026,6,4),q.x,q.y,q.z,edge)}
 }
 // Ready-use ammunition tubes on the gun platform.
 for(let j=0;j<3;j++){roll(s*(.62+j*.24),5.56,6.3,.1,.62,shade,14);roll(s*(.62+j*.24),5.56,5.97,.11,.05,brass,14)}
 }
 // Wave deflector around the front of the bridge and two scuttles below it.
 for(let j=-7;j<7;j++){
 const p=(k,r,y)=>vec(r*1.66*Math.sin(k*pi/18),y,.7-(3.4+r*1.12)*Math.cos(k*pi/18))
 const a=p(j,1,5.95),b=p(j+1,1,5.95),c=p(j,1.13,6.24),d=p(j+1,1.13,6.24)
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([a,b,d,a,d,c,b,a,c,b,c,d].flatMap(v=>v.toArray()),3));g.computeVertexNormals()
 piece(g,0,0,0,metal);rod(c,d,.045,edge,8);if(j%2===0)rod(p(j,.98,5.62),c,.03,shade,6)
 }
 for(const x of [-.55,.55]){const z=.7-4.93*Math.sqrt(1-(x/1.77)**2);piece(new T.TorusGeometry(.19,.045,8,22),x,4.55,z-.02,brass);piece(new T.CircleGeometry(.17,20).rotateY(pi),x,4.55,z-.04,0x24505c)}
 // Magnetic compass housing, voice pipe and chart lamp inside the rail.
 disc(.62,6.46,-1.5,.15,.36,shade,20);piece(new T.SphereGeometry(.17,16,10,0,pi*2,0,pi/2),.62,6.64,-1.5,brass)
 rod(vec(-.6,6.28,-1.5),vec(-.6,6.66,-1.5),.045,brass,12);piece(new T.CylinderGeometry(.11,.05,.13,16),-.6,6.72,-1.5,brass)
 // Keel, forward stem guard, towing eye and stern light.
 box(0,-5.62,0,.72,.34,36,shade);for(let z=-17;z<=17;z+=2)box(0,-5.62,z,.8,.2,.1,edge)
 rod(vec(0,1.6,-33.05),vec(0,-1.2,-35.7),.12,metal,12);ring(0,1.9,-32.3,.16,.04,edge)
 disc(0,1.95,32.2,.07,.34,metal,12);piece(new T.SphereGeometry(.1,12,8),0,2.17,32.2,ivory)
 // Echo-sounding dome under the forefoot.
 piece(new T.SphereGeometry(.5,22,14).scale(.8,.8,1.7),0,-4.75,-26,metal)
 // Torpedo loading trunk with its skid rails.
 for(const x of [-.3,.3])rod(vec(x,1.83,-22.8),vec(x,1.83,-19.9),.03,edge,8)
}

export function classFittings(model,{piece,box,disc,rod,ring,vec,width,radius}){
 // Ballast tanks outside the pressure hull, with flood slots and vents.
 function saddle(bulge,height,half){
 for(const s of sides){
 const line=[];for(let j=0;j<=44;j++){const t=j/22-1;line.push(new T.Vector2(Math.sqrt(Math.max(0,1-Math.abs(t)**3.4)),t*half))}
 piece(new T.LatheGeometry(line,34).rotateX(pi/2).scale(bulge,height,1),s*2.72,-2,0,shade)
 const at=(z,y,out=.02)=>{const f=1-Math.abs(z/half)**3.4,q=((y+2)/height)**2;return q<f?s*(2.72+bulge*Math.sqrt(f-q)+out):null}
 for(let z=-half+3;z<=half-3;z+=1.7){
 let x=at(z,-2-height*.72);if(x!==null)box(x,-2-height*.72,z,.1,.2,.86,black)
 x=at(z,-2+height*.78);if(x!==null)box(x,-2+height*.78,z,.12,.1,.7,black)
 }
 for(const y of [-2,-1.2])for(let z=-half+2;z<half-2;z++){const a=at(z,y),b=at(z+1,y);if(a!==null&&b!==null)rod(vec(a,y,z),vec(b,y,z+1),.028,edge,5)}
 for(let z=-half+4.2;z<half-3;z+=5.1)for(let j=0;j<8;j++){const y=-2+height*(j/4.4-.8),Y=-2+height*((j+1)/4.4-.8),a=at(z,y),b=at(z,Y);if(a!==null&&b!==null)rod(vec(a,y,z),vec(b,Y,z),.028,black,5)}
 }
 }
 // Painted crest on the tower: a pale disc with the boat's device.
 function crest(draw,tint){
 for(const s of sides){
 const z=-2.55,x=s*(skinTop(z)+.05),turn=s*(pi/2+.24),q=g=>g.rotateY(turn)
 piece(q(new T.CircleGeometry(.52,36)),x,4.12,z,ivory);piece(q(new T.TorusGeometry(.52,.035,8,40)),x,4.12,z,tint)
 const shape=new T.Shape();draw.forEach(([a,b],j)=>shape[j?'lineTo':'moveTo'](-a*s*.42,b*.42));shape.closePath()
 piece(q(new T.ShapeGeometry(shape).translate(0,0,.03)),x,4.12,z,tint)
 }
 }
 if(model===0){
 // Coastal boat: bare hull, bow net cutter and stowed inflatable raft.
 rod(vec(0,1.8,-32.4),vec(0,3.5,-32.9),.1,metal,12);rod(vec(0,3.5,-32.9),vec(0,1.8,-28.6),.07,metal,10)
 for(let j=0;j<9;j++){const u=j/9;piece(new T.ConeGeometry(.09,.3,4).rotateX(-pi/2),0,2+u*1.45,-32.58-u*.42,edge)}
 crest([[-1,.1],[-.35,.42],[0,.12],[.35,.42],[1,.1],[.4,.16],[.12,-.1],[0,-.5],[-.12,-.1],[-.4,.16]],0x24506a)
 for(const s of sides){piece(new T.CapsuleGeometry(.24,1.5,6,16).rotateX(pi/2),s*1.02,2.04,7.4,0xb8a77e);for(const z of [6.9,7.9])ring(s*1.02,1.86,z,.2,.03,black)}
 }else if(model===1){
 saddle(1.45,1.75,20.5)
 crest([[-.85,-.1],[-.5,.45],[.1,.6],[.6,.3],[.65,-.2],[.25,-.5],[-.1,-.35],[-.05,-.05],[.22,.02],[.1,.3],[-.25,.2],[-.4,-.15],[-.2,-.6]],0x9a4a26)
 }else{
 // Ocean boat: large tanks, spare torpedo canisters and a longer platform.
 saddle(1.95,2.15,23.5)
 crest([[-.7,-.62],[.7,-.62],[.4,-.35],[.12,-.2],[.12,.1],[.62,.3],[.3,.72],[-.3,.72],[-.62,.3],[-.12,.1],[-.12,-.2],[-.4,-.35]],0x2f5a45)
 for(const s of sides){
 for(const [a,b] of [[8.6,15.4],[-11,-7.6]]){
 const x=s*1.62,l=b-a,m=(a+b)/2
 piece(new T.CylinderGeometry(.3,.3,l,22).rotateX(pi/2),x,2.02,m,metal)
 for(const e of sides)piece(new T.SphereGeometry(.3,18,10).scale(1,1,.6),x,2.02,m+e*l/2,shade)
 for(let z=a+.4;z<b;z+=1.4){piece(new T.TorusGeometry(.31,.035,6,22),x,2.02,z,edge);box(x,1.8,z,.7,.12,.16,black)}
 }
 // Lower gun platform abaft the tower, braced to the casing.
 for(let j=0;j<8;j++){const p=k=>vec(s*1.34*Math.sin(k*pi/16),4.07,8.1+1.34*Math.cos(k*pi/16)),lift=v=>v.clone().add(vec(0,.95,0))
 rod(lift(p(j)),lift(p(j+1)),.028,edge,7);rod(p(j).add(vec(0,.48,0)),p(j+1).add(vec(0,.48,0)),.022,edge,7);if(j%2===0)rod(p(j),lift(p(j)),.03,metal,7)}
 rod(vec(s*.8,1.8,8.6),vec(s*.8,4,8.4),.08,shade,10);rod(vec(s*.7,3.2,5.4),vec(s*.9,3.95,7.6),.08,shade,10)
 }
 disc(0,4,8.1,1.36,.14,metal,40);ring(0,4.09,8.1,1.32,.04,edge)
 box(0,3.98,6.5,1.7,.12,1.9,metal)
 disc(0,4.35,8.1,.2,.6,metal,20);disc(0,4.72,8.1,.27,.14,black,20)
 for(const x of [-.14,.14]){rod(vec(x,4.95,7.6),vec(x,5.3,9.5),.05,black,12);rod(vec(x,4.9,7.4),vec(x,5.02,8.1),.09,shade,12);disc(x,5.14,7.85,.11,.14,edge,14)}
 }
}
