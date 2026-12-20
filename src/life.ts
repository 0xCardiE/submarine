import * as T from 'three'

// One batch per primitive for a whole watch. Local +X is forward.
const sphere=new T.SphereGeometry(1,9,7),box=new T.BoxGeometry(),tube=new T.CylinderGeometry(1,1,1,10)
const cloth=new T.MeshStandardMaterial({roughness:.86})
export function batch(parent,capacity,geos:T.BufferGeometry[]=[sphere,box,tube],materials:T.Material[]=[cloth]){
 const meshes=geos.map((geo,i)=>{
 const m=new T.InstancedMesh(geo,materials[i]||materials[0],capacity)
 m.frustumCulled=false;m.count=0;parent.add(m);return m
 })
 const tmp=new T.Object3D(),color=new T.Color(),matrix=new T.Matrix4()
 function put(k,x,y,z,w,h,d,c,rz=0,ry=0,rx=0,base=null){
 const m=meshes[k]
 if(m.count>=capacity)return
 tmp.position.set(x,y,z);tmp.rotation.set(rx,ry,rz,'YXZ');tmp.scale.set(w,h,d);tmp.updateMatrix()
 m.setMatrixAt(m.count,base?matrix.multiplyMatrices(base,tmp.matrix):tmp.matrix)
 m.setColorAt(m.count++,color.set(c))
 }
 return {put,meshes,clear:()=>meshes.forEach(m=>m.count=0),finish:()=>meshes.forEach(m=>{
 m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true
 }),dispose:()=>meshes.forEach(m=>m.dispose())}
}
export function watchmen(parent,n){
 const b=batch(parent,32*n),root=new T.Object3D()
 function pose(j,t,x,y,z,yaw,scale,walk,signal=false,worker=false){
 const step=t*5.2+j*2.7,a=Math.sin(step)*walk
 root.position.set(x,y+.045*walk*Math.abs(a),z)
 root.rotation.y=yaw;root.scale.setScalar(scale);root.updateMatrix()
 const part=(x,y,z,w,h,d,c,r=0,k=0)=>b.put(k,x,y,z,w,h,d,c,r,0,0,root.matrix)
 const skin=[0xb8815c,0xe3aa80,0xc18962][j%3],navy=0x202c3a,boot=0x191816
 const shirt=worker?[0x734937,0x596355,0xb19c79][j%3]:j%3===0?0xd4d0b9:0x344962
 const nod=Math.sin(t*1.52+j)*.016
 part(0,1.14,0,.156,.393,.239,shirt,-.08)
 part(0,.944,0,.161,.076,.22,boot)
 part(.15,.952,0,.021,.048,.065,0xb59a63,0,1)
 part(.018,1.419,0,.164,.086,.229,worker?shirt:navy)
 part(.052,1.51,0,.085,.12,.086,skin)
 part(.059+nod,1.642,0,.128,.166,.126,skin)
 part(.18+nod,1.64,0,.035,.038,.03,skin)
 part(-.017+nod,1.687,0,.094,.123,.13,boot)
 part(.047+nod,1.752,0,.153,.045,.147,navy,0,2)
 part(.052+nod,1.804,0,.165,.062,.157,worker?0x514333:0xe6e1d1,0,2)
 part(.17+nod,1.735,0,.093,.017,.127,navy)
 for(const h of [-1,1]){
 const leg=a*h*.36,kx=Math.sin(leg)*.42,ky=.91-.42*Math.cos(leg)
 const bend=leg-.54*Math.max(0,Math.cos(step)*h)*walk
 const fx=kx+.421*Math.sin(bend),fy=ky-.421*Math.cos(bend)
 part(kx/2,(ky+.91)/2,h*.107,.11,.26,.101,navy,leg)
 part((kx+fx)/2,(ky+fy)/2,h*.116,.089,.235,.094,navy,bend)
 part(fx+.049,fy-.013,h*.116,.152,.073,.098,boot)
 const wave=signal&&h===1
 const arm=wave?1.13+.25*Math.sin(t*3):-.82*leg-.12
 const elbow=wave?2.54+.43*Math.sin(t*4):arm+.38
 const ex=.26*Math.sin(arm),ey=1.36-.26*Math.cos(arm)
 const hx=ex+.28*Math.sin(elbow),hy=ey-.28*Math.cos(elbow)
 part(ex/2,(ey+1.36)/2,h*.239,.089,.185,.084,shirt,arm)
 part((ex+hx)/2,(ey+hy)/2,h*.248,.075,.174,.071,shirt,elbow)
 part(hx,hy,h*.249,.062,.081,.059,skin,elbow)
 }
 }
 return {...b,pose}
}

// Successive hull sections taper to the bow, with a sheer line above the paint.
function launch(){
 const points=[],colors=[]
 const section=(z,k,side)=>{
 const w=2.1*(1-Math.pow(Math.abs(z)/7.6,z<0?5:2.4))
 return [side*w*[.28,.92,1,1,.97,0][k],[-1.28,-.14,.99,1.21,1.37,1.37][k]+.52*Math.pow(Math.abs(z)/7.6,3),z]
 }
 for(let z=-7.6;z<7.59;z+=.4)for(let k=0;k<5;k++)for(const side of [-1,1]){
 const a=section(z,k,side),b=section(z+.4,k,side),c=section(z+.4,k+1,side),d=section(z,k+1,side)
 points.push(...a,...b,...c,...a,...c,...d)
 const col=new T.Color([0x442f25,0x296067,0xe9d8b5,0x783c28,0x81694e][k])
 for(let i=0;i<6;i++)colors.push(...col.toArray())
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals()
 return geo
}
export const launchHull=launch(),hullPaint=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide})

// Boom, hoist and crate share the same slewing pivot.
export function dockLife(g,x,z,len,ground,secondary,industrial=false){
 const group=new T.Group();g.add(group)
 const crew=watchmen(group,12),b=batch(group,720),put=b.put
 const iron=0x394040,ochre=0xb58043,rope=0x272b2c
 const pivot=new T.Object3D()
 const boats=[]
 for(const side of [-1,1]){
 for(let r=31;r<=166;r+=12){
 const u=x+side*r
 if(secondary&&Math.abs(u-secondary.x)<14)continue
 if(Array.from({length:11},(_,j)=>ground(u,z+len-14+j*12)).every(v=>v<0)){
 const root=new T.Mesh(launchHull,hullPaint);group.add(root);boats.push({u,side,root});break
 }
 }
 }
 const cx=x+3,cz=z+len*.62
 function update(t,distance,sample,wake,hour=12){
 group.visible=distance<3600
 if(!group.visible)return
 b.clear();crew.clear()
 // Canvas fish market and hand truck along the inshore end of the pier.
 if(distance<1300){
 const day=hour>5&&hour<19
 for(let j=0;j<3;j++){
 const u=x-3.54,v=z+10+j*6.4
 for(const sign of [-1,1]){
 for(const end of [-1,1])put(2,u+sign*1.18,3.6,v+end*2.23,.058,2.77,.058,0x645039)
 put(1,u+sign*.94,3.07,v,.11,.44,4.23,ochre)
 }
 put(1,u,3.06,v,2,.19,4.3,0x775034)
 for(let k=-5;k<=5;k++){
 const paint=k%2?0xd9c699:[0x953c28,0x325861,0x486249][j]
 put(1,u,5,v+k*.43,3.15,.095,.44,paint,-.17)
 put(1,u+1.53,4.55,v+k*.43,.08,.42,.44,paint)
 if(day)put(0,u+Math.sin(k*21)*.51,3.24,v+k*.36,.44,.12,.17,j===1?0xad6e29:0x9ca9a6)
 }
 }
 // Narrow gauge dock railway. Keep the line within the quay edges.
 if(industrial&&len>65){
 const mid=x+.23
 for(const sign of [-1,1])put(1,mid+sign*.58,2.32,z+len*.48,.092,.13,len*.84,iron)
 for(let k=0;k<32;k++)put(1,mid,2.27,z+len*(.07+k*.026),1.87,.096,.23,rope)
 const run=z+len*(.48+(day?.22*Math.sin(t*.12):0))
 for(let i=0;i<3;i++){
 const car=run+i*5.2-5.2
 put(1,mid,3.01,car,1.96,.41,4.92,iron)
 for(const side of [-1,1])for(const end of [-1,1])put(2,mid+side*.62,2.72,car+end*1.52,.38,.16,.38,rope,1.57)
 if(i===2){
 put(1,mid,4.15,car-.8,1.91,2.25,2.34,0x535f49)
 put(1,mid,4.65,car-.8,1.96,.74,2.37,0x172935)
 put(1,mid,5.32,car-.8,2.14,.2,2.53,iron)
 put(1,mid,3.73,car+1.16,1.56,1.32,2.16,0x415344)
 put(2,mid,4.52,car+1.7,.155,1.28,.155,rope)
 }else for(const side of [-1,1]){
 put(1,mid+side*.9,3.65,car,.16,1.08,4.62,0x815b36)
 put(1,mid,3.65,car+side*2.23,1.91,1.08,.16,0x966d42)
 for(let j=-1;j<=1;j++)put(2,mid+side*.4,3.86,car+j*1.27,.39,1.42,.39,iron)
 }
 }
 }
 const u=x+3.4,v=z+len*(.27+.11*(day?Math.sin(t*.16):0))
 // Interwar flatbed with slatted cargo sides and a separate bonnet.
 put(1,u,3.04,v,2.12,.28,5.74,iron)
 put(1,u,3.81,v+1.18,2.14,1.46,1.56,0x556147)
 put(1,u,4.32,v+1.18,2.16,.68,1.61,0x25383d)
 put(1,u,4.74,v+1.18,2.28,.19,1.78,0x4b533d)
 put(1,u,3.49,v+2.35,1.65,.85,1.23,0x556147)
 put(1,u,3.5,v+2.98,1.05,.72,.08,rope)
 for(const side of [-1,1]){
 for(const offset of [-1.77,2.03]){
 put(2,u+side*1.04,2.78,v+offset,.54,.31,.54,rope,1.57)
 put(2,u+side*1.22,2.78,v+offset,.24,.05,.24,iron,1.57)
 }
 for(let k=0;k<4;k++)put(1,u+side,3.32+k*.21,v-1.22,.11,.16,3.21,0x805733)
 put(0,u+side*.78,3.39,v+2.93,.19,.19,.09,0xffdb94)
 }
 for(let k=0;k<5;k++)put(2,u+(k%2?-.46:.46),3.7,v-2.23+Math.floor(k/2)*.91,.4,1.05,.4,k%2?0x75392b:0x405258)
 }
 const phase=t*.24
 pivot.position.set(cx,12,cz);pivot.rotation.y=.72*Math.sin(phase);pivot.updateMatrix()
 const boom=(u,v,w,a,h,d,c,r=0)=>put(1,u,v,w,a,h,d,c,r,0,0,pivot.matrix)
 for(const h of [-1,1])for(const k of [-1,1]){
 put(1,cx+h*1.63,6.8,cz+k*1.63,.43,9.3,.43,iron,.12*h)
 for(let i=0;i<4;i++)put(1,cx,3.54+i*2.2,cz+k*1.63,.17,3.97,.17,iron,(i%2?1:-1)*.98)
 }
 put(2,cx,11.44,cz,2.52,1,2.52,iron)
 boom(-.7,1.38,0,3.8,2.6,3.6,ochre)
 boom(-.65,1.84,0,3.91,.86,3.68,0x26373e)
 boom(-3.65,1,0,3.2,2,3.74,iron)
 for(const side of [-1,1]){
 for(const sign of [-1,1])boom(8,5+sign*.57,side*.56,18,.18,.16,ochre,.49)
 for(let j=0;j<16;j++)boom(1+j*.9,1.26+j*.48,side*.56,1.63,.11,.11,iron,.49+(j%2?.87:-.87))
 boom(6,9,side*.55,20,.075,.07,rope,.027)
 boom(-2,5.51,side*.55,.22,8,.22,iron,-.4)
 }
 const drop=8+6*Math.cos(phase*2)
 boom(15.7,9-drop/2,0,.083,drop,.083,rope)
 boom(15.7,8-drop,0,2.3,1.92,2.1,0x93643b)
 for(const s of [-1,1])boom(15.7+s*.7,8-drop,0,.13,2.02,2.19,iron)
 for(let j=0;j<9;j++){
 const u=j%3,v=Math.floor(j/3)
 put(1,x-4+u*1.48,2.94,z+len*.45+v*1.63,1.4,1.4,1.56,0x886141)
 put(1,x-4+u*1.48,3.03,z+len*.45+v*1.63,1.43,.094,1.6,iron)
 }
 if(distance<1300)for(let j=0;j<10;j++){
 const a=t*.19+j*3.94,walking=j%3!==0
 crew.pose(j,t,x+(j%2?1:-1)*(1.3+j%3),2.26,z+12+j*(len-24)/10+(walking?7*Math.sin(a):0),walking?Math.cos(a)>0?-1.57:1.57:.4,1,walking?Math.abs(Math.cos(a)):0,!walking,true)
 }
 for(const {u,side,root} of boats){
 const activity=T.MathUtils.smoothstep(hour,5,6)*(1-T.MathUtils.smoothstep(hour,19,20))
 const a=phase*.28+side,cz=z+len-3+48*(1+Math.sin(a))*activity
 root.position.set(u,sample(u,cz),cz);root.rotation.set(.053*Math.sin(t*1.4+side),Math.PI*(.5-.5*Math.tanh(7*Math.cos(a))),.075*Math.sin(t+side),'YXZ');root.updateMatrix()
 const add=(k,x,y,z,w,h,d,c,r=0)=>put(k,x,y,z,w,h,d,c,r,0,0,root.matrix)
 if(activity>0)wake(u,cz,root.rotation.y,activity*Math.abs(Math.cos(a)))
 for(const s of [-1,1]){
 for(let k=-4;k<=3;k+=2)add(2,s*1.86,1.63,k,.046,.64,.046,iron)
 add(1,s*1.86,1.94,-1,.064,.08,6.17,iron)
 for(let k=-3;k<=1;k+=2)add(0,s*2.05,.87,k,.19,.52,.24,rope)
 }

 add(1,0,2.04,-1,2.78,1.48,3,0xbb9661)
 add(1,0,2.78,-1,2.8,.73,3.05,0x263a3f)
 add(1,0,3.26,-1,3.13,.25,3.39,0xd7d1b3)
 add(2,0,5,2,.105,8,.105,0x59462d)
 add(1,0,7.3,2,4.7,.12,.14,ochre)
 for(const sign of [-1,1]){
 for(let k=0;k<4;k++)add(1,sign*1.41,2.77,-2.46+.98*k,.1,.79,.097,0xd4ba8a)
 add(1,sign*.71,2.78,.53,.097,.78,.08,0xd4ba8a)
 add(1,sign*1.3,1.8,-4.37,.64,.77,1.35,0x935e37)
 add(2,sign*1.07,5.45,2,.034,4.01,.034,iron,-sign*.57)
 }
 add(2,0,3.54,-2,.26,1.12,.26,iron)
 add(2,0,4.1,-2,.34,.19,.34,rope)
 if(distance<800)crew.pose(side===1?10:11,t,u+Math.sin(root.rotation.y)*3.6,root.position.y+1.41,cz+Math.cos(root.rotation.y)*3.6,root.rotation.y-1.57,1,0,false,true)
 }
 b.finish();crew.finish()
 }
 return {update,dispose:()=>{crew.dispose();b.dispose()}}
}

// A soft-edged beam fades into the haze at the end of its sweep.
export function lantern(parent,x,y,z,range){
 const cone=new T.ConeGeometry(range*.061,range,24,1,true).translate(0,-range/2,0).rotateZ(Math.PI/2)
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{power:{value:0}},
 vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 v;uniform float power;void main(){gl_FragColor=vec4(1.,.86,.55,power*v.y*v.y);}`})
 const beam=new T.Mesh(cone,mat);beam.layers.set(1);parent.add(beam)
 beam.position.set(x,y,z);beam.rotation.order='YXZ';beam.rotation.z=-.048
 return {update(angle,day){beam.visible=day<.66;beam.rotation.y=angle;mat.uniforms.power.value=.27*(1-T.MathUtils.smoothstep(day,0,.66))},dispose(){mat.dispose();cone.dispose()}}
}
