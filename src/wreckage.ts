import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {move,bottom,clamp} from './world'

// The player's own loss, seen from outside. The pose is a pure function of
// age, so the scene can be skipped, replayed and tested without a renderer.
const keel=5.6,end=36,terminal=8.5,settle=2.4,longest=17
const smooth=(x,a,b)=>{const u=clamp((x-a)/(b-a),0,1);return u*u*(3-2*u)}
const drop=(s,v)=>s<=0?0:v*(s-settle*(1-Math.exp(-s/settle)))
export function stageLoss(p){
 const split=p.end!=='Power lost'
 const seed=(Math.abs(Math.round(p.x*7+p.z*13))+(p.patrol||1)*17)%97
 // Break just ahead of or behind the tower, where the real joints were weakest.
 const cut=split?(seed%2?8.5:-8.5):end
 const depth=Math.max(0,p.depth)
 // Settle on the shallowest ground under each half, never through a ledge.
 const ground=(from,to)=>{
 let v=Infinity
 for(let i=0;i<=6;i++)v=Math.min(v,bottom(...at(p,from+(to-from)*i/6)))
 return Math.max(depth,v-keel)
 }
 // Film from the side with the deepest water, clear of the shore.
 const view=[1.02,-1.02,2.12,-2.12].map(orbit=>{const q=move(p,p.heading+orbit*180/Math.PI+180,78);return {orbit,room:Math.min(60,bottom(q.x,q.z))}}).reduce((a,b)=>b.room>a.room+8?b:a)
 const w={orbit:view.orbit,under:depth>2.4,split,seed,cut,depth,breakAt:split?1.7:.6,fore:ground(-end-9,cut-9),aft:ground(cut+9,end+9),end:longest}
 for(let t=0;t<longest;t+=.1){
 const q=wreckPose(w,t)
 if(q.fore.down&&q.aft.down){w.end=Math.max(8,Math.min(longest,t+4.5));break}
 }
 return w
}
const at=(p,z):[number,number]=>{const q=move(p,p.heading,-z);return [q.x,q.z]}
export function wreckPose(w,age){
 const s=age-w.breakAt,shake=.012*Math.sin(age*31)*Math.exp(-Math.abs(s)*2.2)
 const half=(bow)=>{
 const floor=!w.split?Math.min(w.fore,w.aft):bow?w.fore:w.aft
 const centre=!w.split?0:bow?(w.cut-end)/2:(w.cut+end)/2
 const length=!w.split?end:bow?(w.cut+end)/2:(end-w.cut)/2
 // The shorter piece floods faster and stands steeper.
 const quick=length<end*.75
 const wanted=(!w.split?.62:quick?.95:.55)*smooth(s,-.35,5.2)
 const speed=terminal*(quick?1.12:.9)
 const free=w.depth+drop(s,speed)
 const room=Math.max(0,floor-free)
 // Level out against the bottom, so that neither end passes through it.
 const reach=Math.max(0,floor-w.depth)
 const tilt=Math.min(wanted,Math.asin(clamp(reach/length,0,1))*.8)*smooth(room,-9,30)
 const depth=Math.min(free,floor-length*Math.sin(tilt)*.92)
 const rest=1-smooth(room,-9,30)
 const roll=(bow?1:-1)*(.16+.0025*w.seed)*smooth(s,0,6)+rest*(bow?.17:-.12)
 return {
 depth:Math.max(w.depth,depth),pitch:(bow||!w.split?1:-1)*tilt+shake,roll:w.split?roll:roll*.4,
 z:centre+(w.split?(bow?-1:1)*(8.5*(1-Math.exp(-Math.max(0,s)*.33))):0),centre,length,
 down:s>0&&free>=floor+8
 }
 }
 const fore=half(true),aft=w.split?half(false):fore
 return {fore,aft,depth:(fore.depth+aft.depth)/2,open:smooth(s,-.5,.1)}
}

const grain=(j,k)=>{const v=Math.sin(j*127.1+k*311.7)*43758.5453;return v-Math.floor(v)}
function soft(){
 const n=64,data=new Uint8Array(n*n*4)
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
 const r=Math.hypot(x-31.5,y-31.5)/31.5,i=(y*n+x)*4
 data[i]=data[i+1]=data[i+2]=255;data[i+3]=255*Math.max(0,1-r)**1.6
 }
 const m=new T.DataTexture(data,n,n);m.needsUpdate=true;return m
}
export function wreckage(own,gun){
 const group=new T.Group(),map=soft()
 const inside=new T.MeshStandardMaterial({color:0x3a2a22,roughness:.9,metalness:.2,side:T.DoubleSide})
 const plates=new T.MeshStandardMaterial({color:0x4d5a5c,roughness:.7,metalness:.3,side:T.DoubleSide})
 const halves=[-1,1].map(side=>{
 const node=new T.Group(),inner=new T.Group()
 const cutAt={value:0},torn={value:0}
 const skin=own.skin.clone();skin.side=T.DoubleSide
 skin.onBeforeCompile=(shader,r)=>{
 own.skin.onBeforeCompile(shader,r)
 shader.uniforms.cutAt=cutAt;shader.uniforms.torn=torn
 shader.fragmentShader='uniform float cutAt,torn;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
 // A ragged tear around the girth. Both halves share it, so they match.
 float girth=atan(localPos.y+1.98,localPos.x);
 float tear=cutAt+.95*sin(girth*5.+1.3)+.6*sin(girth*13.)+.3*sin(girth*31.+localPos.y*4.);
 float past=(localPos.z-tear)*${side.toFixed(1)};
 if(torn>.0&&past<0.)discard;
 #include <color_fragment>`).replace('#include <roughnessmap_fragment>',`
 if(torn>.0){
 float burnt=1.-smoothstep(.1,3.6,past);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.035,.026,.022),burnt*.85*torn);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.4,.36),(1.-smoothstep(.0,.16,past))*torn*.7);
 }
 if(!gl_FrontFacing)diffuseColor.rgb*=vec3(.42,.3,.24);
 #include <roughnessmap_fragment>`)
 }
 skin.customProgramCacheKey=()=>'wreck'+side
 const hull=new T.Mesh(own.body.geometry,skin);inner.add(hull)
 // Frames, a bulkhead and torn pipework show inside the opening.
 const bits=[]
 const plain=g=>{const b=g.index?g.toNonIndexed():g;b.clearGroups();return b}
 bits.push(plain(new T.CircleGeometry(3.42,40).translate(0,-1.98,side*5.2)))
 for(let k=0;k<4;k++)bits.push(plain(new T.TorusGeometry(3.36-.05*k,.1,6,40).translate(0,-1.98,side*(1.5+k*1.1))))
 bits.push(plain(new T.BoxGeometry(5.9,.12,4.6).translate(0,-2.3,side*3.3)))
 for(let k=0;k<11;k++){
 const a=k*2.4,r=1.1+1.9*grain(k,3),len=2.2+3*grain(k,4)
 bits.push(plain(new T.CylinderGeometry(.075,.075,len,6).rotateX(Math.PI/2+.5*(grain(k,5)-.5)).rotateY(.5*(grain(k,6)-.5)).translate(Math.cos(a)*r,-1.98+Math.sin(a)*r,side*(4.8-len/2))))
 }
 const guts=new T.Mesh(mergeGeometries(bits),inside);inner.add(guts)
 node.add(inner);group.add(node)
 return {side,node,inner,hull,skin,guts,cutAt,torn}
 })
 // Fittings go down with the half that carries them.
 const fittings=[own.rudder,own.screws,own.mount,gun].map(o=>{
 const copy=o.clone(true);copy.traverse(v=>{if((v as any).isPoints)v.visible=false})
 return copy
 })
 const cloud=(count,size,color,opacity,blend=T.NormalBlending)=>{
 const geometry=new T.BufferGeometry(),spot=new T.BufferAttribute(new Float32Array(count*3),3)
 geometry.setAttribute('position',spot)
 const pts=new T.Points(geometry,new T.PointsMaterial({color,size,map,transparent:true,opacity,depthWrite:false,blending:blend}))
 pts.frustumCulled=false;group.add(pts)
 return {pts,spot,count}
 }
 const fine=cloud(1700,.62,0xd2f7f8,.8),big=cloud(460,1.9,0xb4e6ea,.45),silt=cloud(320,13,0x9b8a68,.3)
 const smoke=cloud(130,13,0x14110f,.4),fire=cloud(190,6.5,0xff6a1c,.2,T.AdditiveBlending),flash=cloud(1,60,0xfff0c4,1,T.AdditiveBlending)
 const scraps=Array.from({length:30},(_,j)=>{
 const m=new T.Mesh(new T.BoxGeometry(.3+1.9*grain(j,1),.06,.3+1.3*grain(j,2)),plates);group.add(m);return m
 })
 let staged=null
 return {group,update(w,age,p,below){
 if(staged!==w){
 staged=w
 for(const f of fittings){
 const z=f===fittings[0]||f===fittings[1]?30:f.position.z
 halves[!w.split||z<w.cut?0:1].inner.add(f);f.visible=true
 }
 }
 const pose=wreckPose(w,age),s=age-w.breakAt,origin=p.depth
 for(const h of halves){
 const q=h.side<0?pose.fore:pose.aft
 h.node.visible=w.split||h.side<0
 h.node.position.set(0,origin-q.depth,q.z)
 h.node.rotation.set(q.pitch,0,q.roll,'YXZ')
 h.inner.position.z=-q.centre
 h.cutAt.value=w.cut;h.torn.value=w.split?Math.max(.001,pose.open):0
 h.guts.visible=w.split&&s>-.1;h.guts.position.z=w.cut
 h.hull.geometry=own.body.geometry
 h.skin.color.copy(own.skin.color);h.skin.clippingPlanes=own.skin.clippingPlanes
 }
 // Air escapes from both open ends. Each bubble starts where the tear was
 // when it left, then climbs on its own.
 const mouth=(q,side)=>{const d=w.split?w.cut-q.centre:-end*.2;return {z:q.z+d*Math.cos(q.pitch),depth:q.depth+1.4+d*Math.sin(q.pitch)}}
 const air=(set,life,rise,spread)=>{
 for(let j=0;j<set.count;j++){
 const first=(w.split?0:.5)+life*(j+.5)/set.count
 const n=Math.floor((age-first)/life),born=first+n*life,u=age-born
 if(n<0||born>w.end-1.5){set.spot.setXYZ(j,0,-9999,0);continue}
 const then=wreckPose(w,born),bow=j%2===0,from=mouth(bow?then.fore:then.aft,bow)
 // The first seconds after the break release most of the air.
 if(born>w.breakAt+4&&j%3||born<w.breakAt-.3&&j%5){set.spot.setXYZ(j,0,-9999,0);continue}
 const a=grain(j,7)*6.283,r=(1+spread*Math.sqrt(u))*grain(j,8)*2.1
 const depth=from.depth-u*rise*(.7+.6*grain(j,9))
 set.spot.setXYZ(j,Math.cos(a+u*.6)*r,depth>.2?origin-depth:-9999,from.z+Math.sin(a+u*.6)*r)
 }
 set.spot.needsUpdate=true;set.pts.visible=true
 }
 air(fine,5.2,4.6,1.3);air(big,4.1,6.2,1.7)
 // Magazine flash at the break. Flames only burn in air.
 const hit=s/.5
 flash.pts.visible=w.split&&s>-.02&&hit<1
 if(flash.pts.visible){
 flash.spot.setXYZ(0,0,origin-w.depth-1,w.cut);flash.spot.needsUpdate=true
 flash.pts.material.size=20+58*Math.sqrt(Math.max(0,hit));flash.pts.material.opacity=(1-hit)**1.5*(below?.75:1)
 }
 smoke.pts.visible=w.split&&s>.15&&s<8&&w.depth<3&&!below
 if(smoke.pts.visible){
 smoke.pts.material.opacity=.42*smooth(s,.15,.9)*(1-smooth(s,3.5,8))
 for(let j=0;j<smoke.count;j++){
 const u=(s*.23+grain(j,31))%1,reach=u*Math.min(1,s*.5)
 smoke.spot.setXYZ(j,(grain(j,32)-.5)*(5+17*reach)+7*reach,origin+3+reach*38,w.cut+(grain(j,33)-.5)*(5+17*reach))
 }
 smoke.spot.needsUpdate=true
 }
 fire.pts.visible=w.split&&s>0&&s<5&&w.depth<3&&!below
 if(fire.pts.visible){
 fire.pts.material.opacity=.2*(1-smooth(s,2,5))
 for(let j=0;j<fire.count;j++){
 const u=(s*(.5+.4*grain(j,2))+grain(j,3))%1
 const neck=1-.75*u,sway=Math.sin(j+s*5)*u*1.3
 fire.spot.setXYZ(j,(grain(j,4)-.5)*6*neck+sway,origin+.6+u*u*13,w.cut+(grain(j,5)-.5)*9*neck)
 }
 fire.spot.needsUpdate=true
 }
 for(const [j,m] of scraps.entries()){
 m.visible=w.split&&s>0
 if(!m.visible)continue
 const away=1-Math.exp(-s*1.7),a=grain(j,11)*6.283,r=(4+13*grain(j,12))*away
 const lift=(grain(j,13)-.35)*9*away,ground=Math.min(w.fore,w.aft)+keel-.2
 const deep=Math.min(ground,w.depth+1.5-lift+drop(s,1.6+3.4*grain(j,14)))
 const spin=deep<ground?s:Math.min(s,9)
 m.position.set(Math.cos(a)*r,origin-deep,w.cut+Math.sin(a)*r)
 m.rotation.set(spin*(1+2*grain(j,15)),spin*grain(j,16)*2,j)
 }
 // Mud rolls outward where a half meets the bottom.
 let landed=0
 for(const q of w.split?[pose.fore,pose.aft]:[pose.fore])landed=Math.max(landed,q.down?1:0)
 silt.pts.visible=landed>0&&below
 if(silt.pts.visible){
 if(w.landed==null)w.landed=age
 const u=Math.max(0,age-w.landed),bloom=1-Math.exp(-u*.75)
 silt.pts.material.opacity=.24*Math.min(1,u*2.5)*Math.exp(-u*.13)
 for(let j=0;j<silt.count;j++){
 const q=j%2||!w.split?pose.fore:pose.aft,a=grain(j,17)*6.283,r=(4+17*grain(j,18))*bloom
 silt.spot.setXYZ(j,Math.cos(a)*r,origin-q.depth-keel+.8+4.5*bloom*grain(j,19),q.z+(grain(j,20)-.5)*2*q.length+Math.sin(a)*r)
 }
 silt.spot.needsUpdate=true
 }
 }}
}
