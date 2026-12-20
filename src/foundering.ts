import {attached,fireRoot} from './breakage'
import {casualty,fireSites} from './damage'
import {batch} from './life'
import {castaways} from './rescue'
import * as T from 'three'
import {swell,hullWidth,deckHeight} from './fleet'
const smooth=T.MathUtils.smoothstep
export function descent(f,side){
 // Flooding, bow plunge, stern lift and final slide. Leave the last seconds for the wash.
 const bow=smooth(f,.11,.73),slip=smooth(f,.63,.94)
 return {pitch:.08*smooth(f,0,.34)+.88*bow+.25*slip,
 roll:side*(.21*smooth(f,0,.46)+.34*smooth(f,.4,.89)),
 drop:5*smooth(f,0,.38)+19*bow+73*slip}
}
const waterline=new T.Plane(new T.Vector3(0,1,0),0)
// A continuous rising noise field breaks the flame front into moving tongues.
const sheet=new T.PlaneGeometry(1,1)
// Roll soft smoke volumes through a layer of turbulent density. A short
// front-to-back integration gives each billow a shaded core and lit rim.
export function billow(){
 const mat=new T.ShaderMaterial({
 transparent:true,depthWrite:false,
 uniforms:{time:{value:0},opacity:{value:0},ember:{value:0},light:{value:0}},
 vertexShader:`
 varying vec2 uv0;
 void main(){
 uv0=uv;
 vec4 center=modelViewMatrix*vec4(0.,0.,0.,1.);
 center.xy+=position.xy*length(modelMatrix[0].xyz);
 gl_Position=projectionMatrix*center;
 }`,
 fragmentShader:`
 varying vec2 uv0;
 uniform float time,opacity,ember,light;
 float hash3(vec3 p){
 p=fract(p*vec3(.1031,.103,.0973));
 p+=dot(p,p.yxz+33.33);
 return fract((p.x+p.y)*p.z);
 }
 float field(vec3 p){
 vec3 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
 vec3 d=vec3(0.,1.,0.);
 return mix(mix(mix(hash3(i),hash3(i+d.yxx),u.x),mix(hash3(i+d),hash3(i+d.yyx),u.x),u.y),
 mix(mix(hash3(i+d.xxy),hash3(i+d.yxy),u.x),mix(hash3(i+d.xyy),hash3(i+1.),u.x),u.y),u.z);
 }
 void main(){
 vec2 q=2.*uv0-1.;
 if(dot(q,q)>1.)discard;
 float alpha=0.,shine=0.;
 for(int i=0;i<5;i++){
 vec3 v=vec3(q,.8-.4*float(i));
 vec3 p=v*2.7+vec3(time*.28,-time*.67,time*.24);
 float n=field(p)+.49*field(p*2.21)+.21*field(p*5.31);
 float density=smoothstep(.03,.58,1.-dot(v,v)+.73*(n-.96));
 float a=(1.-alpha)*density*.52;
 shine+=a*(.11+.17*v.y+.17*v.z+.31*(n-.69));
 alpha+=a;
 }
 float rim=1.-smoothstep(.72,1.,length(q));
 vec3 col=vec3(.082,.078,.079)+vec3(1.,.98,.96)*shine*light;
 col+=vec3(.74,.246,.05)*ember*max(0.,.61-q.y);
 gl_FragColor=vec4(col,alpha*rim*opacity);
 }`
 })
 const v=new T.Mesh(sheet,mat);v.layers.set(1);return v
}
export function breeze(t,storm){
 const yaw=.55+.32*Math.sin(.046*t)+.18*Math.cos(.09*t)
 const speed=(.26+storm*.87)*(1+.12*Math.sin(.51*t))
 return {x:speed*Math.cos(yaw),z:speed*Math.sin(yaw)}
}
export function flame(index){
 const mat=new T.ShaderMaterial({
 uniforms:{phase:{value:index*13.1},heat:{value:0},wind:{value:0}},
 transparent:true,depthWrite:false,side:T.DoubleSide,
 vertexShader:`
 varying vec2 v;
 void main(){
 v=uv;
 vec4 center=modelViewMatrix*vec4(0.,0.,0.,1.);
 center.xy+=position.xy*vec2(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz));
 gl_Position=projectionMatrix*center;
 }`,
 fragmentShader:`
 varying vec2 v;
 uniform float phase,heat,wind;
 float hash(vec2 p){vec3 a=fract(p.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
 float noise(vec2 p){
 vec2 a=floor(p),u=fract(p);u=u*u*(3.-2.*u);
 return mix(mix(hash(a),hash(a+vec2(1.,0.)),u.x),mix(hash(a+vec2(0.,1.)),hash(a+1.),u.x),u.y);
 }
 void main(){
 float y=v.y;
 vec2 p=vec2(v.x*6.+phase*.09,y*3.4-phase);
 float curl=noise(p)+.53*noise(p*2.35)+.21*noise(p*5.4);
 float x=(v.x-.5)*2.-wind*y*y+.23*y*sin(phase+y*6.);
 float tongue=noise(vec2(13.*x,4.*y-phase*1.41)+curl)+.5*noise(p*7.21);
 x+=.24*(curl-.9)*y;
 float core=1.-length(vec2(x*(1.12+y),y*1.29))+.75*(curl-.9)+.36*(tongue-.78);
 float a=heat*smoothstep(-.02,.35,core)*smoothstep(0.,.12,y)*(1.-smoothstep(.77,1.,y))*(1.-smoothstep(.34,.5,abs(v.x-.5)));
 vec3 color=mix(vec3(.86,.165,.028),vec3(1.,.61,.07),smoothstep(.04,.61,core));
 color=mix(color,vec3(1.,.96,.68),smoothstep(.48,.91,core));
 gl_FragColor=vec4(color,a);
 }`
 })
 const v=new T.Mesh(sheet,mat)
 v.layers.set(1)
 return v
}
export function shipEffects(map){
 const group=new T.Group()
 function sprite(texture,color){
 const v=new T.Sprite(new T.SpriteMaterial({map:texture,color,transparent:true,depthWrite:false,clippingPlanes:[waterline]}))
 v.layers.set(1);group.add(v);return v
 }
 const flames=[]
 const slick=Array.from({length:12},(_,i)=>flame(i+9))
 group.add(...slick)
 const swimmers=castaways(group)
 const cargo=batch(group,72)
 const steam=Array.from({length:16},()=>sprite(map,0xdbebeb))
 const radiance=new T.Vector4()
 const sparks=new T.BufferAttribute(new Float32Array(290*3),3)
 const embers=new T.Points(new T.BufferGeometry().setAttribute('position',sparks),new T.PointsMaterial({color:0xff9a34,size:.149,transparent:true,opacity:.85,blending:T.AdditiveBlending,depthWrite:false}))
 embers.layers.set(1);embers.frustumCulled=false;group.add(embers)
 // A brief hot burst is independent of whether the damaged section ignites.
 const burst=Array.from({length:10},(_,i)=>{
 const v=sprite(map,i%3===0?0xffe6a0:0xff681b)
 v.material.blending=T.AdditiveBlending
 return v
 })
 const streaks=new T.BufferAttribute(new Float32Array(54*6),3)
 const tracers=new T.LineSegments(new T.BufferGeometry().setAttribute('position',streaks),
 new T.LineBasicMaterial({color:0xffbd60,transparent:true,blending:T.AdditiveBlending,depthWrite:false,clippingPlanes:[waterline]}))
 tracers.frustumCulled=false;tracers.layers.set(1);group.add(tracers)
 const glow=new T.PointLight(0xff8423,0,76,2)
 group.add(glow)
 const smoke=[]
 const fragments=batch(group,320)
 const dust=Array.from({length:36},()=>sprite(map,0x928e84))
 const chip=new T.Vector3()
 function anchorAt(g,m){
 const z=m.z??m.side*6
 const aft=g.userData.half
 const right=m.x+Math.sin(m.y*1.7)+.4*Math.sin(z*3)>0
 return right&&aft?.visible?aft.matrixWorld:g.children[0].matrixWorld
 }
 const cloud=Array.from({length:64},()=>sprite(map,0xe6f4f4))
 const anchor=new T.Vector3()
 const geometry=new T.BufferGeometry(),dots=new T.BufferAttribute(new Float32Array(1900*3),3)
 geometry.setAttribute('position',dots)
 const spray=new T.Points(geometry,new T.PointsMaterial({map,size:.74,transparent:true,depthWrite:false,color:0xe6fbff}))
 spray.frustumCulled=false;spray.layers.set(1);group.add(spray)
 // At grazing angles a flat ring is thinner than a pixel. Give each
 // travelling breaker a raised face and an irregular line of white water.
 const wave=new T.PlaneGeometry(1,1,160,1)
 const verts=wave.attributes.position
 const waves=Array.from({length:3},()=>{
 const v=new T.Mesh(wave.clone(),new T.MeshBasicMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,vertexColors:true}))
 v.geometry.setAttribute('color',new T.BufferAttribute(new Float32Array(verts.count*3),3))
 v.layers.set(1);v.frustumCulled=false;group.add(v);return v
 })
 wave.dispose()
 function update(g,s,p,t,storm,span,f,hit,day,sample=(x,z)=>swell(x,z,t,storm),angle=0,speed=0){
 group.visible=!!(s.burning||s.scars?.length||hit<14||f>0)
 if(!group.visible)return
 swimmers(s,p,t,sample,g)
 const wind=breeze(t,storm)
 // Vent steam when the boiler deck comes awash. Keep the plume vertical
 // while the hull lists, and let it drift downwind.
 const vent=g.userData.half?.visible?g.userData.half:g
 anchor.set(s.type===1?44:6,s.type===2?15:10,1).applyMatrix4(vent.matrixWorld)
 const over=anchor.y-sample(p.x+anchor.x,p.z-anchor.z)
 const pressure=smooth(f,.08,.28)*(1-smooth(f,.46,.74))*smooth(over,-5,1)
 steam.forEach((v,j)=>{
 v.visible=pressure>.001
 if(!v.visible)return
 const k=(j/16+t*.31)%1
 v.position.copy(anchor)
 v.position.y+=k*26
 v.position.x+=wind.x*k*k*14+Math.sin(j*39)*k*6
 v.position.z+=wind.z*k*k*14+Math.cos(j*11)*k*6
 v.scale.setScalar(3+17*k)
 v.material.opacity=pressure*(1-k)*.46
 })
 cargo.clear()
 if(f>0&&[0,4,5].includes(s.type)){
 for(let j=0;j<12;j++){
 const u=smooth(f,.055+j*.014,.22+j*.017)
 const side=j%2?1:-1
 anchor.set((j%3===0?37:-33)+5*Math.sin(j*2.7)-Math.sign(g.rotation.z||1)*8*u,9.7-16*u**4,side*(4+2*Math.cos(j)+11*u)+Math.sign(g.rotation.x)*3*u).applyMatrix4(g.matrixWorld)
 const level=sample(p.x+anchor.x,p.z-anchor.z)
 if(anchor.y<level-.7)continue
 const turn=g.rotation.y+u*j,tilt=g.rotation.z+u*2
 cargo.put(1,anchor.x,anchor.y,anchor.z,2*span,1.42*span,1.73*span,j%2?0xa67042:0x735034,tilt,turn,u*3)
 cargo.put(1,anchor.x,anchor.y,anchor.z,.28*span,1.45*span,1.76*span,0x413526,tilt,turn,u*3)
 }
 }
 cargo.finish()
 for(let j=0;j<slick.length;j++){
 const v=slick[j],age=p.time-s.sunk
 v.visible=!!s.oil&&!!s.blast&&!p.slicks?.some(q=>q.owner===s.i)&&f>0&&age>4&&f<.96
 if(!v.visible)continue
 const a=j*2.4,r=(10+Math.sqrt(age)*4)*(.65+.32*Math.sin(j*47))
 const x=s.x+r*Math.sin(a),z=s.z+r*Math.cos(a)
 const h=(6+2*Math.sin(t*2+j))*smooth(age,4,11)*(1-smooth(f,.72,.96))
 v.position.set(x-p.x,sample(x,z)+.48*h,p.z-z)
 v.scale.set(h*1.6,h,1)
 const u=v.material.uniforms
 u.phase.value=j*5+t*2;u.wind.value=wind.x*Math.cos(angle)+wind.z*Math.sin(angle);u.heat.value=.81
 }
 // Torn plates remain on the struck section. Loose pieces fall under gravity.
 fragments.clear()
 let cloudIndex=0
 for(const wound of [...(s.scars||[])].reverse()){
 const m=attached(g.children[0].geometry,wound)
 if(!m)continue
 const age=p.time-m.time
 if(age<0)continue
 const matrix=anchorAt(g,m),z=m.z??m.side*7
 anchor.set(m.x,m.y,z).applyMatrix4(matrix)
 const level=sample(p.x+anchor.x,p.z-anchor.z)
 if(anchor.y<level-.25)continue
 const seed=m.x*3.1+m.y*5.7
 for(let j=0;j<7;j++){
 const a=j*2.4+seed,r=m.r*(.48+.23*Math.cos(j*8+seed))
 chip.set(m.x+Math.cos(a)*r,m.y+.53*Math.sin(a)*r,z+m.side*.16).applyMatrix4(matrix)
 if(chip.y>level)fragments.put(1,m.x+Math.cos(a)*r,m.y+.53*Math.sin(a)*r,z+m.side*.16,
 m.r*(.21+.18*Math.sin(a)**2),.08,m.r*.23,j%3?0x37332e:0x746656,.7*Math.sin(a),m.side*(.4+Math.cos(a)),a,matrix)
 }
 if(age<3)for(let j=0;j<19;j++){
 const a=seed+j*4.77
 chip.set(m.x+age*5*Math.sin(a),m.y,z+m.side*age*(2+3*Math.sin(5*a)**2)).applyMatrix4(matrix)
 chip.y+=age*(1.4+6*Math.cos(a)**2)-4.9*age*age
 if(chip.y<=level)continue
 fragments.put(1,chip.x,chip.y,chip.z,span*(.21+.72*Math.sin(a)**2),.055*span,span*(.1+.36*Math.cos(a*3)**2),
 j%4?0x352f26:0x776657,a+age*7,age*11+a,a-age*5)
 }
 if(age>=14)continue
 // Start the expanding puff just clear of the plating.
 anchor.set(m.x,m.y,z+m.side*.65).applyMatrix4(matrix)
 for(let j=0;j<9&&cloudIndex<dust.length;j++){
 const u=age-j*.34
 if(u<0)continue
 const v=dust[cloudIndex++],a=seed+j*2.17
 v.visible=true
 v.position.set(anchor.x+wind.x*u*1.5+Math.cos(a)*span*u*.5,anchor.y+span*(.5+u*(1.45+.4*Math.sin(a))),anchor.z+wind.z*u*1.5+Math.sin(a)*span*u*.5)
 v.scale.setScalar(span*(m.r+u*1.72))
 v.material.rotation=a+.16*u
 v.material.opacity=(.54+.1*Math.sin(a))*(1-smooth(u,0,10))*(1-smooth(age,10,14))
 }
 }
 fragments.finish()
 for(;cloudIndex<dust.length;cloudIndex++)dust[cloudIndex].visible=false
 const blast=s.blast?Math.exp(-Math.max(0,p.time-s.sunk-s.blastAt)*.71):0
 const mark=casualty(s),sites=fireSites(s)
 const latest=s.scars?.at(-1)
 const ageShot=latest?p.time-latest.time:Infinity
 const shell=latest&&!latest.collision&&latest.r<4&&ageShot>=0&&ageShot<1.16
 for(const v of burst)v.visible=false
 tracers.visible=false
 glow.intensity=0;radiance.w=0;embers.visible=false
 if(shell){
 const m=attached(g.children[0].geometry,latest)??latest
 const plane=anchorAt(g,m)
 const z=m.z??m.side*7,u=ageShot
 anchor.set(m.x,m.y,z+m.side*.28).applyMatrix4(plane)
 const level=sample(p.x+anchor.x,p.z-anchor.z)
 if(anchor.y>level-.15){
 const flash=1-smooth(u,0,.72)
 glow.position.copy(anchor);glow.position.y+=1
 glow.intensity=flash*2600
 radiance.set(anchor.x,-anchor.z,8*span,flash)
 for(let j=0;j<burst.length;j++){
 const v=burst[j],a=j*2.4+m.x,k=u-j*.012
 if(k<0||k>.68)continue
 v.visible=true
 const r=Math.sqrt(k)*(2+3*Math.sin(j)**2)
 v.position.set(m.x+Math.sin(a)*r,m.y,z+m.side*(.7+r*(.25+.73*Math.cos(a)**2))).applyMatrix4(plane)
 v.position.y+=k*(3.4+5*Math.sin(j*3.1)**2)
 v.material.opacity=(1-smooth(k,.04,.68))*.87
 v.scale.setScalar(span*(1.4+Math.sqrt(k)*6.8))
 }
 tracers.visible=true;tracers.material.opacity=1-smooth(u,.14,1.14)
 for(let j=0;j<54;j++){
 const a=j*7.19+m.x,power=5+16*Math.sin(j*7.7)**2
 for(let end=0;end<2;end++){
 const t=Math.max(0,u-end*.056)
 chip.set(m.x+t*power*Math.sin(a),m.y,z+m.side*(.4+t*power*(.35+.56*Math.cos(a)**2))).applyMatrix4(plane)
 chip.y=Math.max(level,chip.y+t*(power*Math.cos(j*2.3)+4-8*t))
 streaks.setXYZ(2*j+end,chip.x,chip.y,chip.z)
 }
 }
 streaks.needsUpdate=true
 }
 }
 while(flames.length<sites.length*3){
 const v=flame(flames.length);flames.push(v);group.add(v)
 for(let j=0;j<3;j++){const b=billow();smoke.push(b);group.add(b)}
 }
 for(let i=sites.length*3;i<flames.length;i++)flames[i].visible=false
 for(let i=sites.length*9;i<smoke.length;i++)smoke[i].visible=false
 for(let k=0;k<sites.length;k++){
 const site=fireRoot(s,g.children[0].geometry,sites[k])
 if(!site){
 for(let j=0;j<3;j++)flames[k*3+j].visible=false
 for(let j=0;j<9;j++)smoke[k*9+j].visible=false
 continue
 }
 const age=p.time-site.time
 anchor.set(site.x,site.y,site.z??site.side*6).applyMatrix4(anchorAt(g,site))
 const level=sample(p.x+anchor.x,p.z-anchor.z)
 const exposure=smooth(anchor.y-level,.22,2.4*span)
 const spread=smooth(age,0,1.8)
 const extinguish=k===0&&s.sunk===null?smooth((s.control?.work||0)/(s.type===1?27:17),.64,1):0
 const heat=exposure*spread*(1-extinguish)
 if(!embers.visible&&heat>0){
 if(glow.intensity<heat*760){glow.position.copy(anchor);glow.position.y+=4;glow.intensity=heat*(760+145*Math.sin(t*8)+blast*1800)}
 radiance.set(anchor.x,-anchor.z,7*span,heat*(.69+.14*Math.sin(t*7)))
 embers.visible=true;embers.material.opacity=heat*.84
 for(let j=0;j<sparks.count;j++){
 const v=(j*.618034+t*(.24+.12*Math.sin(j)))%1,r=span*(2+v*5)
 sparks.setXYZ(j,anchor.x+r*Math.sin(j*19+v*4)+wind.x*v*v*24,anchor.y+span*(1+v*(15+12*Math.sin(j*1.11))),anchor.z+r*Math.cos(j*11+v*5)+wind.z*v*v*24)
 }
 sparks.needsUpdate=true
 }

 for(let i=0;i<3;i++){
 const j=k*3+i,v=flames[j],a=j*2.4+t*3.5
 v.visible=heat>0
 if(!v.visible)continue
 const h=(.46+.47*smooth(age,0,12)+.13*Math.sin(site.x))*(12+Math.sin(a)*1.6+Math.cos(j*11+t*5)*1.3)*span*(1+blast*3.3+(s.oil?.4:0))
 // Place each tongue on the ship before applying yaw, list and split.
 // The lower edge overlaps the steel. Wind bends only the growing tip.
 const assembly=!!sites[k].anchor&&site.y>deckHeight(s.type,site.x)+.05
 const x=site.x+(i-1)*(assembly?.42:2.22)
 const rim=Math.max(.12,hullWidth(s.type,x)-.14)
 const z=site.z??site.side*6
 v.position.set(x,assembly?site.y:Math.min(site.y,deckHeight(s.type,x)),assembly?z:T.MathUtils.clamp(z,-rim,rim)).applyMatrix4(anchorAt(g,site))
 const base=Math.max(level+.04,v.position.y-.085*h)
 v.position.y=base+.5*h
 v.scale.set(Math.min(assembly?4.8:8.4,h*(.58+.08*Math.sin(a*.67))),h,1)
 const uniforms=v.material.uniforms
 uniforms.phase.value=j*9.7+t*2.55;uniforms.wind.value=.82*(wind.x*Math.cos(angle)+wind.z*Math.sin(angle));uniforms.heat.value=.81*heat
 }
 for(let i=0;i<9;i++){
 const v=smoke[9*k+i],u=(i/9+t*.137+k*.37)%1
 const residual=spread*smooth(anchor.y-level+u*6,.3,3)*(1-extinguish**3)
 v.visible=residual>0||heat>0
 if(!v.visible)continue
 const drift=span*u*(13+44*u),curl=2.1*span*Math.sin(14*u+k+t*.63)
 const trail=Math.min(46,speed*5.5)*u*u,course=s.course*Math.PI/180
 v.position.set(anchor.x+wind.x*drift+curl-trail*Math.sin(course),anchor.y+span*(6+u*50),anchor.z+wind.z*drift+trail*Math.cos(course)+span*3*Math.cos(11*u+k))
 v.scale.setScalar(span*(13+35*u)*(s.oil?1.32:1))
 const uniforms=v.material.uniforms
 uniforms.time.value=t+.71*i+k*8
 uniforms.ember.value=(1-smooth(u,0,.32))*(.91+.13*Math.sin(t*5+k))
 uniforms.light.value=(.42+.58*day)*(s.oil?.56:1)
 uniforms.opacity.value=smooth(age,u*7,u*7+1)*Math.max(residual,heat)*(s.oil?.93:.79)*(1-smooth(u,.38,1))*smooth(u,0,.12)
 }
 }
 const wash=smooth(f,.06,.24)*(1-smooth(f,.91,1))
 spray.visible=wash>0
 const surge=.18+.49*Math.exp(-(((f-.42)/.07)**2))+.96*Math.exp(-(((f-.812)/.059)**2))
 const a=s.course*Math.PI/180,dx=Math.sin(a),dz=-Math.cos(a)
 const length=span*(62-48*smooth(f,.4,.86)),center=(mark.x>12?-1:1)*span*(18-45*smooth(f,.33,.8))
 const x=g.position.x+dx*center,z=g.position.z+dz*center
 let n=0
 for(const onset of [.22,.39,.56,.69,.79,.84]){
 const u=(f-onset)/.157
 if(u<0||u>=1||n>=waves.length)continue
 const v=waves[n++],pos=v.geometry.attributes.position,col=v.geometry.attributes.color
 const shift=(mark.x>12?-1:1)*(onset<.56?40:-24)*span
 v.position.set(g.position.x+dx*shift,0,g.position.z+dz*shift)
 v.visible=true;v.material.opacity=.56*smooth(u,0,.13)*(1-smooth(u,.36,1))
 for(let i=0;i<161;i++){
 const a=i*Math.PI/80,noise=Math.sin(a*7-t)+.54*Math.sin(a*17+t*2)+.18*Math.cos(a*59-t*3)
 const breakers=.57+.43*Math.sin(a*4+Math.sin(a*13+t*.73)+t*.85)
 const r=12+u*99+noise*2.9,h=(1.9+.92*noise)*(1-u)*span*breakers
 const lum=(.43+.4*day)*(.43+.12*noise+.45*breakers)
 pos.setXYZ(i,Math.sin(a)*r,h,Math.cos(a)*r)
 pos.setXYZ(i+161,Math.sin(a)*(r+5),0,Math.cos(a)*(r+5))
 col.setXYZ(i,lum*.86,lum,lum);col.setXYZ(i+161,.008,.055,.074)
 }
 pos.needsUpdate=col.needsUpdate=true
 }
 for(;n<waves.length;n++)waves[n].visible=false
 cloud.forEach((v,j)=>{
 v.visible=wash>0
 if(!v.visible)return
 const u=(j*.618+t*.44)%1,along=length*Math.sin(j*7.31),across=(j%2?1:-1)*span*(8+u*24)
 v.position.set(x+dx*along-dz*across,span*(.32+Math.sin(Math.PI*u)*surge*(3+j%9)),z+dz*along+dx*across)
 v.scale.set(span*(7+u*9),span*(2+surge*(2+j%7)),1)
 v.material.opacity=wash*(.08+.11*day)*Math.sin(Math.PI*u)
 })
 if(!spray.visible)return
 spray.material.opacity=wash*(.25+.32*day)
 for(let j=0;j<dots.count;j++){
 const u=(j*.618034+t*(.4+.12*Math.sin(j)))%1,along=length*Math.cos(j*13.731+u*.14)
 const across=(j%2?1:-1)*span*(6+u*(8+j%21))
 dots.setXYZ(j,x+dx*along-dz*across,span*4*u*(1-u)*surge*(2+(j%24)*(.54+.46*Math.cos(j*.17))),z+dz*along+dx*across)
 }
 dots.needsUpdate=true
 }
 return {group,update,radiance}
}
