import * as T from 'three'
import {dist} from './world'

// Join old stern positions in chart space. Each pair of vertices samples
// the live wave height, so the foam stays on the sea after the vessel turns.
export function wakeRibbon(scene){
 const geo=new T.BufferGeometry(),capacity=9*39*6
 const position=new T.BufferAttribute(new Float32Array(capacity*3),3)
 const uv=new T.BufferAttribute(new Float32Array(capacity*2),2)
 const strength=new T.BufferAttribute(new Float32Array(capacity),1)
 geo.setAttribute('position',position);geo.setAttribute('uv',uv);geo.setAttribute('strength',strength)
 const indices=[]
 for(let i=0;i<capacity;i+=6)for(let k=0;k<4;k+=2)indices.push(i+k,i+k+1,i+k+2,i+k+1,i+k+2,i+k+3)
 // Each segment uses six vertices with two triangles across each half.
 geo.setIndex(indices)
 const mat=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,
 uniforms:{clock:{value:0}},vertexShader:`
 attribute float strength;varying vec2 coord;varying float alpha;
 void main(){coord=uv;alpha=strength;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`
 varying vec2 coord;varying float alpha;uniform float clock;
 float hash(vec2 p){return fract(sin(dot(p,vec2(12.59,39.17)))*4129.1);}
 float n(vec2 p){vec2 b=floor(p),q=smoothstep(vec2(0.),vec2(1.),fract(p));
 return mix(mix(hash(b),hash(b+vec2(1,0)),q.x),mix(hash(b+vec2(0,1)),hash(b+1.),q.x),q.y);}
 void main(){
 vec2 q=vec2(coord.x*8.,coord.y*2.);
 float lace=n(q+clock*.18)+.51*n(q*3.1-clock*.28)+.24*n(q*8.);
 float edge=abs(coord.x)+.29*(lace-.93);
 float foam=(1.-smoothstep(.35,1.,edge))*(.4+.6*smoothstep(.57,1.2,lace));
 gl_FragColor=vec4(mix(vec3(.12,.48,.52),vec3(.84,.98,1.),smoothstep(.47,1.24,lace)),alpha*foam);
 }`})
 const mesh=new T.Mesh(geo,mat);mesh.layers.set(1);mesh.frustumCulled=false;scene.add(mesh)
 return (p,targets,t,weather,below,sample)=>{
 let n=0
 mat.uniforms.clock.value=t
 if(!below)for(const s of [p,...targets]){
 if(s!==p&&(!s.visible||s.d>800))continue
 const path=s.washTrack||[]
 let prev
 for(const q of path){
 const age=p.time-q.time
 if(age<0||age>30)continue
 if(prev&&n+6<=capacity&&dist(prev,q)<25){
 for(const side of [-1,0,1])for(const point of [prev,q]){
 const life=p.time-point.time,w=3.4+life*.49
 const x=point.x+Math.cos(point.a)*side*w,z=point.z-Math.sin(point.a)*side*w
 position.setXYZ(n,x-p.x,sample(x,z)+.13,p.z-z)
 uv.setXY(n,side,point.time%65536)
 strength.setX(n++,point.force*(1-life/30)**1.55*(.27+.54*weather.day))
 }
 }
 prev=q
 }
 }
 mesh.visible=n>0;geo.setDrawRange(0,n*2)
 position.needsUpdate=uv.needsUpdate=strength.needsUpdate=true
 }
}
