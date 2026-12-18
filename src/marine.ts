import * as T from 'three'
import {bottom} from './world'
import {profile} from './graphics'
import {batch} from './life'

// Distance to dry land in metres. The field only moves when the terrain tile does.
export function littoral(){
 const n=256,data=new Uint8Array(n*n*4),map=new T.DataTexture(data,n,n)
 map.magFilter=map.minFilter=T.LinearFilter
 const center=new T.Vector2()
 function update(x,z){
 center.set(x,z)
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
 const k=(i+j*n)*4,d=bottom(x+(i-127.5)*8,z+(j-127.5)*8)
 data[k]=d?255:0;data[k+1]=Math.min(255,d*4)
 }
 for(const s of [1,-1])for(let a=0;a<n*n;a++){
 const i=s===1?a:n*n-1-a,k=i*4
 const left=i%n!==(s===1?0:n-1),up=a>=n
 data[k]=Math.min(data[k],left?data[k-4*s]+8:255,up?data[k-4*n*s]+8:255,
 up&&left?data[k-4*(n+1)*s]+11:255,up&&i%n!==(s===1?n-1:0)?data[k-4*(n-1)*s]+11:255)
 }
 map.needsUpdate=true
 }
 return {map,center,update}
}

export function shoals(parent){
 const fish=batch(parent,850),root=new T.Object3D()
 const geo=new T.BufferGeometry(),seeds=new Float32Array(1800*3)
 for(let i=0;i<seeds.length;i++)seeds[i]=((i+7)*.61803399+Math.sin(i*42)*21)%1
 geo.setAttribute('position',new T.BufferAttribute(seeds.map(v=>v-Math.floor(v)),3))
 const uniforms={seconds:{value:0},drive:{value:new T.Vector3()},floorY:{value:0},vent:{value:new T.Vector3()},limit:{value:0}}
 const cloud=new T.Points(geo,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms,
 vertexShader:`uniform float seconds,floorY,limit;uniform vec3 drive,vent;varying float strength,sand;
 void main(){
 float age=fract(position.x+seconds*(.09+.13*position.z));
 float radius=sqrt(position.y)*(1.+age*6.);
 float a=position.z*62.83;
 vec3 q=vec3(cos(a)*radius,age*18.,sin(a)*radius);
 sand=step(.51,position.y);
 if(sand>.5){
 q.y=floorY+age*radius;
 q.xz+=drive.xy*(35.+age*25.);
 strength=.19*drive.z*smoothstep(-16.,-5.,floorY)*(1.-age);
 }else{
 q+=vent;
 strength=.62*(1.-age)*step(q.y,limit)*step(-100.,vent.y);
 }
 vec4 p=modelViewMatrix*vec4(q,1.);
 gl_Position=projectionMatrix*p;
 gl_PointSize=clamp(mix(85.,640.,sand)/max(1.,-p.z),1.,48.);
 }`,
 fragmentShader:`varying float strength,sand;
 void main(){
 float d=length(gl_PointCoord-.5)*2.;
 float bubble=exp(-abs(d-.74)*9.)+.52*exp(-length(gl_PointCoord-vec2(.36,.3))*14.);
 gl_FragColor=vec4(mix(vec3(.69,.94,1.),vec3(.55,.53,.39),sand),strength*mix(bubble,1.-smoothstep(.0,1.,d),sand));
 }`}))
 cloud.frustumCulled=false;parent.add(cloud)
 return (p,t,ox,oz)=>{
 const h=p.heading*Math.PI/180
 cloud.position.set(p.x-ox,-p.depth,oz-p.z)
 uniforms.seconds.value=t;uniforms.limit.value=p.depth
 uniforms.drive.value.set(-Math.sin(h),Math.cos(h),Math.min(1,Math.abs(p.speed||0)/7))
 uniforms.floorY.value=p.depth-bottom(p.x-35*Math.sin(h),p.z-35*Math.cos(h))
 const vent=uniforms.vent.value
 vent.set(0,4,0)
 if(Math.abs(p.vertical||0)<.1)vent.y=-500
 const wreck=p.wrecks?.find(w=>p.time-w.time<(w.duration||70)+60&&Math.hypot(w.x-p.x,w.z-p.z)<140)
 if(wreck)vent.set(wreck.x-p.x,p.depth-Math.min(bottom(wreck.x,wreck.z)-4,Math.max(3,(p.time-wreck.time)*.42)),p.z-wreck.z)
 cloud.visible=vent.y>-100||uniforms.floorY.value>-16&&Math.abs(p.speed)>1
 geo.setDrawRange(0,profile.fish*12)
 fish.clear()
 // World-anchored shoals scatter sideways around the moving pressure hull.
 for(let i=0;i<profile.fish;i++){
 const k=i%4,phase=k*1.57,cell=88
 const wrap=v=>v-cell*Math.round(v/cell)
 let x=wrap(22*Math.cos(phase)+t*1.4*Math.cos(phase)-p.x)+9*Math.sin(i*27.3)
 let z=wrap(22*Math.sin(phase)+t*1.4*Math.sin(phase)+p.z)+6*Math.cos(i*53.7)
 const lateral=x*Math.cos(h)+z*Math.sin(h)
 const panic=(1-T.MathUtils.smoothstep(Math.abs(lateral),4,18))*(1-T.MathUtils.smoothstep(Math.hypot(x,z),30,48))
 const shift=(lateral<0?-1:1)*panic*8
 x+=shift*Math.cos(h);z+=shift*Math.sin(h)
 const y=Math.min(-3,-p.depth+3+4*Math.sin(i*8)+k*1.55)
 if(y<2-bottom(p.x+x,p.z-z))continue
 root.position.set(p.x-ox+x,y,oz-p.z+z)
 root.rotation.y=-phase+.12*Math.sin(t*5+i)+panic*.5
 root.scale.setScalar(.68+.36*Math.sin(i*34)+.18*panic);root.updateMatrix()
 const put=(x,y,z,w,v,d,c,rz=0,ry=0)=>fish.put(0,x,y,z,w,v,d,c,rz,ry,0,root.matrix)
 put(0,0,0,.49,.136,.083,0x93bdc1)
 put(-.02,.054,0,.42,.099,.074,0x33515a)
 for(const side of [-1,1]){
 put(-.49,side*.075,.065*Math.sin(t*9+i),.156,.042,.024,0x617c73,-side*.61)
 put(.31,.035,side*.059,.027,.027,.021,0x0b161a)
 }
 }
 fish.finish()
 }
}
