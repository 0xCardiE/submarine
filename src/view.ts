import {vessel} from './vessel'
import {sinkTime} from './encounter'
import {portsView} from './harbour'
import {heave} from './conditions'
import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
export const rad=Math.PI/180
const shader=`
uniform float t,ar,angle,spread,sun,light,offset,sub,elevation,eye,storm,day,swell;
uniform sampler2D tex,mirror;
uniform float mist;
uniform vec4 courses[4],wakes[4];
uniform vec4 boat;


uniform vec3 splash;
uniform vec2 travel;
varying vec2 v;
float n(vec2 p){return texture2D(tex,p/256.).r;}
float f(vec2 p){return n(p)*.49+n(p*2.08)*.26+n(p*4.3)*.14+n(p*8.6)*.07+n(p*17.4)*.04;}
float wave(vec2 p){
 return f(p+vec2(t*.28,t*.54))+.4*f(p*2.6-vec2(t*.2,t*.83));}
void main(){
 vec2 uv=vec2(v.x-.5,(v.y-.447-offset)*ar)*spread;
 float a=angle+atan(uv.x),h=uv.y/sqrt(1.+uv.x*uv.x);
 float x=sin(a-sun),sx=length(vec2(x,1.-cos(a-sun)));
 float d=length(vec2(sx,h-elevation));
 vec3 amber=vec3(1.,.51,.21),cream=vec3(1.,.86,.52);
 vec3 c=mix(vec3(1.,.65,.39),vec3(.18,.365,.485),smoothstep(.0,.37,h));
 c=mix(c,vec3(.43,.58,.65),.52*smoothstep(.15,1.3,sx));
 vec2 p=vec2(sin(a)*5.+cos(a)*3.,h*22.);
 float clouds=f(p+vec2(t*.012,0.))+.16*f(p*3.);
 c=mix(c,mix(vec3(.99,.61,.39),vec3(.22,.31,.405),smoothstep(.02,.31,h)),smoothstep(.46,.69,clouds)*.83);
 c+=vec3(.32,.145,.05)*smoothstep(.53,.67,clouds)*(1.-smoothstep(.59,.71,clouds));
 c+=amber*.68*exp(-d*8.)+cream*.65*exp(-d*37.);
 c=mix(c,vec3(1.,1.,.9),1.-smoothstep(.026,.028,d));

 float noon=smoothstep(.15,.72,elevation);
 vec3 blueSky=mix(vec3(.79,.88,.92),vec3(.135,.39,.61),smoothstep(.0,.42,h));
 c=mix(c,blueSky+smoothstep(.52,.79,clouds)*.34,noon*.92);
 vec3 night=mix(vec3(.105,.175,.25),vec3(.012,.036,.088),smoothstep(0.,.43,h));
 vec2 stars=vec2(a,h)*255.;
 float star=step(.994,n(floor(stars)+.5))*(1.-smoothstep(.01,.17,length(fract(stars)-.5)));
 float moon=length(vec2(sx,h-.155));
 night+=vec3(.65,.83,1.)*(star+.81*(1.-smoothstep(.014,.015,moon))+.28*exp(-moon*22.));
 c=mix(night,c,day);
 vec3 squall=mix(vec3(.52,.62,.65),vec3(.12,.19,.24),smoothstep(.02,.31,h))+(clouds-.52)*.38;
 c=mix(c,squall*(.21+.79*day),smoothstep(.05,.88,storm));
 if(h<0.){
 float z=eye/max(-h,.0003);
 // Superimposed deep-water swells of different wavelengths.
 vec2 direction=vec2(sin(a),cos(a));
 vec2 sea=direction*z+travel;
 float swell1=dot(sea,vec2(.51,.21))-t*2.32;
 float swell2=dot(sea,vec2(-.18,.81))-t*2.86;
 float swell3=dot(sea,vec2(.26,-.04))-t*1.6;
 float lift=(.03+.16*storm)*(sin(swell1)+.46*sin(swell2)+1.4*sin(swell3));
 z*=1.-lift/eye*(1.-smoothstep(24.,85.,z));
 float crest=sin(z*.69-t*1.9+sin(a*14.+z*.23)*.9)+.55*sin(z*1.63+t*2.52+a*9.);
 z*=1.+.054*storm*crest*(1.-smoothstep(12.,65.,z));
 vec2 dir=vec2(sin(a),cos(a));
 vec2 pp=dir*z+travel;
 float far=exp(h*12.);
 float calm=1.-smoothstep(45.,350.,z);
 float detail=1.-smoothstep(12.,125.,z);
 vec2 wp=mat2(.79,.613,-.613,.79)*pp*1.35;
 float r=n(wp*.74+vec2(.27*t,.11*t));
 vec2 uv1=wp*.95+vec2(-.37*t,.18*t)+r*.64;
 vec2 uv2=mat2(.75,-.66,.66,.75)*wp*3.5+vec2(.27*t,-.73*t)+r*.91;
 float yy=n(uv1),yy2=n(uv2);
 vec2 slope=vec2(n(uv1+vec2(.32,0.)),n(uv1+vec2(0.,.32)))-yy;
 slope+=.53*detail*(vec2(n(uv2+vec2(.39,0.)),n(uv2+vec2(0.,.39)))-yy2);
 vec2 rip=pp*vec2(4.,14.)+vec2(t*.57,t*1.48)+yy;
 slope+=.32*detail*detail*(vec2(n(rip),n(rip+.36))-.5);
 slope*=.23+.72*detail;
 slope+=(vec2(n(pp*.12+t*.12),n(pp*.21-t*.18))-.5)*.17;
 slope+=storm*vec2(.085*sin(z*.98+t),.125*crest)*calm;
 slope+=calm*(.055+.12*storm)*(vec2(.51,.21)*cos(swell1)+vec2(-.11,.48)*cos(swell2)+vec2(.37,-.07)*cos(swell3));
 vec3 N=normalize(vec3(slope.x,1.,slope.y));
 vec3 refl=reflect(normalize(vec3(dir.x,h,dir.y)),N);
 float spec=dot(refl,normalize(vec3(sin(sun),elevation,cos(sun))));
 float br=smoothstep(-.2,.35,refl.y+h*.75);
 vec3 deep=vec3(.018,.121,.155),blue=vec3(.34,.57,.65);
 c=mix(deep,blue,br*(.55+.33*far))+.035*(r-.5);
 c+=vec3(.025,.11,.115)*smoothstep(.59,.9,r)*(1.-far);
 float gold=exp(-sx*5.)*(1.-storm)*(1.-noon);
 c+=vec3(.48,.235,.12)*br*gold*(.38+.62*far);
 spec*=1.-.16*storm;
 c+=vec3(1.,.61,.26)*pow(max(0.,spec),110.)*1.65;
 c+=vec3(1.,.94,.76)*pow(max(0.,spec),830.)*2.;
 c=mix(c,vec3(.325,.467,.54)+amber*gold*.34,1.-smoothstep(0.,.028,-h));
 float foam=smoothstep(1.02,1.52,crest+.43*(yy2-.5))*smoothstep(.38,.96,storm)*calm;
 c=mix(c,vec3(.7,.82,.84),foam*.75);
 c=mix(c*.28+vec3(.005,.028,.052)+vec3(.18,.29,.45)*gold*br,c,day);
 float lunar=max(0.,dot(refl,normalize(vec3(sin(sun),.155,cos(sun)))));
 c+=vec3(.47,.68,.94)*(1.-day)*(1.-storm)*(.6*pow(lunar,95.)+pow(lunar,610.));
 c=mix(c,vec3(.48,.58,.64)*(.19+.81*day),storm*exp(h*19.));
 vec2 samplePt=vec2(v.x,2.*(.447+offset)-v.y)+slope*(.013+abs(h)*.93);
 vec4 mirrored=texture2D(mirror,samplePt);
 float weight=(1.-smoothstep(.0,.16,-h))*.57*mirrored.a;
 c=mix(c,pow(max(mirrored.rgb,vec3(0.)),vec3(.455)),weight);
 if(boat.w>0.){
 vec2 vpos=direction*z+boat.xy;
 vec2 forward=vec2(sin(boat.z),cos(boat.z));
 float station=dot(vpos,forward),off=abs(dot(vpos,vec2(forward.y,-forward.x)));
 float flow=clamp(35.-station,0.,160.);
 float edge=clamp(sqrt(flow)*.83,0.,3.7);
 float water=abs(off-edge)+1.2*(yy-.5);
 float side=(1.-smoothstep(.0,1.9,water))*(1.-smoothstep(27.,39.,abs(station)));
 float stern=(1.-smoothstep(2.,11.,off))*(1.-smoothstep(-39.,-25.,station)) * smoothstep(-132.,-40.,station);
 float ripple=abs(off-flow*.17);
 float curl=(1.-smoothstep(.4,2.1,ripple))*smoothstep(1.,16.,flow)*(1.-smoothstep(22.,104.,flow));
 float turbulence=f(vpos*.8+forward*t*2.);
 c=mix(c,vec3(.76,.92,.92)*(.32+.68*day),clamp((side*1.52+stern+.93*curl)*smoothstep(.26,.86,turbulence+.38*(yy2-.5))*boat.w,0.,.92));
 }
 for(int id=0;id<4;id++){
 vec4 trail=wakes[id],track=courses[id];
 if(trail.x>0.){
 vec2 rel=direction*z-track.xy;
 float along=dot(rel,track.zw);
 float across=dot(rel,vec2(track.w,-track.z));
 float back=trail.x-along;
 float age=back/max(1.,trail.y);
 float fade=smoothstep(.0,5.,along)*(1.-smoothstep(.15,1.08,age))*smoothstep(-2.,1.,back);
 if(fade>0.){
 float grain=f(vec2(across*2.,along*.74)+vec2(t*.54,-t*.83));
 float turbulence=(grain-.5)*(.55+age*3.)+(yy-.5)*.51;
 float halfWidth=.24+age*1.6+.003*z;
 float offset=trail.w>.5?.013*along+.57:0.;
 float crossTrack=abs(abs(across+turbulence)-offset)/halfWidth;
 float curl=1.-smoothstep(.07,.67,abs(crossTrack-.91));
 float middle=1.-smoothstep(.18,1.15,crossTrack);
 float bubbles=smoothstep(.23,.82,grain*.54+yy2*.29+yy*.31);
 float core=exp(-abs(back)*.19)*middle;
 float froth=clamp((curl*.8+middle*.52+core)*bubbles,0.,1.);
 c=mix(c,vec3(.14,.46,.48)*(.3+.7*day),middle*.57*fade*trail.z);
 c=mix(c,vec3(.88,.97,1.)*(.44+.56*day),froth*fade*trail.z);
 }
 }
 }
 if(splash.z>0.){
 float radius=length(direction*z-splash.xy);
 float ring=abs(radius-splash.z*13.+(yy-.5)*6.);
 c=mix(c,vec3(.84,.93,.97)*(.4+.6*day),(1.-smoothstep(.0,7.,ring))*(1.-splash.z/4.)*r);
 }

 }
 c=mix(c,vec3(.67,.75,.80)*(.26+.74*day),mist*exp(-abs(h)*6.));
 c+=vec3(.44,.55,.69)*swell;
 c+=.038*(n(gl_FragCoord.xy)-.5);
 if(sub>0.) {
 vec2 l=vec2(v.x*8.,v.y*2.);
 float rays=f(l+vec2(.04*t,v.y*.3));
 c=mix(vec3(.008,.045,.089),vec3(.05,.46,.54),pow(v.y,2.)*(.25+rays));
 c+=.095*smoothstep(.86,1.,n(v*vec2(145.,195.)-vec2(0.,t*3.)));
 c+=vec3(.072,.138,.152)*smoothstep(.72,1.,v.y)*(.74+sin(v.x*8.+t*.21)*.24);
 c+=vec3(.19,.21,.16)*smoothstep(.95,.995,n(v*vec2(280.,155.)+vec2(-t*1.72,t*.5)));
 }
 gl_FragColor=vec4(c,1.);
}`
function freighter(i){
 const g=new T.Group(),pieces=[],colors=[]
 function part(geo,col,x,y,z,rot=0){
 geo.rotateZ(rot);geo.translate(x,y,z);let a=geo.index?geo.toNonIndexed():geo
 a.deleteAttribute('uv');a.clearGroups()
 let c=new T.Color(col),rgb=[]
 for(let j=0;j<a.attributes.position.count;j++)rgb.push(c.r,c.g,c.b)
 a.setAttribute('color',new T.Float32BufferAttribute(rgb,3));pieces.push(a)}
 const box=(x,y,w,h,d,c,z=0)=>part(new T.BoxGeometry(w,h,d),c,x,y,z)
 const beam=(x,y,u,w,r=.22,c=0x252731,z=0)=>part(new T.BoxGeometry(Math.hypot(u-x,w-y),r,r),c,(x+u)/2,(y+w)/2,z,Math.atan2(w-y,u-x))
 let dark=0x242c33,red=i===1?0x435865:0x9c4531,white=0xb9ae91
 const hull=new T.Shape()
 hull.moveTo(-76,13);hull.lineTo(-56,12);hull.lineTo(-55,9);hull.lineTo(51,9);hull.lineTo(52,12);hull.lineTo(75,12);hull.lineTo(73,5);hull.lineTo(65,1);hull.lineTo(64,-3);hull.lineTo(-66,-3);hull.closePath()
 part(new T.ExtrudeGeometry(hull,{depth:17,bevelEnabled:false}),dark,0,0,-8.5)
 box(0,.8,138,2.4,17.2,red)
 for(let k=-65;k<=65;k+=3){box(k,6.7,.74,.72,17.15,0x0d151c);box(k,k<-55||k>51?13:10,.15,2,17,.0+dark)}
 for(let j of [-1,1]){
 beam(-55,10.6,51,10.6,.15,dark,j*8.4)
 if(i===0)for(let x of [-43,-24,31,45])box(x,10,12,2.4,13,0x53463e)
 for(let x of [-64,61])box(x,14,11,3.8,12,0x595b56)
 }
 if(i===1){
 // Long, low tanker with an aft deckhouse and raised catwalk.
 for(let x=-49;x<36;x+=12){
 box(x,10.7,10,3.8,14,0x74463b);box(x,13,3,1,3,0xba8d73)
 }
 for(let z of [-4,0,4])box(-9,14,98,.85,1.1,0x979689,z)
 for(let k=0;k<4;k++)box(43,11+k*4,25-k*3,4,16-k,0xb4bbb0)
 for(let x=34;x<50;x+=3)box(x,22,2,1.5,13.3,dark)
 box(55,23,7,17,6,0x90362b);box(55,32,7,3,6,dark)
 beam(-47,11,-47,30,1);beam(39,23,39,34,1);beam(-47,30,39,34,.16)
 }else if(i===2){
 // Passenger liner with long galleries, lifeboats and twin funnels.
 for(let k=0;k<4;k++){
 let w=109-k*14
 box(0,11+k*4,w,4,16-k,0xeee6ce);box(0,13+k*4,w+2,.45,17-k,0x433d37)
 for(let j=-w/2+2;j<w/2;j+=3.5)box(j,11+k*4,2,1.6,16.3-k,j%5>3?0xffbe6f:dark)
 }
 for(let x of [-14,16]){box(x,31,9,13,7,0xb66931);box(x,38,9,3,7,dark)}
 for(let x of [-48,48]){beam(x,12,x,36,.9);beam(x,35,0,24,.25)}
 for(let x=-38;x<=38;x+=13)for(let z of [-8,8])box(x,22,9,2,2,0xbd612e,z)
 }else if(i===3){
 // Compact gray escort silhouette.
 box(-9,12,60,6,14,0x667783);box(-19,18,24,7,12,0x879298)
 box(-20,22,19,3,13,0x4d565d);box(-20,24,23,1,14,0x999e9b)
 box(10,19,9,16,8,0x616c71);box(10,27,9,3,8,dark)
 for(let x of [-16,-9])beam(x,22,-11,42,.94)
 beam(-20,36,-2,36,.8);beam(-11,41,49,11,.21)
 for(let x of [30,42,55])box(x,11,8,4,11,0x57646a)
 }else{
 for(let k=0;k<4;k++){
 let w=[34,27,17,18][k],x=[5,4,-2,-2][k]
 box(x,11+k*4,w,4,16-k,white)
 box(x,13+k*4,w+2,.55,17-k,0x373d40)
 for(let j=-w/2+1;j<w/2;j+=2.45)box(x+j,11.4+k*4,1.55,1.5,16.3-k,k==3&&j<0?0xffb358:dark)
 }
 box(10,25,6,13,6,red);box(10,31,6.3,3,6.3,dark);box(10,26,6.1,1,6.1,white)
 for(let x of [-42,37]){
 beam(x,9,x,41,.85);beam(x-4,35,x+4,35,.6);beam(x,41,x+20,10,.21);beam(x,40,x-22,12,.21)
 for(let s of [-1,1]){beam(x,12,x+s*15,25,.68,0x594e42);beam(x,35,x+s*15,25,.2);beam(x+s*15,25,x+s*15,12,.15)}
 }
 beam(-42,40,37,40,.16);beam(-2,25,-2,34,.5)
 for(let j=0;j<2;j++){box(13+j*6,17,5,1.8,2,0xa65c36,8);beam(10+j*6,17,11+j*6,20,.4)}
 box(37+2,40,4,2,.4,red)
 }
 g.add(new T.Mesh(mergeGeometries(pieces),new T.MeshStandardMaterial({vertexColors:true,roughness:.88})))
 const canvas=document.createElement('canvas');canvas.width=canvas.height=64
 let ctx=canvas.getContext('2d'),gr=ctx.createRadialGradient(32,32,1,32,32,32)
 gr.addColorStop(0,'#fff');gr.addColorStop(1,'#fff0');ctx.fillStyle=gr;ctx.fillRect(0,0,64,64)
 const map=new T.CanvasTexture(canvas)
 for(let k=0;k<32;k++){
 const s=new T.Sprite(new T.SpriteMaterial({map,color:k<20?0x242831:0xfff6df,transparent:true,depthWrite:false}))
 g.add(s)
 }
 const wake=new T.Group()
 for(let j=0;j<32;j++){
 const puff=new T.Sprite(new T.SpriteMaterial({map,color:0xdbf8f2,transparent:true,depthWrite:false}))
 wake.add(puff)
 }
 g.add(wake);g.userData.wake=wake
 return g
}
function dress(g,i){
 let group=new T.Group();g.add(group)
 const skin=new T.MeshBasicMaterial({color:0xaf9071}),cloth=new T.MeshLambertMaterial({color:0x263645})
 const cube=new T.BoxGeometry()
 const piece=(parent,x,y,z,w,h,d,m)=>{
 const box=new T.Mesh(cube,m);box.position.set(x,y,z);box.scale.set(w,h,d);parent.add(box);return box
 }
 let people=[]
 for(let j=0;j<4;j++){
 let actor=new T.Group();group.add(actor)
 piece(actor,0,1.14,0,.49,.79,.43,cloth)
 piece(actor,0,1.7,0,.34,.38,.35,skin)
 piece(actor,0,1.93,0,.44,.15,.46,cloth)
 for(let sign of [-1,1]){
 piece(actor,0,.42,sign*.13,.21,.84,.21,cloth)
 piece(actor,0,1.17,sign*.29,.16,.68,.17,cloth)
 }
 people.push(actor)
 }
 const lit=new T.MeshBasicMaterial({color:0xffc97e})
 const lamps=[]
 for(let j=0;j<10;j++)lamps.push(piece(group,-45+10*j,7,0,.85,.82,17.4,lit))
 let sparks=[]
 for(let j=0;j<20;j++){
 const m=new T.SpriteMaterial({map:g.children[1].material.map,color:j%2?0xff651a:0xffc950,depthWrite:false,blending:T.AdditiveBlending})
 let v=new T.Sprite(m);group.add(v);sparks.push(v)
 }
 let bits=[]
 for(let j=0;j<12;j++)bits.push(piece(group,0,0,0,1+j%4,.6,1.4,cloth))
 return (s,t,day,age)=>{
 people.forEach((v,j)=>{
 v.visible=s.hp>0
 v.position.set(-38+j*22+5*Math.sin(t*.58+j),9.35,j%2?7.88:-7.88)
 const stride=Math.sin(t*7+j)*.5
 v.children[3].rotation.z=v.children[6].rotation.z=stride
 v.children[4].rotation.z=v.children[5].rotation.z=-stride
 })
 lamps.forEach(v=>v.visible=day<.6)
 sparks.forEach((v,j)=>{
 v.visible=s.burning&&(s.hp>0||age<42)||age<4
 if(!v.visible)return
 let q=(j*.127+t*.87)%1
 v.position.set(-10+Math.sin(j*5+t)*9+q*7,10+q*18,9*Math.sign(Math.cos(j)))
 v.scale.set(8+6*q,16+q*6,1);v.material.opacity=(1-q)*.86
 })
 bits.forEach((v,j)=>{
 v.visible=age<6&&age>=0
 if(v.visible){v.position.set((j%2?1:-1)*age*(j+5),Math.max(.7,12+(j+3)*age-6*age*age),Math.sin(j*15)*age*13);v.rotation.z=age*j}
 })
 }
}

export function createView(canvas,height){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,preserveDrawingBuffer:false})
 renderer.autoClear=false;renderer.localClippingEnabled=true
 const scene=new T.Scene(),sky=new T.Scene(),cam=new T.PerspectiveCamera(45,1,.5,48000),fixed=new T.Camera()
 let noise=new T.DataTexture(Uint8Array.from({length:65536},()=>Math.random()*256),256,256,T.RedFormat)
 
 for(let tx of [noise]){tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.magFilter=tx.minFilter=T.LinearFilter;tx.needsUpdate=true}
 const mirror=new T.WebGLRenderTarget(640,320)
 const towns=portsView(scene)
 let u:any={boat:{value:new T.Vector4()},courses:{value:Array.from({length:4},()=>new T.Vector4())},wakes:{value:Array.from({length:4},()=>new T.Vector4())},splash:{value:new T.Vector3()},mirror:{value:mirror.texture},mist:{value:0},tex:{value:noise},travel:{value:new T.Vector2()}}
 for(let name of 't ar angle spread sun light offset sub elevation eye storm day swell'.split(' '))u[name]={value:0}
 sky.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:u,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:shader,depthTest:false,depthWrite:false})))
 const sun=new T.DirectionalLight(0xffcc89,3.2);sun.position.set(-5,3,-2)
 const ambient=new T.HemisphereLight(0xfff4e3,0x8db4d8,1.32)
 scene.add(sun,ambient);scene.fog=new T.FogExp2(0xb99c81,.000071)
 const terrain=new T.PlaneGeometry(40960,40960,288,288);terrain.rotateX(-Math.PI/2)
 const pos=terrain.attributes.position,col=new T.BufferAttribute(new Float32Array(pos.count*3),3)
 terrain.setAttribute("color",col)
 const surface=new T.Mesh(terrain,new T.ShaderMaterial({
 uniforms:{grain:{value:noise},light:u.light,veil:u.mist},vertexColors:true,side:T.DoubleSide,
 vertexShader:`
 varying vec3 pt,normalV,tint;
 void main(){pt=position;normalV=normal;tint=color;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `,
 fragmentShader:`
 uniform sampler2D grain;
 uniform float light,veil;
 varying vec3 pt,normalV,tint;
 float layer(vec2 u){return texture2D(grain,u/256.).r;}
 void main(){
 if(pt.y<0.) discard;
 vec2 uv=pt.xz+pt.y*vec2(.26,.64);
 float f=.4*layer(uv*.017)+.27*layer(uv*.065)+.2*layer(uv*.21)+.13*layer(uv*.64);
 float sun=max(0.,dot(normalize(normalV),normalize(vec3(-.86,.28,-.48))));
 float cliff=smoothstep(.33,.79,1.-normalV.y+f*.42);
 vec3 brush=mix(vec3(.055,.122,.115),vec3(.205,.246,.186),f);
 vec3 rock=mix(brush,vec3(.34,.294,.26),max(cliff,1.-smoothstep(.0,4.,pt.y)));
 vec3 lit=rock*(.63+sun*1.14)*(.6+f*.82)+vec3(.043,.047,.07);
 float elevation=clamp(pt.y*.003,0.,1.);
 float trees=smoothstep(.35,.68,layer(uv*.004)+.27*(f-.5))*(1.-cliff);
 lit=mix(lit,vec3(.06,.116,.082)*(.64+.46*f)*(.66+sun*.92),trees*.66);
 lit+=vec3(.039,.042,.022)*layer(uv*.001)*elevation;
 float haze=1.-exp(-length(pt.xz)*(.00013+.00054*veil));
 lit=mix(lit,vec3(.48,.62,.68),haze*.76);
 gl_FragColor=vec4(lit*light,1.);
 }`
 }))
 scene.add(surface)
 let ox=Infinity,oz=Infinity
 function rebuild(p){
 ox=Math.round(p.x/160)*160;oz=Math.round(p.z/160)*160
 for(let i=0;i<pos.count;i++){
 let x=ox+pos.getX(i),z=oz-pos.getZ(i),h=height(x,z)
 let detail=(Math.sin(x*.057+z*.017)+Math.cos(z*.067-x*.078))*.5
 pos.setY(i,h>0?h+detail*Math.min(h*.23,13):Math.max(-2,h))
 let s=Math.max(.08,Math.min(1,.34+detail*.24+h/1200))
 if(h<9)col.setXYZ(i,.28,.255,.19)
 else col.setXYZ(i,.065+s*.16,.097+s*.14,.072+s*.105)
 }
 terrain.computeVertexNormals();pos.needsUpdate=col.needsUpdate=true;terrain.computeBoundingSphere()
 }
 // Reuse a single depth-tested spray cloud for sea impacts.
 const particles=new T.BufferGeometry(),dots=new T.BufferAttribute(new Float32Array(400*3),3)
 particles.setAttribute('position',dots)
 const spray=new T.Points(particles,new T.ShaderMaterial({
 uniforms:{size:{value:1},opacity:{value:1}},
 vertexShader:`uniform float size;
 void main(){
 vec4 pos=modelViewMatrix*vec4(position,1.);
 gl_Position=projectionMatrix*pos;
 gl_PointSize=clamp(size/max(1.,-pos.z),1.,45.);
 }`,
 fragmentShader:`uniform float opacity;
 void main(){
 float a=length(gl_PointCoord-.5);
 gl_FragColor=vec4(.82,.93,.97,opacity*(1.-smoothstep(.06,.49,a)));
 }`,transparent:true,depthWrite:false,depthTest:true
 }))
 spray.frustumCulled=false;scene.add(spray)
 const own=vessel();scene.add(own.group)
 const pool=new Map()
 function getActor(s){
 let key=s.i+':'+s.type
 if(!pool.has(key)){
 const g=freighter(s.type),update=dress(g,s.type)
 ;(g.children[0] as T.Mesh<any,any>).material.clippingPlanes=[new T.Plane(new T.Vector3(0,1,0),0)]
 const core=new T.Sprite(new T.SpriteMaterial({map:(g.children[1] as T.Sprite).material.map,color:0xffb33e,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 scene.add(core,g);pool.set(key,{g,core,update})
 }
 return pool.get(key)
 }
 return (w,h,p,targets,spread,t,weather,station,orbit,rise,sternView)=>{
 const scope=station==='scope',deck=station==='deck',bridge=station==='bridge'||deck,outside=station==='view',rear=outside&&sternView,below=outside&&(rear||p.depth>.2)
 const yaw=p.heading*rad,a=outside?yaw+orbit:p.bearing*rad
 // Pull back from the screws as the stern camera moves around the hull.
 const close=rear?Math.max(0,Math.cos(orbit))**2:0
 const radiusBoat=rear?15.8+Math.max(0,.95-close)*52:Math.max(68,80/spread*1.15)
 const east=outside?-Math.sin(a)*radiusBoat-(32*close*Math.sin(yaw)):bridge?(deck?15:4.16)*Math.sin(yaw):0
 const north=outside?-Math.cos(a)*radiusBoat-(32*close*Math.cos(yaw)):bridge?(deck?15:4.16)*Math.cos(yaw):0

 if(Math.hypot(p.x-ox,p.z-oz)>470)rebuild(p)
 surface.position.set(ox-p.x,0,p.z-oz);surface.visible=p.depth<=12
 const ratio=Math.min(devicePixelRatio,1.5,1550/w)
 if(canvas.width!==Math.floor(w*ratio)||canvas.height!==Math.floor(h*ratio))renderer.setSize(w*ratio,h*ratio,false)
 const fx=p.splash
 u.boat.value.set(east,north,yaw,(outside||bridge)&&!below?Math.min(1,p.speed*.135):0)
 u.wakes.value.forEach(v=>v.set(0,0,0,0));u.splash.value.set(0,0,0)
 p.runs.filter(q=>!q.gun).concat(p.fade?[p.fade]:[]).slice(0,4).forEach((q,i)=>{
 const x=q.to.x-q.from.x,y=q.to.z-q.from.z,len=Math.hypot(x,y)||1
 const progress=q.time?1:(p.time-q.start)/(q.when-q.start)
 u.courses.value[i].set(q.from.x-p.x-east,q.from.z-p.z-north,x/len,y/len)
 u.wakes.value[i].set(len*progress,1140,(q.foam?1:.52)*(q.time?Math.max(0,1-(p.time-q.time)/4):1),q.count-1)
 })
 if(fx&&p.time-fx.time<4)u.splash.value.set(fx.x-p.x-east,fx.z-p.z-north,p.time-fx.time)
 spray.visible=!below&&!!fx&&p.time-fx.time>=0&&p.time-fx.time<3.6&&p.depth<=12
 if(spray.visible){
 const age=p.time-fx.time,scale=fx.dud?.22:fx.gun?.81:1.16
 spray.position.set(fx.x-p.x,0,p.z-fx.z)
 spray.material.uniforms.size.value=ratio*w*scale*(2.5+age*1.6)/spread
 spray.material.uniforms.opacity.value=(1-age/3.6)*(.32+.57*weather.day)
 let total=0
 for(let j=0;j<dots.count;j++){
 const u=age/(1.05+2.55*Math.abs(Math.sin(j*21.75)))
 if(u>=1)continue
 const r=Math.abs(Math.sin(j*18.12)),width=(2+u*34)*r*scale
 const height=4*u*(1-u)*scale*(1-.63*r)*(14+42*Math.abs(Math.sin(j*11.36)))
 dots.setXYZ(total++,width*Math.sin(j*2.39),height,width*Math.cos(j*2.39))
 }
 dots.needsUpdate=true;particles.setDrawRange(0,total)
 }
 u.travel.value.set(p.x*.095+east,p.z*.095+north)
 const {phase,day,sunHeight,storm,flash}=weather
 u.mist.value=weather.fog
 towns(p,t,day,below)
 let bob=heave(t,storm)-(p.tilt||0)+p.pitch*.002,light=(.15+.85*day)*(1-.42*storm)+flash*.4
 scene.fog.color.setHex(storm>.3?0x85969f:day<.5?0x22334b:0xb9a68c).multiplyScalar(light)
 scene.fog.density=.000071+.00042*storm*storm+.00036*weather.fog
 const wave=(.072+storm*.33)*Math.sin(t*1.23)
 const lift=outside?radiusBoat*rise*h/w*spread:0
 let eye=rear?lift-3.02:outside?lift+1:bridge?(deck?3.5:6.58)+wave:1.65+Math.max(0,1-p.depth/8)*4
 if(outside)bob=rise-.045
 own.group.visible=outside||bridge
 if(own.group.visible){
 own.show(bridge&&!deck,below,storm,p.propPhase||0,p.speed)
 own.group.position.set(0,below?0:wave,0)
 own.group.rotation.set(below?.013*Math.sin(t*.67):(.005+.018*storm)*Math.cos(t*1.23),-yaw,(.012+.05*storm)*Math.sin(t*.94),'YXZ')
 }
 if(below){
 surface.visible=false;scene.fog.color.setHex(0x154756);scene.fog.density=.007
 }

 Object.entries({ar:h/w,angle:a,t,spread,sun:day<.5?phase+1.66:phase-.069,elevation:sunHeight,eye,light,offset:bob,sub:p.depth>12||below?1:0,storm,day,swell:flash}).forEach(([k,v])=>u[k].value=v)
 cam.fov=2*Math.atan(spread*h/w/2)/rad;cam.aspect=w/h;cam.updateProjectionMatrix()
 cam.projectionMatrix.elements[9]=.106-2*bob
 cam.position.set(east,eye,-north);cam.rotation.y=-a
 ambient.intensity=rear?3.5:below?2.45:1.32*light;sun.intensity=rear?3.15:below?2.45:3.2*light
 ambient.color.setHex(below?0x8be4f3:0xfff4e3)
 sun.color.setHex(below?0xb5e7ee:storm>.3?0xddedfb:0xffdcac)
 for(const {g,core} of pool.values())g.visible=core.visible=false
 targets.filter(s=>s.visible&&p.depth<=12&&!below).forEach(s=>{
 const i=s.type,{g,core,update}=getActor(s)
 const sinking=s.sunk!==null
 let sink=sinking?Math.min(1,(p.time-s.sunk)/sinkTime):0
 let heel=sink*(s.i%2?1:-1)
 g.position.set(s.x-p.x,-.1+(.21+storm*1.7)*Math.sin(t+i)-(sink*6+Math.pow(sink,3.8)*108),p.z-s.z)
 g.rotation.y=-Math.PI/2-s.course*rad;g.rotation.z=(.004+storm*.042)*Math.sin(t+i)+heel*.48;g.rotation.x=heel*.97+storm*.08*Math.sin(t*1.4+i)
 let hit=p.time-s.flash;update(s,t,day,hit)
 core.visible=p.depth<=12&&s.visible&&hit<(s.hp>0?.62:1.6)
 if(core.visible){core.position.copy(g.position);core.position.y+=10+hit*12;core.scale.setScalar((s.hp>0?12:24)+Math.sqrt(hit)*(s.hp>0?48:105));core.material.opacity=Math.max(0,1-hit/1.6);core.rotation.x=t}
 g.visible=p.depth<=12&&s.visible;g.scale.setScalar([1,1.16,1.3,.66][i])
 const wash=g.userData.wake
 wash.visible=!s.docked&&p.mode!=='training'&&!sinking
 if(wash.visible)wash.children.forEach((v,j)=>{
 const u=((j>>1)/16+t*.088)%1
 const swift=s.flee>p.time||s.excursion
 v.position.set(58+u*(swift?175:100),.63+.38*Math.cos(j+t*2.32),(j%2?1:-1)*(6+u*24+1.6*Math.sin(j+t)))
 v.scale.set(30+u*24,3+u*(swift?6:2),1)
 v.material.opacity=(1-u)*(swift?.79:.46)*(.37+.63*day)
 })
 g.children.slice(1,33).forEach((b:any,k)=>{
 let r=((k+t*1.6)%20)/20
 if(k<20){b.visible=sink<.84;b.position.set((s.burning?-8:[10,55,16,10][i])+r*90,32+Math.sqrt(r)*17+2*Math.sin(19*r+t),0);b.scale.set(12+r*32,9+19*r,1);b.material.opacity=(s.burning?.82:.45)*(1-r)*(1-sink)}
 else {b.position.set(-74+(k-20)*15,1+Math.sin(k+t*3)*.35,9*(Math.sin((s.bearing-s.course)*rad)>0?1:-1));b.scale.set(24,k===20?6:2,1);b.material.opacity=(s.docked||p.mode==="training"?0:.54)*(1-sink)}
 })
 })
 if(p.depth<=12&&!below){
 renderer.setRenderTarget(mirror);renderer.setClearColor(0,0);renderer.clear();renderer.render(scene,cam);renderer.setRenderTarget(null)
 }
 const radius=Math.ceil(Math.min(h*.45,w*.465)*ratio)+3
 if(scope){renderer.setScissor(Math.floor(canvas.width/2-radius),Math.floor(canvas.height/2-radius),radius*2,radius*2);renderer.setScissorTest(true)}
 renderer.setClearColor(0,1);renderer.clear();renderer.render(sky,fixed);renderer.render(scene,cam)
 if(scope)renderer.setScissorTest(false)
 }
}
