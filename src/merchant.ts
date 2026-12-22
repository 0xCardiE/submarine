import * as T from 'three'
import {fittingOut,scaled} from './shipyard'

// Detailed upperworks for the civilian ships. The bow is at -x. Section names
// ("house", "mast", "derrick", "hatch", "funnel") drive the damage model.
const pi=Math.PI,sides=[-1,1],up=new T.Vector3(0,1,0)
const wood=0x826b50,pine=0xa98a5c,dark=0x3a2f26,red=0x9c3a2b,brass=0xa98b4d
export function buildMerchant({kind,span,add,panel,boats,aerial,stays,mark,height,width,paint,deck}){
 const kit=fittingOut(add,mark,paint)
 const {box,round,wire,ladder,windows,scuttles,door,raft,searchlight,steel,yellow,rope}=kit
 const {iron,charcoal,glass,canvas,base,house,rail}=paint
 // One metre in model units. Doors and rails keep a believable height.
 const m=1/span,tall=1.25*m
 const guard=(x,y,z,X,Z,h=1.05*m)=>kit.guard(x,y,z,X,Z,h,1.7*m)
 const mirror=pts=>[...pts,...pts.map(([x,z])=>[x,-z]).reverse()]
 function prism(points,y,h,c){
 const p=new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)))
 add(new T.ExtrudeGeometry(p,{depth:h,bevelEnabled:false}).rotateX(-pi/2),0,y,0,c)
 }
 function slab(points,y,c=wood,rails=true){
 prism(points,y-.24,.24,iron);prism(points,y,.05,c)
 if(rails)for(let j=0;j<points.length;j++){
 const a=points[j],b=points[(j+1)%points.length]
 if(Math.hypot(a[0]-b[0],a[1]-b[1])>.4)guard(a[0],y,a[1],b[0],b[1])
 }
 }
 // Deckhouse from a half plan, bow first, with a projecting walkway above.
 function cabin(name,half,y,h,{over=.7,sides:look='port',rails=true,doors=true,front=false,tint=house,walk=wood,every=5.2}={}){
 mark('house '+name)
 prism(mirror(half),y,h-.24,tint)
 const x0=half[0][0],x1=half.at(-1)[0],b=Math.max(...half.map(p=>p[1]))
 const flat=half.filter(p=>p[1]>b-.02),a=flat[0][0],c=flat.at(-1)[0]
 slab(mirror(half.map(([x,z],j)=>[x+(j<half.length/2?-over:over),z+over])),y+h,walk,rails)
 for(const side of sides){
 const z=side*(b+.04)
 wire(a,y+.14,z,c,y+.14,z,.16,rail);wire(a,y+h*.36,z,c,y+h*.36,z,.07,rail)
 const pitch=every*m
 for(let u=a+1.4*m;u<c-1.2*m;u+=pitch){
 const end=Math.min(c-.4,u+pitch-1.4*m)
 if(doors){door(u,y+.05,z,side,tall,pine);box(u+1.1*m,y+h*.5,z+side*.08,.4,.55,.16,steel);round(u+.6*m,y+h*.86,z+side*.16,.11,.2,brass)}
 if(end-u<1.6*m)continue
 if(look==='port')for(let v=u+1.9*m;v<end;v+=1.25*m){
 add(new T.CylinderGeometry(.27*m,.27*m,.13,12).rotateX(pi/2),v,y+h*.6,z,brass);add(new T.CylinderGeometry(.19*m,.19*m,.18,10).rotateX(pi/2),v,y+h*.6,z,glass)
 box(v,y+h*.6+.33*m,z+side*.1,.56*m,.05,.18,rail)
 }
 if(look==='win')windows(u+1.6*m,end,y+h*.6,z,side,1.05*m,h*.32)
 }
 // Knees and stanchions carry the walkway.
 if(over>.5)for(let u=a;u<=c;u+=3*m)wire(u,y+h-.9,z,u,y+h-.24,z+side*over*.9,.1,rail)
 }
 const bow=half[0][1]
 if(front){
 const n=Math.max(2,Math.round(bow*2/(1.05*m))),w=bow*2/n
 for(let j=0;j<n;j++){
 const z=-bow+w*(j+.5)
 box(x0-.04,y+h*.6,z,.1,h*.36,w*.86,iron);box(x0-.09,y+h*.6,z,.08,h*.3,w*.7,glass);box(x0-.18,y+h*.8,z,.26,.06,w*.92,rail)
 }
 }else for(let z=-bow+.9*m;z<bow-.5*m;z+=1.5*m){
 add(new T.CylinderGeometry(.27*m,.27*m,.13,12).rotateZ(pi/2),x0-.03,y+h*.6,z,brass);add(new T.CylinderGeometry(.19*m,.19*m,.18,10).rotateZ(pi/2),x0-.03,y+h*.6,z,glass)
 }
 mark('')
 }
 // Bridge wings with canvas dodgers, side lamps and an open upper compass.
 function bridge(name,x0,x1,b,y,h,wing){
 cabin(name,[[x0,b-.5],[x0+.6,b],[x1,b]],y,h,{sides:'none',doors:false,front:true,over:.45})
 mark('house '+name)
 slab(mirror([[x0-1.3*m,b],[x0-1*m,wing],[x0+2.6*m,wing],[x0+3.1*m,b]]),y,wood,false)
 for(const side of sides){
 windows(x0+1,x1-1.9*m,y+h*.6,side*(b+.04),side,1.1*m,h*.32);door(x1-1.1*m,y+.05,side*(b+.04),side,tall,pine)
 const n=Math.max(2,Math.round((wing-b)/(.9*m)))
 for(let j=0;j<n;j++)for(const x of [x0-1.1*m,x0+2.8*m])box(x,y+.55*m,side*(b+(wing-b)*(j+.5)/n),.07,1.02*m,(wing-b)/n*.96,j%2?0xb9ae92:0xc9bea1)
 box(x0+.8*m,y+.55*m,side*(wing+.03),3.6*m,1.02*m,.08,house);box(x0+.8*m,y+1.1*m,side*(wing+.03),3.8*m,.09,.3,wood)
 for(const x of [x0-.9*m,x0+2.4*m])wire(x,y-.2,side*(wing-.3),x,y-2.2*m,side*(b+.1),.13,rail)
 // Running lamp in its screen.
 box(x0+1.4*m,y+1.4*m,side*(wing-.05),1.2*m,.5*m,.1,side<0?red:0x247153);round(x0+1.1*m,y+1.36*m,side*(wing+.15),.15*m,.34*m,side<0?0xd04a32:0x3b9a6f)
 }
 const top=y+h
 round(x0+1.6*m,top+.5*m,0,.2*m,1*m,wood);add(new T.SphereGeometry(.24*m,12,8),x0+1.6*m,top+1.05*m,0,brass)
 for(const side of sides){add(new T.SphereGeometry(.13*m,8,6),x0+1.6*m,top+.8*m,side*.34*m,side<0?red:0x247153);round(x1-.8*m,top+.5*m,side*(b-.8),.07*m,1*m,iron);box(x1-.8*m,top+1.05*m,side*(b-.8),.4*m,.34*m,.36*m,charcoal)}
 mark('')
 }
 // Cowl ventilator: tapered trunk, bent throat and flared mouth.
 function cowl(x,y,z,r,h,face=-1,tint=house){
 mark('vent '+x+' '+z)
 round(x,y+.12,z,r*1.35,.24,iron,r*1.25,14);round(x,y+h/2,z,r,h,tint,r*.94,14)
 for(const u of [.35,.8])round(x,y+h*u,z,r*1.06,.09,rail,r*1.06,14)
 const curve=[[.94,0],[1.05,.5],[1.3,1],[1.62,1.35],[1.72,1.42]].map(([q,d])=>new T.Vector2(q*r,d*r))
 add(new T.SphereGeometry(r*1.08,12,8),x,y+h+r*.2,z,tint)
 add(new T.LatheGeometry(curve,16).rotateZ(-face*pi/2),x,y+h+r*.42,z,tint)
 add(new T.CircleGeometry(r*1.42,16).rotateY(face*pi/2),x+face*r*1.2,y+h+r*.42,z,0x6d2b22)
 for(const side of sides)wire(x,y+h*.6,z+side*r,x-face*r*.4,y+h*.6,z+side*r*1.5,.06,iron)
 mark('')
 }
 // Mushroom vents, lockers and companionways share the smaller deck spaces.
 function mushroom(x,y,z,k=1){mark('gear '+x+' '+z);round(x,y+.4*m*k,z,.2*m*k,.8*m*k,house);round(x,y+.85*m*k,z,.44*m*k,.2*m*k,house,.24*m*k,14)}
 function locker(x,y,z,l=1.6,c=house){mark('gear '+x+' '+z);box(x,y+.42*m,z,l*m,.84*m,.7*m,c);box(x,y+.87*m,z,l*m+.12,.08,.8*m,iron)}
 function skylight(x,y,z,l,b){
 mark('gear '+x+' '+z);box(x,y+.35*m,z,l,.7*m,b,wood)
 for(const side of sides)for(let j=0;j<Math.round(l/(.8*m));j++){
 const g=new T.BoxGeometry(.66*m,.07,b*.56).rotateX(side*.5);add(g,x-l/2+(j+.5)*.8*m,y+.92*m,z+side*b*.24,glass)
 }
 box(x,y+1.06*m,z,l+.1,.1,.12,brass)
 }
 // Steam winch: bed, frames, barrel, whelps, spur wheel and twin cylinders.
 function winch(x,y,z,dir){
 mark('winch '+x+' '+z)
 const k=Math.min(1.35,m)
 box(x,y+.12,z,2.4*k,.24,2.7*k,iron)
 for(const d of [-1,1])box(x-dir*.2*k,y+.72*k,z+d*.92*k,1.5*k,1.1*k,.14,steel)
 add(new T.CylinderGeometry(.42*k,.42*k,1.7*k,16).rotateX(pi/2),x,y+.95*k,z,rope)
 for(const d of [-.8,.8])add(new T.CylinderGeometry(.68*k,.68*k,.12,18).rotateX(pi/2),x,y+.95*k,z+d*k,iron)
 for(const d of [-1.32,1.32]){add(new T.CylinderGeometry(.34*k,.26*k,.62*k,14).rotateX(d<0?pi/2:-pi/2),x,y+.95*k,z+d*k,steel);add(new T.CylinderGeometry(.4*k,.4*k,.09,14).rotateX(pi/2),x,y+.95*k,z+d*1.25*k,iron)}
 add(new T.CylinderGeometry(.62*k,.62*k,.16,20).rotateX(pi/2),x-dir*.95*k,y+.8*k,z+.66*k,charcoal)
 for(const d of [-.62,.62]){add(new T.CylinderGeometry(.23*k,.23*k,.9*k,12).rotateZ(pi/2),x-dir*1.15*k,y+.62*k,z+d*1.35*k,base);wire(x-dir*.7*k,y+.62*k,z+d*1.35*k,x,y+.95*k,z+d*1.35*k,.09,steel)}
 round(x+dir*.9*k,y+.75*k,z-.9*k,.05,1.1*k,iron);add(new T.TorusGeometry(.2*k,.04,5,12),x+dir*.9*k,y+1.3*k,z-.9*k,red)
 mark('')
 }
 // Hatch: stiffened coaming, crowned tarpaulin, battens, wedges and lashings.
 function hatch(x,w,d,y=height(x),tint=0x6f6c58,k=m){
 mark('hatch '+x)
 const h=1.35*k,t=y+h
 box(x,y+h/2,0,w,h,d,iron)
 for(const side of sides){
 wire(x-w/2,t-.2,side*(d/2+.09),x+w/2,t-.2,side*(d/2+.09),.2,rail)
 for(let u=-w/2+.8;u<w/2;u+=1.5*k){box(x+u,y+h*.45,side*(d/2+.16),.1,h*.9,.34,iron);box(x+u+.5*k,t-.12,side*(d/2+.24),.3*k,.16,.12,pine)}
 for(let u=-d/2+.7;u<d/2;u+=1.6*k){box(x+side*(w/2+.14),y+h*.45,u,.3,h*.9,.1,iron)}
 panel([x-w/2,t,side*d/2],[x+w/2,t,side*d/2],[x+w/2,t+.42*k,0],[x-w/2,t+.42*k,0],tint)
 }
 for(const s of sides)panel([x+s*w/2,t,-d/2],[x+s*w/2,t,d/2],[x+s*w/2,t+.42*k,0],[x+s*w/2,t+.42*k,0],tint)
 for(let u=-w/2+1.6*k;u<w/2-.4;u+=2.4*k)for(const side of sides){wire(x+u,t+.02,side*(d/2+.05),x+u,t+.45*k,0,.09,dark);wire(x+u+1.2*k,t+.02,side*(d/2+.05),x+u+1.2*k,t+.45*k,0,.05,rope)}
 mark('')
 }
 // Mast with hounds, topmast, shrouds and ratlines. Stays go to the rig list.
 function mast(x,top,foot,{r=.62,c=pine,shrouds=true,yard=4.4,nest=false,beam=null}={}){
 mark('mast '+x)
 const hound=foot+(top-foot)*.68
 round(x,(foot+hound)/2,0,r,hound-foot,c,r*.72,18);round(x,(hound+top)/2,0,r*.52,top-hound+.6,c,r*.2,14)
 for(let u=.12;u<1;u+=.22)round(x,foot+(hound-foot)*u,0,r*(1.04-.28*u),.16,iron,r*(1.04-.28*u),18)
 round(x,hound,0,r*1.25,.3,iron,r*1.25,18);wire(x,hound+.2,-2.2,x,hound+.2,2.2,.24,iron)
 wire(x,top-1.6,-yard/2,x,top-1.6,yard/2,.15,c);add(new T.SphereGeometry(.2,10,6),x,top+.1,0,brass)
 round(x-r*.7,hound+1.3,0,.17,.4,canvas);round(x-.25,top-2.8,0,.14,.32,canvas)
 for(let y=foot+.5;y<hound;y+=.6)box(x+r*.9,y,0,.12,.07,.62,iron)
 for(const d of [-.3,.3])wire(x+r*.95,foot,d,x+r*.8,hound,d,.06,iron)
 if(nest){
 add(new T.CylinderGeometry(1.15,.95,1.3,16,1,true),x-.3,hound-2.4,0,house);round(x-.3,hound-3,0,.98,.12,iron,.98,16);add(new T.TorusGeometry(1.15,.07,5,18).rotateX(pi/2),x-.3,hound-1.75,0,wood)
 }
 const edge=beam??width(x)-.5,low=edge>7.5?height(x):foot
 for(const side of sides){
 for(const z of [2.2])wire(x,hound+.2,side*z,x,top-1,0,.05,charcoal)
 if(!shrouds)continue
 const foots=[-2.1,-.7,.7,2.1],at=(d,k)=>[x+d*(1-k),low+(hound-low)*k,side*(edge*(1-k)+.35*k)]
 for(const d of foots){wire(...at(d,0),...at(d*.3,1),.07,charcoal);round(x+d,low+.55,side*(edge-.1),.12,.7,wood)}
 for(let k=.06;k<.9;k+=.045)wire(...at(-2.1,k),...at(2.1,k),.035,rope)
 }
 mark('')
 for(const sign of sides){
 const end=x+sign*(x>45?10:16)
 stays.push([x,top-1,end,height(end),sign*Math.min(6,width(end)*.82)])
 }
 }
 // Cargo boom, gooseneck, topping lift, runner, guys and hook block.
 function derrick(x,z,end,foot,tip,span_){
 mark('derrick '+x+' '+z+' '+Math.sign(end-x))
 const Z=span_,a=new T.Vector3(x+Math.sign(end-x)*.7,foot,z),b=new T.Vector3(end,tip,Z),v=b.clone().sub(a),l=v.length()
 const q=new T.Quaternion().setFromUnitVectors(up,v.clone().normalize()),mid=a.clone().lerp(b,.5)
 const seg=(u,w,r,R,c)=>{const p=a.clone().lerp(b,(u+w)/2);add(new T.CylinderGeometry(R,r,l*(w-u),12).applyQuaternion(q),p.x,p.y,p.z,c)}
 seg(0,.5,.2,.27,pine);seg(.5,1,.27,.17,pine)
 for(const u of [.03,.33,.66,.96])seg(u,u+.015,.29,.29,iron)
 round(x+Math.sign(end-x)*.7,foot-.1,z,.3,.5,iron)
 return {a,b}
 }
 function rig(x,z,end,foot,tip,Z,hound){
 const {b}=derrick(x,z,end,foot,tip,Z),y=height(end)
 for(const d of [-.12,.12])wire(x,hound,d+Math.sign(z)*.6,b.x,b.y,b.z+d,.05,charcoal)
 wire(x+Math.sign(end-x)*1.4,foot,z,b.x,b.y-.4,b.z,.05,charcoal)
 wire(b.x,b.y,b.z,b.x-Math.sign(end-x)*4,y+.2,Math.sign(z)*(width(end)-.5),.045,rope)
 round(b.x,b.y-.45,b.z,.26,.7,iron);wire(b.x,b.y-.7,b.z,b.x,y+5.2,b.z,.05,charcoal);round(b.x,y+5,b.z,.24,.6,yellow);add(new T.TorusGeometry(.24,.07,5,10,4.6),b.x,y+4.4,b.z,iron)
 mark('')
 }
 // Riveted funnel with bands, rungs, whistle, steam pipe and guy wires.
 function stack(x,foot,top,r,c,bands=[]){
 mark('funnel '+x)
 round(x,foot+.6,0,r+.9,1.2,iron,r+.35,32);add(new T.CylinderGeometry(r*.96,r,top-foot,36,1,true),x,(foot+top)/2,0,c)
 add(new T.CylinderGeometry(r*1.02,r*.985,2.6,36,1,true),x,top-1.3,0,charcoal)
 for(const [y,h,q] of bands)round(x,top-y,0,r*.99,h,q,r*.985,36)
 for(let y=foot+2;y<top-3;y+=2.5)round(x,y,0,r*1.004,.09,iron,r*1.004,36)
 add(new T.TorusGeometry(r*1.01,.14,6,36).rotateX(pi/2),x,top,0,iron);round(x,top-.35,0,r*.9,.1,0x080a0b,r*.9,24)
 for(let j=-2;j<=2;j++)box(x,top-.12,j*r*.34,r*1.8,.09,.09,iron)
 for(const [z,h,q] of [[.62,top+.5,.24],[-.5,top-1.8,.17]]){
 round(x-r-.24,(foot+h)/2,z,q,h-foot,brass,q,10);for(let y=foot+2;y<h-1;y+=3)box(x-r-.05,y,z,.5,.1,.5,iron)
 }
 add(new T.CylinderGeometry(.16,.16,.9,10),x-r-.6,top-4.2,-.5,brass);wire(x-r-.24,top-4.6,-.5,x-r-.6,top-4.6,-.5,.1,brass)
 for(let y=foot+1;y<top;y+=.55)box(x+r+.12,y,0,.08,.06,.62,iron)
 for(const d of [-.32,.32])wire(x+r+.14,foot+1,d,x+r+.14,top+.3,d,.06,iron)
 for(const side of sides)for(const s of sides)wire(x+s*r*.7,top-2.2,side*r*.7,x+s*(r+1.4),foot,side*(r+1),.055,charcoal)
 mark('')
 }
 // Windlass, cable stoppers and chain on the forecastle.
 function ground(){
 const x=-60.2,y=height(x)
 mark('gear -60 0')
 box(x,y+.12,0,2.6,.24,6,iron)
 for(const z of [-2.2,-.75,.75,2.2])box(x,y+.8,z,1.5,1.4,.18,steel)
 add(new T.CylinderGeometry(.26,.26,6.4,12).rotateX(pi/2),x,y+1,0,steel)
 for(const side of sides){
 add(new T.CylinderGeometry(.78,.78,.7,16).rotateX(pi/2),x,y+1,side*1.45,iron);add(new T.CylinderGeometry(.5,.42,.9,14).rotateX(side*pi/2),x,y+1,side*2.9,rail)
 add(new T.TorusGeometry(.32,.05,5,14).rotateY(pi/2),x+1.2,y+1.25,side*1.45,red)
 mark('chain -64 '+side)
 for(let j=0;j<12;j++){const X=-61.1-j*.42;add(new T.TorusGeometry(.22,.07,4,8).scale(1.45,1,1).rotateX(j%2?pi/2:.3),X,height(X)+.2,side*(1.42+j*.05),iron)}
 mark('gear -57 '+side)
 const X=-56.8
 add(new T.CylinderGeometry(.42,.42,.8,14).rotateX(pi/2),X,height(X)+.72,side*4.2,rope);for(const d of [-.45,.45])add(new T.CylinderGeometry(.62,.62,.09,14).rotateX(pi/2),X,height(X)+.72,side*4.2+d,iron)
 mushroom(-66.5,height(-66.5),side*1.2,.9)
 }
 mark('jack -73');wire(-72.4,height(-72.4),0,-72.9,height(-72.4)+4.6,0,.1,pine);add(new T.SphereGeometry(.14,8,6),-72.9,height(-72.4)+4.7,0,brass)
 }
 function steps(x,y,z,rise,dir=1){
 mark('stairs '+x+' '+z)
 const n=Math.round(rise/(.3*m)),run=rise*.72
 for(let j=0;j<n;j++)box(x+dir*run*j/n,y+rise*(j+1)/n-.05,z,run/n*1.1,.07,.95*m,wood)
 for(const d of [-.5*m,.5*m]){wire(x,y,z+d,x+dir*run,y+rise,z+d,.12,rail);wire(x,y+.95*m,z+d,x+dir*run,y+rise+.95*m,z+d,.07,brass);for(let k=0;k<=1;k+=.5)wire(x+dir*run*k,y+rise*k,z+d,x+dir*run*k,y+rise*k+.95*m,z+d,.06,rail)}
 mark('')
 }
 function lifebuoy(x,y,z,side){
 mark('ring '+x+' '+z)
 add(new T.TorusGeometry(.42*m,.1*m,8,20),x,y,z+side*.12,0xc86b37)
 for(let j=0;j<4;j++){const a=j*pi/2;box(x+.42*m*Math.cos(a),y+.42*m*Math.sin(a),z+side*.12,.24*m,.24*m,.24*m,canvas)}
 }
 const crate=(x,y,z,l,h,b,c=pine)=>{
 box(x,y+h/2,z,l,h,b,c)
 for(const side of sides){for(const u of [.08,.92])box(x,y+h*u,z+side*(b/2+.03),l,.16,.08,wood);wire(x-l/2,y+.1,z+side*(b/2+.05),x+l/2,y+h-.1,z+side*(b/2+.05),.12,wood);for(const s of sides)box(x+s*(l/2+.02),y+h/2,z+side*(b/2-.1),.08,h,.2,wood)}
 }
 const drums=(x,y,z,n,rows)=>{for(let j=0;j<n;j++)for(let k=0;k<rows;k++){const X=x+j*.72*m,Z=z+k*.72*m;round(X,y+.45*m,Z,.31*m,.9*m,(j+k)%3?0x4a5a4f:0x7a4431,.31*m,12);for(const u of [.02,.3,.6,.9])round(X,y+u*m,Z,.33*m,.05,iron,.33*m,12)}}

 ground();kit.hullTrim(width)
 for(const side of sides)for(const x of [-47,-20,28,49]){mark('bitts '+x+' '+side);const y=height(x),z=side*(width(x)-.95);box(x,y+.08,z,1.7,.16,.7,iron);for(const d of [-.5,.5]){round(x+d,y+.5,z,.2,.8,iron,.2,12);round(x+d,y+.92,z,.28,.1,iron,.28,12)}}

 if(kind===0){
 // Older three-island tramp: tall funnel, plumb masts and open bridge wings.
 hatch(-51,10,9);hatch(-27,13.6,10);hatch(25.5,12,10);hatch(47.4,11.6,9.4)
 cabin('2 9',[[-13.4,6],[-12.6,6.7],[16.6,6.7],[17.2,6.2]],9,3.5,{over:1.1})
 cabin('-7 12',[[-12.2,5],[-11.6,5.4],[-1,5.4]],12.5,3.4,{sides:'win'})
 cabin('10 12',[[3.4,4.1],[16.2,4.1]],12.5,2.8,{over:.3,doors:false,rails:false,walk:0x55595a})
 bridge('-7 16',-11.6,-3.2,4.6,15.9,3.4,9.4)
 stack(10,15.3,31,2.76,0xb18751,[[4.6,2.4,0xac4928],[3.3,.24,canvas],[5.9,.24,canvas]])
 mark('');boats(9,17,8.82)
 mast(-4,33,19.4,{r:.3,shrouds:false,yard:5})
 for(const x of [-39,36]){
 mark('house '+x+' 9');box(x,10.4,0,4.6,2.8,9,house);box(x,11.9,0,5.2,.22,9.8,iron);box(x,12.04,0,5,.08,9.6,wood)
 for(const side of sides){door(x+.4,9.05,side*4.55,side,tall,pine);for(let j=0;j<6;j++)box(x-2.35,9.9+j*.28,side*2.4,.1,.12,2.6,charcoal)}
 mast(x,39,12,{nest:x<0,beam:8.2})
 for(const side of sides)cowl(x,12.1,side*3.9,.52,2.5,-1,0xbcaa86)
 for(const z of [-2,2])for(const end of [-1,1]){winch(x+end*4.2,height(x+end*4.2),z*1.65,end);rig(x,z,x+end*16,13.6,23.6,z*1.9,29)}
 }
 for(const side of sides){
 steps(-15.8,9,side*5.4,3.5);steps(-13.9,12.5,side*6.9,.01+3.4)
 cowl(5.4,15.3,side*2.9,.68,3.4,-1,0xbcaa86);cowl(14.6,15.3,side*2.9,.6,2.8,-1,0xbcaa86);lifebuoy(-9.2,17.2,side*9.45,side)
 for(const x of [-9,3])lifebuoy(x,10.8,side*6.8,side)
 locker(-2.6,12.55,side*6.3,1.5);mushroom(1.6,12.55,side*2.4);mushroom(-18.4,9,side*5.6);mushroom(19.4,9,side*6)
 mark('cargo 30 '+side);crate(33+.2,9,side*7,1.6,1.3,1.4)
 }
 skylight(1,12.55,0,2.6,2.2)
 mark('cargo 52 0');drums(54.6,height(56),-2.2,2,5)
 aerial(-39,38,0,36,38,0,1.6);aerial(-39,37,1,36,37,1,1.6)
 }else if(kind===5){
 // Liberty ship: straight slab house, three heavy masts, guns and war cargo.
 const holds=[[-52,11],[-32,15],[-16,12],[25,13.6],[46,12.6]]
 for(const [x,w] of holds)hatch(x,w,9.6)
 cabin('4 9',[[-6.8,6.8],[15.4,6.8]],9,3.5,{over:.9})
 cabin('4 12',[[-6,6],[14.4,6]],12.5,3.4,{over:.8})
 cabin('0 16',[[-5.6,5.1],[4.2,5.1]],15.9,3.3,{sides:'win'})
 bridge('-2 19',-5,1.8,4,19.2,3.2,8.4)
 stack(8,15.9,30,2.38,0x626f70,[])
 mark('');boats(10,17,8.82)
 for(const x of [-43,-8.2,36]){
 const top=x===-8.2?40:35
 mark('gear '+x+' 0')
 box(x,10.2,0,2,2.4,x===-8.2?4:6.6,house);box(x,11.5,0,2.4,.2,x===-8.2?4.4:7,iron)
 mast(x,top,x===-8.2?11.6:11.6,{c:house,r:.78,yard:8,beam:8.4})
 for(const z of [-3,3])for(const end of x===-8.2?[-1]:[-1,1]){winch(x+end*(x===-8.2?0:3),height(x+3),x===-8.2?z*1.6:z*1.35,end);rig(x,z,x+end*(x===-8.2?19:14),13.4,x===-8.2?24:22,z*1.35,top-8)}
 }
 // Gun platforms, rafts on slides and light guns around the bridge.
 for(const [x,h] of [[-63.4,2.9],[60.6,3]]){
 const y=height(x),dir=Math.sign(x)
 mark('gear '+x+' 0');round(x,y+h/2,0,1.9,h,house,2.2,24);round(x,y+h,0,3.5,.26,iron,3.5,28)
 mark('turret '+x)
 add(new T.CylinderGeometry(3.5,3.5,1,28,1,true),x,y+h+.6,0,house);add(new T.TorusGeometry(3.5,.08,5,28).rotateX(pi/2),x,y+h+1.1,0,iron)
 round(x,y+h+.8,0,.8,1.4,steel,.5,18);box(x-dir*.2,y+h+1.8,0,1.8,.7,.7,charcoal)
 for(const [a,b,r,c] of [[.6,2.4,.3,base],[2.4,6.2,.18,steel],[6,6.25,.24,iron]])add(new T.CylinderGeometry(r*.9,r,b-a,14).rotateZ(-dir*(pi/2-.12)),x+dir*(a+b)/2,y+h+1.85+(a+b)*.06,0,c)
 for(const side of sides){box(x+dir*.5,y+h+1.75,side*.62,.08,1.5,.8,steel);for(let j=0;j<4;j++)round(x-dir*(1.6+j*.4),y+h+.5,side*2,.13,.8,brass,.08,8)}
 mark('')
 }
 const gun=(x,y,z,side)=>{mark('battery '+x+' '+z);round(x,y+.1,z,1.3,.2,iron,1.3,18);add(new T.CylinderGeometry(1.3,1.3,.95,18,1,true),x,y+.55,z,house);const k=fittingOut(scaled(add,.8,x,y+.1,0),mark,paint);k.aagun(0,0,z/.8,side,false,1.4);mark('')}
 for(const side of sides){
 gun(3.2,19.2,side*4.4,side);gun(12.8,15.9,side*5.2,side)
 steps(17.6,9,side*5.2,3.5,-1);steps(-4.4,12.5,side*6.45,3.4)
 for(const x of [-37,18.4]){
 mark('raft '+x+' '+side)
 const z=side*(width(x)-1.6)
 for(const d of [-1.2,1.2]){wire(x+d,9,z-side*1.6,x+d,12.6,z-side*1.2,.16,iron);wire(x+d,12.6,z-side*1.2,x+d,9.2,z+side*.8,.18,iron)}
 const g=new T.BoxGeometry(3.4,.7,2.6).rotateX(side*1.05);add(g,x,11.5,z,0xb36a3a);for(const d of [-1,0,1]){const q=new T.BoxGeometry(.12,.8,2.7).rotateX(side*1.05);add(q,x+d,11.5,z,canvas)}
 }
 cowl(-4.6,15.9,side*5.4,.4,1.6);cowl(11.4,15.9,side*2.6,.62,2.8);cowl(5,15.9,side*2.9,.5,2.4)
 for(const x of [-2,9.2])lifebuoy(x,10.8,side*6.9,side)
 mushroom(-24,9,side*5.6);mushroom(-39.6,9,side*5.2);mushroom(40.4,9,side*5.4);locker(17.2,9,side*2.4,1.4,steel)
 }
 // Deck cargo: army trucks forward, crated aircraft aft.
 const truck=(x,z,y)=>{
 mark('cargo '+x+' '+z);const g=0x515a3e,k=1.06
 box(x,y+.85*k,z,6*k,.24,1.5*k,charcoal);box(x-2.2*k,y+1.35*k,z,1.7*k,.9*k,1.5*k,g);box(x-1*k,y+1.8*k,z,1.1*k,1.7*k,2*k,g);box(x-1.58*k,y+2.2*k,z,.06,.6*k,1.7*k,glass)
 box(x+1.4*k,y+1.35*k,z,3.6*k,.7*k,2.1*k,g);add(new T.CylinderGeometry(1.05*k,1.05*k,3.5*k,16,1,false,0,pi).rotateZ(pi/2).scale(1,1.3,1),x+1.4*k,y+1.7*k,z,0x7b7a5a)
 for(const d of [-2.2,.8,2.3])for(const s of sides){add(new T.CylinderGeometry(.5*k,.5*k,.34*k,14).rotateX(pi/2),x+d*k,y+.5*k,z+s*.95*k,0x1b1c1c);add(new T.CylinderGeometry(.2*k,.2*k,.38*k,10).rotateX(pi/2),x+d*k,y+.5*k,z+s*.95*k,g)}
 for(const s of sides)for(const d of [-2.6,2.8])wire(x+d*k,y+.9*k,z+s*.8*k,x+d*1.2*k,y+.05,z+s*1.7*k,.05,charcoal)
 }
 for(const x of [-35.6,-28.4])for(const z of [-2.2,2.2])truck(x,z,10.95)
 mark('cargo 25 0');crate(25,10.95,0,10,2.9,3.4);mark('cargo 25 5');crate(24,10.95,3.2,7,2,2);mark('cargo 25 -5');crate(26,10.95,-3.2,7,2,2)
 aerial(-43,34,0,-8.2,39,0,1);aerial(-8.2,39,0,36,34,0,1)
 }else if(kind===4){
 // Small coaster: two long holds and everything else built around the stern.
 hatch(-34,26,12.6,height(-34),0x7a6d4d,1.35);hatch(3.4,27,12.6,9,0x7a6d4d,1.35)
 cabin('38 9',[[23.8,6.4],[24.8,7],[51.4,7],[52.6,5.8]],9,4.8,{over:1})
 cabin('32 14',[[25,5.8],[25.6,6.2],[38.6,6.2]],13.8,4.4,{over:.6})
 bridge('30 18',26,35.6,5.2,18.2,4.2,9.8)
 cabin('46 14',[[42.4,4.2],[52,4.2]],13.8,2.4,{over:.3,doors:false,rails:false,walk:0x55595a})
 stack(47,16.2,26,3.1,0x263839,[[4,2,0xac4928],[2.8,.3,canvas],[5.2,.3,canvas]])
 mark('');boats(45,16,9)
 mark('gear -15 0');box(-15.4,10.2,0,3.4,2.4,7,house);box(-15.4,11.5,0,4,.24,7.6,iron)
 mast(-15,36,11.6,{r:.8,nest:true,beam:9.6});mast(33,31,22.4,{r:.34,shrouds:false,yard:6})
 for(const side of sides){
 winch(-15.4,11.6,side*2.3,side);rig(-15,side*1.2,-15+side*21,14.6,23,side*2.4,27)
 steps(21,9,side*4.8,4.8);steps(41.6,13.8,side*5.2,4.2,-1)
 cowl(41,13.8,side*5.4,.66,3.2,-1);cowl(-13,9,side*7.6,.6,3,-1);cowl(20.4,9,side*8,.55,2.6,-1)
 for(const x of [30.4,37])lifebuoy(x,11.4,side*7.1,side)
 locker(53.8,9,side*3,1);mushroom(-51.4,height(-51.4),side*4)
 mark('cargo -18 '+side);drums(-18.4,9,side*8-.8,2,1)
 }
 skylight(39.8,13.86,0,2.4,3.4)
 mark('cargo -28 0');for(let j=0;j<3;j++)for(let k=0;k<5-j;k++)box(-30,11.4+j*.72,(k-(4-j)/2)*1.3,13,.64,1.2,[0xb08f5e,0xa07f50,0xbb9c6c][(j+k)%3]);for(const x of [-34,-30,-26])for(const side of sides)wire(x,11,side*4.4,x,13.7,side*1,.07,charcoal)
 mark('cargo 2 0');crate(0,11.2,-2.6,4.4,3,4);crate(6.4,11.2,2.2,3.6,2.4,3.6);drums(-6.6,11.2,1,3,4)
 aerial(-15,35,0,33,30.6,0,1.4)
 }else if(kind===1){
 // Tanker: low pipe deck, midships bridge and a separate engine house aft.
 cabin('46 7',[[33.4,6],[34.4,6.7],[56,6.7],[57.6,4.6]],7,3.5,{over:.9,walk:deck})
 cabin('46 10',[[36,5.8],[36.6,6.2],[55,6.2],[56,5.2]],10.5,3.4,{over:.6,walk:deck})
 cabin('49 14',[[42,4.7],[55,4.7]],13.9,3.4,{over:.4,doors:false,walk:0x55595a})
 stack(51,17.3,30,2.9,0x924335,[[5,2.4,0x67332b],[3.7,.26,canvas],[6.3,.26,canvas]])
 cabin('-14 7',[[-20.6,6],[-19.8,6.6],[-7.6,6.6]],7,3.5,{over:.9,walk:deck})
 cabin('-14 10',[[-19.8,5.4],[-19.2,5.8],[-8.4,5.8]],10.5,3.4,{over:.6,sides:'win',walk:deck})
 bridge('-15 14',-19.4,-10.6,4.8,13.9,3.3,9)
 mark('');boats(42,17,8.64)
 mast(-14,32,17.3,{r:.36,shrouds:false,yard:6});mast(38.8,31,13.9,{r:.42,yard:5,beam:5.6});mast(-53,24,height(-53),{r:.5,yard:4})
 // Raised walkway above the pipes, with gratings, trestles and lamps.
 for(const [a,b] of [[-52,-21],[-7,34.6]]){
 mark('walk '+a)
 for(let x=a;x<b;x+=5){
 mark('walk '+x);const X=Math.min(b,x+5)
 box((x+X)/2,10.2,0,X-x,.16,2.2,wood);for(let u=x+.5;u<X;u+=1)box(u,10.3,0,.12,.05,2.2,iron)
 for(const side of sides){wire(x,10.05,side*1.15,X,10.05,side*1.15,.22,rail);guard(x,10.3,side*1.12,X,side*1.12);wire(x+.4,7,side*1.5,x+.4,10.1,side*1,.2,iron);wire(x+.4,7.2,side*1.4,x+.4,9.9,-side*1,.09,iron)}
 }
 }
 for(let x=-50;x<33;x+=5){
 if(x>-23&&x<-6)continue
 mark('pipe '+x)
 for(const z of [-3.4,-2.5,2.5,3.4]){
 const r=Math.abs(z)>3?.36:.3
 add(new T.CylinderGeometry(r,r,5,14).rotateZ(pi/2),x+2.5,7.95,z,Math.abs(z)>3?rail:0x7a4b3a)
 for(const d of [.1,.34])add(new T.CylinderGeometry(r+.17,r+.17,.12,14).rotateZ(pi/2),x+d,7.95,z,iron)
 box(x+2.6,7.4,z,.3,.8,.6,iron)
 }
 }
 // Cargo tank lids with coamings, dogs, vents and red valve wheels.
 const valve=(x,z,y=7)=>{round(x,y+.7,z,.12,1.4,iron);round(x,y+.2,z,.34,.4,steel,.24,12);add(new T.TorusGeometry(.42,.07,6,18).rotateX(pi/2),x,y+1.42,z,0xb64a29);for(let k=0;k<2;k++)box(x,y+1.42,z,k?.8:.06,.05,k?.06:.8,0xb64a29)}
 for(let x=-49;x<33;x+=7){
 if(x>-25&&x<-4)continue
 for(const side of sides){
 mark('hatch '+x+' '+side)
 const z=side*6
 round(x,7.5,z,1.35,1,iron,1.3,24);round(x,8.1,z,1.48,.2,deck,1.48,24);round(x,8.24,z,1.2,.1,rail,.9,24)
 for(let j=0;j<8;j++){const a=j*pi/4;round(x+1.38*Math.cos(a),8.28,z+1.38*Math.sin(a),.09,.24,brass,.09,6)}
 wire(x-1.6,8.3,z,x+.2,8.4,z,.14,iron);add(new T.TorusGeometry(.26,.05,5,12).rotateX(pi/2),x,8.45,z,0xb64a29)
 mark('gear '+x+' '+side)
 valve(x+2.6,side*5);valve(x+3.8,side*5)
 round(x+3.2,8.2,side*7.2,.13,2.4,rail);add(new T.TorusGeometry(.3,.12,6,12,pi).rotateY(pi/2),x+3.2,9.4,side*7.5,rail)
 }
 }
 // Loading manifold and hose derricks amidships.
 for(const x of [7.4,9.4,11.4]){
 mark('pipe '+x+' 0');add(new T.CylinderGeometry(.34,.34,17.4,16).rotateX(pi/2),x,8.6,0,rail)
 for(const side of sides){for(const z of [4.6,6.6,8.4])add(new T.CylinderGeometry(.55,.55,.2,16).rotateX(pi/2),x,8.6,side*z,iron);valve(x,side*5.6,8.6);add(new T.CylinderGeometry(.6,.6,.12,16).rotateX(pi/2),x,8.6,side*8.75,red);box(x,7.6,side*7,.4,1.3,.5,iron)}
 }
 for(const side of sides){
 mark('derrick 2 '+side)
 round(2,14,side*4.4,.42,14,canvas,.3,16);round(2,21.1,side*4.4,.4,.3,iron)
 derrick(2,side*4.4,15.4,9.6,17.4,side*6.6)
 mark('derrick 2 '+side);wire(2,20.8,side*4.4,15.4,17.4,side*6.6,.06,charcoal);wire(15.4,17.2,side*6.6,15.4,9.6,side*6.6,.06,charcoal);wire(2,20.8,side*4.4,-9,17.4,side*3,.05,charcoal);round(15.4,9.6,side*6.6,.24,.6,yellow)
 mark('gear 15 '+side);for(let j=0;j<4;j++)add(new T.TorusGeometry(1.1-j*.2,.16,6,20).rotateX(pi/2),16.4,7.2+j*.26,side*5,0x25211f)
 steps(31,7,side*5.2,3.5);steps(-23.2,7,side*5,3.5);steps(38.8,10.5,side*6.3,.01+3.4)
 cowl(44.4,17.3,side*3.4,.66,2.6);cowl(39.6,13.9,side*3.6,.55,2.4);cowl(-9.4,13.9,side*4.6,.44,1.8)
 for(const x of [-16,46])lifebuoy(x,8.9,side*6.75,side)
 mushroom(-55.6,height(-55.6),side*3);mushroom(59.4,height(59.4),side*2.6)
 }
 winch(-47,height(-47),0,1);winch(29.4,7,0,-1)
 skylight(47,17.36,0,3,3)
 aerial(-53,23.4,0,-14,31.4,0,1);aerial(-14,31.4,0,38.8,30.6,0,1.6)
 }else{
 // Passenger liner. Long white decks step back above a dark hull.
 const plan=(x0,x1,b)=>[[x0,b*.55],[x0+3,b*.82],[x0+8,b],[x1-3,b],[x1,b*.8]]
 // Long decks break in three lengths.
 function level(names,x0,x1,b,y,h,opts){
 const p=plan(x0,x1,b),a=x0+(x1-x0)*.34,c=x0+(x1-x0)*.67
 cabin(names[0]+' '+Math.floor(y),[...p.slice(0,3),[a,b]],y,h,{...opts,rails:false});cabin(names[1]+' '+Math.floor(y),[[a,b],[c,b]],y,h,{...opts,rails:false});cabin(names[2]+' '+Math.floor(y),[[c,b],...p.slice(3)],y,h,{...opts,rails:false})
 }
 function edge(x0,x1,b,y,names){
 const p=plan(x0,x1,b),a=x0+(x1-x0)*.34,c=x0+(x1-x0)*.67
 for(const [n,half] of [[0,[...p.slice(0,3),[a,b]]],[1,[[a,b],[c,b]]],[2,[[c,b],...p.slice(3)]]] as [number,number[][]][]){
 mark('house '+names[n]+' '+Math.floor(y-3.4));prism(mirror(half),y-.26,.26,house);prism(mirror(half),y,.06,wood)
 for(let j=1;j<half.length;j++)for(const side of sides)guard(half[j-1][0],y,side*half[j-1][1],half[j][0],side*half[j][1])
 if(n!==1){const e=n?half.at(-1):half[0];guard(e[0],y,-e[1],e[0],e[1])}
 }
 }
 level([-32,2,36],-49,53,7.3,9,3.5,{over:.02,every:9});edge(-50,54,8,12.5,[-32,2,36])
 level([-28,2,32],-44,47.5,6.9,12.5,3.5,{over:.02,sides:'win',every:13});edge(-45,48.6,7.9,16,[-28,2,32])
 level([-26,1,28],-40,42.6,5.3,16,3.5,{over:.02,sides:'win',every:13});edge(-41,44,7.6,19.5,[-26,1,28])
 level([-24,0,24],-37,38,4.3,19.5,3.4,{over:.02,every:9});edge(-37.8,39,5.4,22.9,[-24,0,24])
 // Open promenades: slim columns, arched brackets and teak rails.
 for(const side of sides){
 for(const [a,b,y,z] of [[-34,43,16,7.35],[-38,46,12.5,7.65]])for(let x=a;x<=b;x+=3){
 mark('house '+(x<-13?-26:x<15?1:28)+' '+Math.floor(y))
 round(x,y+1.65,side*z,.11,3.3,house,.11,8);for(const d of [-.7,.7])wire(x,y+2.6,side*z,x+d,y+3.24,side*z,.08,house)
 }
 // Deck chairs and lockers along the promenade.
 for(let x=-31;x<40;x+=2.2){
 if(Math.round(x)%9===0)continue
 mark('chair '+x+' '+side);const z=side*5.95
 const g=new T.BoxGeometry(.5,.07,1).rotateX(side*-.12),h=new T.BoxGeometry(.5,.8,.07).rotateX(-side*.55)
 add(g,x,16.42,z+side*.2,[0xb99768,0xb0534a,0x5f7f8d][Math.round(Math.abs(x))%3]);add(h,x,16.78,z-side*.42,[0xb99768,0xb0534a,0x5f7f8d][Math.round(Math.abs(x))%3]);for(const d of [-.22,.22])wire(x+d,16.05,z,x+d,16.42,z,.05,wood)
 }
 for(const x of [-41,-14,16,41])lifebuoy(x,10.8,side*7.4,side)
 for(const x of [-32.6,-6,20])lifebuoy(x,18,side*5.4,side)
 for(const x of [-23,-4.6,4.6,23.6]){cowl(x,22.96,side*3.5,.72,2.3,-1,canvas);mushroom(x+3,22.96,side*4)}
 for(const x of [-26,0,27]){mark('gear '+x+' '+side*6.4);locker(x,19.56,side*6.2,2.2,canvas)}
 steps(-52.6,height(-52.6),side*2.6,3.4);steps(50.4,12.5,side*3.6,3.5,-1);steps(46.2,16,side*4,3.5,-1);steps(41.4,19.5,side*2.8,3.4,-1)
 }
 bridge('-34 23',-38,-28.4,5,22.96,3.3,9)
 for(const x of [-14,14])stack(x,22.96,38,3.4,0xac652b,[[5,2.4,0x67332b],[3.7,.28,canvas],[6.3,.28,canvas]])
 mark('');for(const x of [-32,-20,-8,6,18,30])boats(x,22,8.85)
 mast(-53,45,height(-53),{r:.66,nest:true,yard:7});mast(50,45,12.6,{r:.52,yard:6,beam:6.4})
 // Glass dome over the saloon, pool, games deck and after winches.
 mark('dome 0 0');round(0,23.4,0,3,.9,house,3,28);add(new T.SphereGeometry(2.8,24,8,0,pi*2,0,pi/2).scale(1,.55,1),0,23.8,0,0x44666d)
 for(let j=0;j<12;j++){const a=j*pi/6;for(let k=0;k<4;k++){const p=q=>[2.84*Math.cos(q)*Math.cos(a),23.8+1.57*Math.sin(q),2.84*Math.cos(q)*Math.sin(a)];wire(...p(k*pi/8),...p((k+1)*pi/8),.09,canvas)}}
 mark('pool 31');box(31.5,23.3,0,7,.7,4.6,canvas);box(31.5,23.62,0,6.2,.1,3.8,0x3d93a6);for(const d of [-1.5,1.5])for(const z of [-.4])wire(28,23.6,d,27.4,24.5,d,.09,brass)
 mark('gear 24 0');for(let j=0;j<5;j++)round(21.6+j*.6,23.02,(j%2-.5)*1.2,.24,.08,j%2?red:0x2f5377)
 skylight(-22.6,22.96,0,4,3);skylight(5.6,22.96,0,3,2.6)
 hatch(-58,5.4,5,height(-58));winch(-54.8,height(-54.8),0,1)
 // Dress flags between the masts.
 mark('flags 0');const at=u=>[-53+103*u,44.6-4*2*u*(1-u),0]
 for(let j=0;j<20;j++)wire(...at(j/20),...at((j+1)/20),.05,charcoal)
 aerial(-53,44,.8,50,44,.8,2.6)
 }
 // Accommodation ladder stowed along the hull.
 for(const side of sides){
 mark('gangway 20 '+side)
 for(let q=0;q<16;q++)box(20+q*.6,height(22)-1.1,side*(width(20+q*.6)+.3),.5,.07,.7,wood)
 for(const y of [-.85,-.2])wire(20,height(22)+y,side*(width(20)+.62),29.6,height(22)+y,side*(width(29.6)+.62),.07,rail)
 }
 mark('')
}
