import * as T from 'three'
import {dist,ports,height,land} from './world'
import {docks} from './traffic'

// Build each town once when its section of coast comes into view.
function town(port){
 const g=new T.Group(),blocks=[],windows=[],jetty=docks[port.id]
 let seed=Math.floor(Math.abs(port.x+port.z))
 const rng=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
 function add(x,y,z,w,h,d,color,angle=0,lit=false){
 const mat=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),angle),new T.Vector3(w,h,d))
 ;(lit?windows:blocks).push({mat,color})
 }
 const dx=jetty.x-port.x,dz=port.z-jetty.z,dir=Math.atan2(dz,dx)
 // Choose a point on the visible shore near the port label.
 let ax=0,az=0,closest=Infinity
 for(let r=0;r<=1900;r+=35)for(let k=0;k<32;k++){
 const x=r*Math.cos(k*.19635),z=r*Math.sin(k*.19635),a=port.x+x,b=port.z-z
 if(r>closest)break
 if(land(a,b)&&height(a,b)>0&&height(a,b)<12){ax=x;az=z;closest=r;break}
 }
 const C=Math.cos(dir),S=Math.sin(dir)
 for(let i=0;i<480;i++){
 let x=ax+(rng()-.5)*1400,z=az+(rng()-.5)*1050,y=height(port.x+x,port.z-z)
 if(y<1||y>160||!land(port.x+x,port.z-z))continue
 const w=10+rng()*17,h=6+rng()*13,d=10+rng()*14
 add(x,y+h/2-5,z,w,h+10,d,[0xd3be9c,0xccae87,0xeee0c5,0xbfaf9a][i%4])
 add(x,y+h+.6,z,w+2,2,d+2,0x93492e)
 add(x,y+h+2,z,w*.77,1.8,d*.73,0x9c5637)
 if(i%3!==0)add(x,y+h*.68,z,2.1,2.3,d+.2,0xffd69a,0,true)
 if(i%5===0)add(x,y+h*.4,z,w+.2,2.4,2,0xffc676,0,true)
 }
 const wh=height(port.x+ax,port.z-az)
 for(const offset of [0,110,-145]){
 let x=ax-offset*S,z=az+offset*C
 add(x+85*C,2,z+85*S,190,3,14,0x726450,-dir)
 for(let j=12;j<181;j+=16)add(x+j*C,0,z+j*S,3,6,14,0x40382e,-dir)
 add(x+166*C,6,z+166*S,1,8,1,0x272d30)
 add(x+166*C,10,z+166*S,2.8,2,2.8,0xffbc61,0,true)
 }
 let bx=ax+C*180,bz=az+S*180
 add(bx,15,bz,10,26,10,0xede2c5);add(bx,21,bz,10.2,5,10.2,0xb24334)
 add(bx,28,bz,14,2,14,0x202c34);add(bx,31,bz,8,6,8,0x616d70)
 add(bx,35,bz,11,2,11,0x943823)
 add(ax,Math.max(0,wh)+12,az,32,28,21,0xc0ad95)
 for(const [list,mat] of [[blocks,new T.MeshLambertMaterial()],[windows,new T.MeshBasicMaterial()]] as any){
 const mesh=new T.InstancedMesh(new T.BoxGeometry(),mat,list.length)
 list.forEach((v,i)=>{mesh.setMatrixAt(i,v.mat);mesh.setColorAt(i,new T.Color(v.color))});g.add(mesh)
 }
 const lamp=new T.Mesh(new T.SphereGeometry(3.9,8,6),new T.MeshBasicMaterial({color:0xffe6a1}))
 lamp.position.set(bx,31,bz);g.add(lamp)
 return g
}
export function portsView(scene){
 const built=new Map()
 return (p,t,day,below=false)=>{
 for(const port of ports){
 let group=built.get(port)
 if(below||p.depth>12||dist(p,port)>12000){if(group)group.visible=false;continue}
 if(!group){group=town(port);scene.add(group);built.set(port,group)}
 group.visible=true;group.position.set(port.x-p.x,0,p.z-port.z)
 group.children[1].visible=day<.66
 group.children[2].scale.setScalar(.6+2*Math.pow(Math.max(Math.cos(t*1.6+port.x),0),16))
 }
 }
}
