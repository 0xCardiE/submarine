import * as T from 'three'
import {batch} from './life'
import {adrift} from './drift'
import {dist,land,move} from './world'
import {classes} from './ships'

export function flotsam(scene){
 const group=batch(scene,480,[new T.BoxGeometry(),new T.TorusGeometry(.36,.085,7,28),new T.CylinderGeometry(.31,.31,.89,18)])
 const frame=new T.Object3D()
 return (p,targets,sample,below)=>{
 group.clear()
 if(!below)for(const s of targets){
 if(s.sunk==null||!s.visible||dist(s,p)>1500)continue
 const age=p.time-s.sunk,span=classes[s.type].span
 if(age<7||age>270)continue
 for(let j=0;j<22;j++){
 const k=j*2.39996+(s.seed??s.i)*.7
 const f=age-7-j*2.4
 if(f<=0||f>211)continue
 const side=j%2?1:-1
 const origin=move(move(s,s.course,Math.sin(k*2)*54*span),s.course+side*90,(classes[s.type].beam+1)*span)
 const spread=(1-Math.exp(-f/27))*(8+13*(1+Math.cos(k)))
 const q=adrift(origin,f,s.sunk,1.14+.15*Math.sin(k))
 const {x,z}=move(q,s.course+side*90+Math.sin(k)*47,spread)
 if(land(x,z))continue
 const y=sample(x,z)
 const lift=Math.min(1,f*.7,(211-f)*.12)
 const pitch=Math.atan2(sample(x,z+.6)-sample(x,z-.6),1.2)
 const roll=Math.atan2(sample(x+.6,z)-sample(x-.6,z),1.2)
 frame.position.set(x-p.x,y-.65*(1-lift),p.z-z)
 frame.rotation.set(pitch+.065*Math.sin(f+k),k+.22*Math.sin(f*.14+k),roll+.07*Math.cos(f*.7+k),'ZXY')
 frame.updateMatrix()
 const part=(kind,u,v,w,a,b,d,c,rx=0,ry=0)=>group.put(kind,u,v,w,a,b,d,c,0,ry,rx,frame.matrix)
 if(j%7===0){
 part(1,0,.03,0,1,1,1,0xd86b2c,Math.PI/2)
 for(let n=0;n<4;n++){
 const a=n*Math.PI/2
 part(0,.36*Math.sin(a),.035,.36*Math.cos(a),.125,.17,.17,0xe5d6ad,0,a)
 }
 }else if(j%5===0){
 part(2,0,0,0,1,1,1,0x4d5650,Math.PI/2)
 for(const d of [-.32,.32])part(2,0,0,d,1.055,.046,1.055,0x232e2e,Math.PI/2)
 }else if(j%4===0){
 part(0,0,0,0,1.1,.72,.82,0x785438)
 for(const u of [-.43,.43])part(0,u,0,0,.09,.78,.87,0x382f28)
 for(let d=-1;d<=1;d++)part(0,0,.365,d*.2,1.08,.015,.013,0x463222)
 }else{
 const width=1.5+Math.cos(k)
 part(0,0,0,0,width,.13,.3,j%3?0x764e32:0x9a7850)
 part(0,width*.34,.068,0,.11,.015,.31,0x43332a)
 }
 }
 }
 group.finish()
 }
}
