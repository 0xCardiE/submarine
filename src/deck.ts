import {elevation} from './gunner'
import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'

// Original low-poly deck prop. These transforms are purely visual.
export function deckModel(){
 const base=new T.Group(),turn=new T.Group(),tilt=new T.Group(),slide=new T.Group(),tip=new T.Object3D()
 base.position.set(0,1.77,-18)
 base.add(turn);turn.add(tilt);tilt.add(slide);slide.add(tip)
 tilt.position.y=1.16;tip.position.z=-3.65
 const steel=0x465659,dark=0x172327,edge=0x819293,bronze=0xad8243
 const parts=[]
 function piece(g,x,y,z,color){
 g.translate(x,y,z)
 const a=g.index?g.toNonIndexed():g
 a.clearGroups();a.deleteAttribute('uv')
 const c=new T.Color(color),data=new Float32Array(3*a.attributes.position.count)
 for(let i=0;i<data.length;i+=3){data[i]=c.r;data[i+1]=c.g;data[i+2]=c.b}
 a.setAttribute('color',new T.BufferAttribute(data,3));parts.push(a)
 }
 const skin=new T.MeshStandardMaterial({vertexColors:true,metalness:.28,roughness:.55})
 function batch(parent){parent.add(new T.Mesh(mergeGeometries(parts.splice(0)),skin))}
 const block=(x,y,z,w,h,d,c)=>piece(new T.BoxGeometry(w,h,d),x,y,z,c)
 const disc=(y,r,h,c)=>piece(new T.CylinderGeometry(r,r,h,48),0,y,0,c)
 const tube=(z,r,d,c)=>piece(new T.CylinderGeometry(r,r*1.04,d,36).rotateX(Math.PI/2),0,0,z,c)
 disc(.08,1.15,.16,dark);disc(.18,1.09,.11,steel);disc(.26,.86,.06,bronze)
 for(let i=0;i<32;i++){
 const a=i*Math.PI/16
 piece(new T.CylinderGeometry(.045,.045,.06,6),.98*Math.sin(a),.253,.98*Math.cos(a),edge)
 }
 batch(base)
 disc(.38,.84,.21,dark);disc(.52,.76,.14,steel)
 const wheels=[]
 for(const side of [-1,1]){
 const x=side*.43
 block(x,.92,0,.22,.85,1.22,steel)
 block(x,1.35,0,.24,.055,1.26,edge)
 block(x,.9,.625,.18,.58,.035,dark)
 for(const j of [-1,1])for(let k=0;k<4;k++)
 piece(new T.CylinderGeometry(.025,.025,.025,6),x+j*.064,1.39,k*.33-.51,bronze)
 piece(new T.CylinderGeometry(.31,.31,.16,32).rotateZ(Math.PI/2),side*.59,1.1,0,dark)
 block(side*.83,.95,-.55,.55,.69,.085,steel)
 block(side*.83,1.3,-.55,.56,.035,.1,edge)
 }
 batch(turn)
 for(const side of [-1,1]){
 const wheel=new T.Group()
 turn.add(wheel);wheel.position.set(side*.69,1.1,0);wheels.push(wheel)
 piece(new T.TorusGeometry(.24,.027,8,36).rotateY(Math.PI/2),0,0,0,bronze)
 for(let j=0;j<3;j++)piece(new T.BoxGeometry(.04,.47,.026).rotateX(j*Math.PI/3),0,0,0,bronze)
 piece(new T.CylinderGeometry(.036,.036,.16,12).rotateZ(Math.PI/2),side*.085,.206,0,edge)
 batch(wheel)
 }
 block(0,0,.03,.59,.51,1.18,dark)
 block(0,0,.64,.53,.44,.055,steel)
 const gate=new T.Group(),shell=new T.Group()
 slide.add(gate);turn.add(shell)
 block(0,0,.677,.43,.33,.023,0x080a09)
 // Offset optical tube and its stepped eyecup.
 for(const [z,r,d,col] of [[-.25,.073,1.35,dark],[.44,.093,.13,bronze],[.52,.083,.05,dark],[.55,.064,.008,0x35636c],[-.91,.094,.2,steel]]){
 piece(new T.CylinderGeometry(r,r,d,24).rotateX(Math.PI/2),-.46,.36,z,col)
 }
 for(const z of [.22,-.51])block(-.35,.32,z,.29,.085,.074,steel)
 for(const i of [-1,1])for(const j of [-1,1])
 piece(new T.CylinderGeometry(.026,.026,.043,6).rotateX(Math.PI/2),i*.223,j*.158,.687,bronze)
 for(const i of [-1,1]){
 piece(new T.CylinderGeometry(.081,.081,1.58,20).rotateX(Math.PI/2),i*.244,.118,-.97,edge)
 piece(new T.CylinderGeometry(.094,.094,.36,20).rotateX(Math.PI/2),i*.244,.118,-.61,dark)
 }
 block(0,.27,.03,.57,.047,1.19,steel)
 for(let i=0;i<7;i++)block(0,.299,.44-i*.12,.34,.014,.042,dark)
 tube(-.93,.235,.91,steel);tube(-2.39,.141,2.52,steel)
 for(const z of [-.61,-1.23,-1.36,-1.48,-3.48,-3.6])tube(z,z>-1.4?.25:.164,.09,z===-1.36?bronze:dark)
 tube(-3.65,.116,.014,0x050a0b)
 batch(slide)
 block(0,0,.702,.39,.31,.05,steel)
 block(0,.098,.741,.33,.027,.039,edge)
 block(0,-.045,.747,.19,.075,.045,bronze)
 batch(gate)
 tube(0,.082,.54,0xd19a48);tube(.265,.091,.022,0xf1ce77)
 tube(.28,.031,.012,dark);tube(-.27,.072,.012,dark)
 batch(shell)
 const smooth=T.MathUtils.smoothstep
 const flash=new T.PointLight(0xff9f42,0,13)
 flash.position.set(0,.53,-2.61);slide.add(flash)
 return {base,tip,pose:(angle,arc,age)=>{
 turn.rotation.y=angle
 wheels[0].rotation.x=elevation(arc)*54
 wheels[1].rotation.x=angle*5
 const kick=smooth(age,0,.052)*(1-smooth(age,.075,.53))
 tilt.rotation.x=elevation(arc)+kick*.05
 slide.position.z=.53*kick
 gate.position.y=-.35*(smooth(age,.28,.54)-smooth(age,3.05,3.42))
 shell.visible=age>.5&&age<3.6
 if(shell.visible){
 const u=Math.min(.67,age-.5),bounce=Math.max(0,age-1.17)
 shell.position.set(u*1.36+.19*(1-Math.exp(-bounce*4)),1.16+1.79*u-4.9*u*u+.22*Math.abs(Math.sin(bounce*13))*Math.exp(-bounce*3.8),.72+u*1.07)
 shell.rotation.set(.32*Math.sin(9*u),u*2.7+.44*(1-Math.exp(-bounce*3)),u*6+.68*(1-Math.exp(-bounce*2)))
 }
 flash.intensity=290*Math.exp(-age*14)
 }}
}

export function deckSmoke(c,x,y,age,scale,wind=1){
 if(age<0||age>1.8)return
 c.save();c.translate(x,y);c.scale(scale,scale)
 function puff(x,y,r,center,edge){
 const g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,center);g.addColorStop(.52,edge);g.addColorStop(1,'#68666a00')
 c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
 }
 for(let i=0;i<44;i++){
 const a=i*2.4,r=(16+age*102)*Math.sqrt(i/44)
 c.globalAlpha=.41*(1-age/1.8)**2
 puff(Math.cos(a)*r+wind*age*66,Math.sin(a)*r*.64-age*(57+i%7*9),14+age*63+i%9*2,'#766f61','#d9cfba88')
 }
 if(age<.32){
 c.globalCompositeOperation='lighter'
 c.globalAlpha=(1-age/.32)**2
 puff(0,0,225,'#fff8ca','#ff651472')
 for(let j=0;j<24;j++){
 const a=j*2.4,r=(25+age*340)*(1+.44*Math.sin(j*17))
 puff(Math.cos(a)*r,Math.sin(a)*r*.68,22+(j%4)*8,'#fffbc1','#ff690bd2')
 }
 for(let j=0;j<32;j++){
 const a=j*2.4,r=(40+age*640)*(1+.47*Math.cos(j*7))
 c.strokeStyle='#ffba61';c.lineWidth=1+j%2
 c.beginPath();c.moveTo(Math.cos(a)*r*.74,Math.sin(a)*r*.74);c.lineTo(Math.cos(a)*r,Math.sin(a)*r);c.stroke()
 }
 }
 c.restore()
}
