import * as T from 'three'

// Model space runs from the fork (-.61) to the lower jaw (+.47).
// Station, dorsal height, belly depth and half breadth.
const stations=[
 [-.414,.021,.022,.011],[-.35,.03,.029,.019],[-.25,.062,.054,.034],
 [-.12,.093,.083,.051],[.04,.106,.102,.062],[.18,.098,.104,.067],
 [.28,.085,.089,.061],[.36,.063,.065,.044],[.425,.029,.044,.024],[.467,-.009,.019,.003]
]
function skin(){
 const canvas=document.createElement('canvas')
 canvas.width=1024;canvas.height=320
 const c=canvas.getContext('2d')!,gradient=c.createLinearGradient(0,0,0,320)
 for(const [k,col] of [[0,'#061b27'],[.25,'#123343'],[.37,'#276362'],[.46,'#638e95'],[.5,'#abc3c4'],[.53,'#69899c'],[.59,'#becaca'],[.73,'#e1e0cf'],[1,'#849998']] as const)gradient.addColorStop(k,col)
 c.fillStyle=gradient;c.fillRect(0,0,1024,320)
 function line(d,color,width){
 c.strokeStyle=color;c.lineWidth=width;c.stroke(new Path2D(d))
 }
 for(let j=0;j<21;j++)for(let i=0;i<53;i++){
 const x=i*15+(j%2)*7,y=42+j*11
 c.beginPath();c.arc(x,y,8,-.81,.81)
 c.strokeStyle='rgba(8,30,51,.24)';c.lineWidth=1.6;c.stroke()
 c.beginPath();c.arc(x+2,y,8,-.72,.38)
 c.strokeStyle='rgba(255,255,230,'+(.22+.16*Math.sin(i*53+j*12))+')';c.stroke()
 }
 line('M0 164 Q430 128 781 150','#e4e6b29c',3)
 for(let i=0;i<12;i++){
 c.fillStyle='#061d31a8';c.beginPath();c.ellipse(742-i*44,125+4*Math.sin(i),7-i*.34,5,0,0,7);c.fill()
 }
 line('M827 81 Q743 143 817 265','#122d38',6)
 line('M832 81 Q748 143 822 265','#c0c6a9',4)
 line('M839 130 Q799 178 853 222','#42717c',4)
 line('M1024 170 Q934 195 894 169','#152932',6)
 line('M1024 175 Q934 201 905 174','#ebe2bc',3)
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace
 return tex
}
function model(near:boolean){
 const pos=[],uv=[],index=[],colors=[]
 const add=(x,y,z,tint)=>{
 pos.push(x,y,z);uv.push((x+.414)/.881,tint===0xffffff?(y+.14)/.28:.39)
 new T.Color(tint).toArray(colors,colors.length)
 return pos.length/3-1
 }
 const n=near?24:7
 for(let i=0;i<stations.length;i++){
 const [x,a,b,r]=stations[i]
 for(let j=0;j<n;j++){
 const u=j*Math.PI*2/n
 const k=add(x,(a-b+(a+b)*Math.cos(u))*.5,r*Math.sin(u),0xffffff)
 const l=j===n-1?k-j:k+1
 if(i)index.push(k-n,l-n,k,k,l-n,l)
 }
 }
 function fin(base,tip,end,z=0,out=0){
 const m=near?14:2
 for(let i=0;i<=m;i++){
 const f=i/m
 const a=add(base[0]+(end[0]-base[0])*f,base[1]+(end[1]-base[1])*f,z,0x829799)
 const b=add(tip[0]+(end[0]-tip[0])*f*.94,tip[1]+(end[1]-tip[1])*f*f,z+out*(1-f),i%2?0x637b80:0x9ca99e)
 if(i)index.push(a-2,b-2,a,a,b-2,b)
 }
 }
 for(const s of [-1,1]){
 fin([-.36,.017*s],[-.61,.126*s],[-.516,0])
 fin([-.37,0],[-.38,.021*s],[-.52,0])
 if(near){
 fin([.238,-.016],[.055,-.078],[.203,-.051],s*.06,s*.078)
 fin([.016,-.087],[-.071,-.151],[-.05,-.08],s*.02,s*.041)
 }
 }
 fin([.037,.091],[-.037,.177],[-.142,.081])
 fin([-.14,-.066],[-.24,-.091],[-.32,-.027])
 const geo=new T.BufferGeometry()
 for(const [key,data] of Object.entries({position:pos,uv,color:colors}))geo.setAttribute(key,new T.Float32BufferAttribute(data,key==='uv'?2:3))
 geo.setIndex(index);geo.computeVertexNormals()
 return geo
}
export function school(parent){
 const time={value:0},map=skin()
 function batch(geo,material){
 material.onBeforeCompile=shader=>{
 shader.uniforms.swim=time
 shader.vertexShader='attribute float rhythm;uniform float swim;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 float back=clamp(.47-position.x,0.,1.1);
 float beat=swim*(9.+1.7*sin(rhythm))+rhythm*8.71-back*4.;
 transformed.z+=sin(beat)*(.009+.114*back*back);
 `)
 }
 geo.setAttribute('rhythm',new T.InstancedBufferAttribute(new Float32Array(140),1))
 const mesh=new T.InstancedMesh(geo,material,140)
 mesh.frustumCulled=false;parent.add(mesh)
 return mesh
 }
 const groups=[false,true].map(near=>{
 const geo=model(near)
 const mat=new T.MeshStandardMaterial({map,side:T.DoubleSide,vertexColors:true,roughness:.34,metalness:.18})
 mat.customProgramCacheKey=()=> 'scale-skin'
 const meshes=[batch(geo,mat)]
 if(near){
 // Eyes use the same deformation and phase as the body.
 for(const [r,z,color] of [[.023,.048,0xcead63],[.015,.053,0x04111b],[.004,.058,0xf5ffff]]){
 const eye=new T.SphereGeometry(r,12,8).scale(1,1,.42)
 eye.translate(.345+(r<.01?.005:0),.019+(r<.01?.006:0),z)
 const data=eye.toNonIndexed(),points=Array.from(data.attributes.position.array)
 const both=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(points.concat(points.map((v,i)=>i%3===2?-v:v)),3))
 both.computeVertexNormals()
 const paint=new T.MeshStandardMaterial({color,roughness:.16,side:T.DoubleSide})
 paint.customProgramCacheKey=()=> 'scale-eye'
 meshes.push(batch(both,paint))
 }
 }
 return meshes
 })
 return {clear(t){time.value=t;for(const m of groups.flat())m.count=0},
 put(matrix,near,id){for(const m of groups[+near]){m.geometry.attributes.rhythm.setX(m.count,id);m.setMatrixAt(m.count++,matrix)}},
 finish(){for(const m of groups.flat()){m.visible=m.count>0;m.instanceMatrix.needsUpdate=true;m.geometry.attributes.rhythm.needsUpdate=true}}}
}
