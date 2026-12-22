import {adrift} from './drift'
import * as T from 'three'
import {duration} from './encounter'
import {classes} from './ships'
import {batch} from './life'

const ease=T.MathUtils.smoothstep
const hash=n=>{const x=Math.sin(n*61.47+11.8)*43758.54;return x-Math.floor(x)}
// Evaluate from the event clock so scrubbing or reloading never reshuffles people.
export function swimmer(s,age,i){
 const seed=(s.seed??0)+i*17.17,r=k=>hash(seed+k)
 const span=classes[s.type].span,side=i%2?1:-1
 const elapsed=age-1.1-i*1.17-r(1)*.92
 const flight=Math.sqrt((s.type===1?7:9)*span/4.9)+.32
 const swim=Math.max(0,elapsed-flight),u=T.MathUtils.clamp(elapsed/flight,0,1)
 const phase=r(2)*6.28,angle=s.course*Math.PI/180
 const station=(3.5-i)*9+r(4)*3
 const gather=ease(swim,1,65+24*r(6))
 const centre=adrift(s,swim,s.sunk,.8),eddies=Math.sin(swim*.097+phase)
 const along=T.MathUtils.lerp(-station*span,(i-3.5)*2.65+5*(r(7)-.5),gather)+1.4*eddies
 const lateral=side*((classes[s.type].beam+4)*span+(6+11*r(9))*ease(swim,0,54)+2.4*Math.cos(phase+swim*.084))
 const x=centre.x+along*Math.sin(angle)+lateral*Math.cos(angle)
 const z=centre.z+along*Math.cos(angle)-lateral*Math.sin(angle)
 return {x,z,phase,side,elapsed,station,swim,u,r}
}
export function castaways(group){
 const people=batch(group,560)
 const root=new T.Object3D(),head=new T.Object3D()
 const white=0xe6ddc2,navy=0x203342
 return (s,p,t,sample,g)=>{
 people.clear()
 const age=p.time-s.sunk,span=classes[s.type].span
 if(!s.rescued&&s.sunk!==null&&age<duration(s)+155)for(let i=0;i<Math.min(8,s.people||0);i++){
 const {x,z,phase,side,elapsed,station,swim,u,r}=swimmer(s,age,i)
 if(elapsed<0)continue
 const beat=swim*(2.45+r(3)*1.6)+phase
 const rest=ease(Math.sin(swim*.53+phase),-.6,.36)
 const wave=ease(Math.sin(swim*(.57+r(5)*.49)+phase*2),.36,.91)*ease(swim,1,4)
 const ring=r(12)>.56
 const surface=sample(x,z)
 const slope=(sample(x+.55,z)-sample(x-.55,z))*.75
 const y=surface-.17+.04*Math.cos(beat)+.05*rest-.26*Math.exp(-swim*3)
 const frame=station>0&&g.userData.half?.visible?g.userData.half:g.children[0]
 const half=classes[s.type].beam*Math.pow(1-Math.pow(Math.abs(station)/75,station<0?2.75:3.85),station<0?1.06:.58)
 root.position.set(station,(s.type===1?7:9)+1/span,-side*(half-.18)).applyMatrix4(frame.matrixWorld)
 const a=root.position
 a.x+=(x-p.x-a.x)*u;a.z+=(p.z-z-a.z)*u
 a.y=Math.max(y,a.y*(1-u*u)+u*u*y+3.1*u*(1-u))
 const yaw=phase+.45*Math.sin(swim*.41+phase)
 root.rotation.set((ring?.11:.42)*(1-rest)*u,yaw,slope+.09*Math.sin(beat*.66),'YXZ')
 root.scale.setScalar(.91+.17*r(8));root.updateMatrix()
 const part=(x,y,z,w,h,d,c,rz=0,ry=0,rx=0,k=0,frame=root.matrix)=>people.put(k,x,y,z,w,h,d,c,rz,ry,rx,frame)
 const skin=[0xb17b55,0xd19c71,0xcb885b,0x986346][Math.floor(r(10)*4)]
 const shirt=[navy,0x4e5e62,0x95836b,0x433f38,0x606a58][Math.floor(r(11)*5)]
 const cork=[0xb85b29,0x9d5420,0xc99c55,0xdd7338][i%4]
 part(0,.15,0,.225,.365,.155,shirt)
 part(0,.47,0,.087,.107,.079,skin)
 head.position.set(0,.621,.043)
 head.rotation.set(-.09+.13*Math.cos(beat*.45),.8*Math.sin(swim*.83+phase),.085*Math.cos(beat*.63))
 head.updateMatrix();head.matrix.premultiply(root.matrix)
 const face=(x,y,z,w,h,d,c,k=0)=>part(x,y,z,w,h,d,c,0,0,0,k,head.matrix)
 face(0,0,0,.126,.166,.122,skin)
 face(0,-.02,.119,.022,.034,.032,skin)
 face(0,.05,-.042,.131,.129,.117,0x392c22)
 for(const j of [-1,1]){
 face(.05*j,.012,.113,.015,.008,.009,0x32271f)
 face(.123*j,-.02,0,.018,.032,.024,skin)
 }
 if(r(14)>.48){
 face(0,.117,0,.145,.042,.148,navy,2)
 face(0,.159,0,.157,.046,.16,i%2?white:shirt,2)
 face(0,.095,.123,.114,.014,.078,navy)
 }
 for(const j of [-1,1]){
 part(j*.107,.25,.105,.093,.198,.077,cork,-j*.12)
 part(j*.12,.397,-.017,.107,.068,.186,cork)
 part(j*.11,-.39,.08*Math.sin(beat)*j,.092,.42,.103,navy,0,0,j*.25*Math.cos(beat))
 const signal=j===(r(15)>.5?1:-1)?wave:0
 const stroke=beat+(j===1?0:Math.PI)
 const raise=T.MathUtils.lerp(-.61+.56*Math.sin(stroke)*(1-rest),.98+.26*Math.cos(beat),signal)
 const bend=T.MathUtils.lerp(.09+.4*Math.cos(stroke),1.68+.46*Math.sin(beat*1.4),signal)
 const ex=j*(.21+.3*Math.cos(raise)),ey=.337+.3*Math.sin(raise)
 const hx=ex+j*.27*Math.cos(bend),hy=ey+.27*Math.sin(bend)
 const reach=.17+.09*Math.sin(stroke)
 part((ex+j*.21)/2,(ey+.337)/2,0,.083,.177,.083,shirt,j*(raise-Math.PI/2))
 part((ex+hx)/2,(ey+hy)/2,reach/2,.071,.175,.069,shirt,j*(bend-Math.PI/2),-j*.36)
 part(hx,hy,reach,.054,.083,.044,skin,j*(bend-Math.PI/2))
 }
 part(0,.233,.181,.38,.041,.018,navy,0,0,0,1)
 if(ring&&u===1)for(let j=0;j<20;j++){
 const v=j*Math.PI/10
 part(.39*Math.sin(v),.187,.39*Math.cos(v),.116,.073,.082,j%5===0?white:cork,0,v)
 }
 // Entry spray, then short broken ripples at the hands during a stroke.
 if(u===1)for(let j=0;j<24;j++){
 const v=j*2.4+phase,life=(swim*1.24+r(31+j))%1
 const entry=Math.exp(-2.7*swim),reach=.42+life*(.69+entry)
 const dx=x+Math.sin(v)*reach,dz=z+Math.cos(v)*reach
 const size=.045*(1-life)*(entry*3+.78-.42*rest)
 people.put(0,dx-p.x,sample(dx,dz)+.015+life*(1-life)*(.21+entry*4),p.z-dz,size*2,size*.65,size,0xc5e2dc,0,v)
 }
 }
 people.finish()
 }
}

export function muster(s,time){
 const n=Math.min(8,s.people||0)
 if(!n)return {x:s.x,z:s.z}
 let x=0,z=0
 for(let i=0;i<n;i++){
 const q=swimmer(s,time-s.sunk,i)
 x+=q.x;z+=q.z
 }
 return {x:x/n,z:z/n}
}

// A shared pause prevents overlapping wrecks from taking turns calling out.
export function survivorCall(p,s,range){
 if(p.depth>1||range>=450||s.rescued||!s.people||p.time<(p.nextCry??0))return
 const seed=s.seed??s.i??0,count=s.cries??0
 if(count>=2||p.time<(s.nextCry??s.sunk+21+hash(seed+2)*26))return
 s.cries=count+1
 s.nextCry=p.time+95+hash(seed+3)*55
 p.nextCry=p.time+65+hash(seed+4+count)*30
 return ['Help! Over here!','Over here!','Help us!'][(Math.floor(hash(seed+5)*3)+count)%3]
}
