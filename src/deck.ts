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
 for(const side of [-1,1]){
 const x=side*.43
 block(x,.92,0,.22,.85,1.22,steel)
 block(x,1.35,0,.24,.055,1.26,edge)
 block(x,.9,.625,.18,.58,.035,dark)
 for(const j of [-1,1])for(let k=0;k<4;k++)
 piece(new T.CylinderGeometry(.025,.025,.025,6),x+j*.064,1.39,k*.33-.51,bronze)
 piece(new T.CylinderGeometry(.31,.31,.16,32).rotateZ(Math.PI/2),side*.59,1.1,0,dark)
 piece(new T.TorusGeometry(.24,.027,8,36).rotateY(Math.PI/2),side*.69,1.1,0,bronze)
 for(let j=0;j<3;j++)piece(new T.BoxGeometry(.04,.47,.026).rotateX(j*Math.PI/3),side*.69,1.1,0,bronze)
 block(side*.83,.95,-.55,.55,.69,.085,steel)
 block(side*.83,1.3,-.55,.56,.035,.1,edge)
 }
 batch(turn)
 block(0,0,.03,.59,.51,1.18,dark)
 block(0,0,.64,.53,.44,.055,steel)
 block(0,0,.677,.43,.33,.023,dark)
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
 const flash=new T.PointLight(0xff9f42,0,13)
 flash.position.set(0,.53,-2.61);slide.add(flash)
 return {base,tip,pose:(angle,arc,age)=>{
 turn.rotation.y=angle
 const kick=Math.exp(-age*5.7)*Math.min(1,age*36)
 tilt.rotation.x=.014+arc*.00117+kick*.05
 slide.position.z=.61*kick
 flash.intensity=145*Math.exp(-age*15)
 }}
}

export function deckSmoke(c,x,y,age,scale){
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
 puff(Math.cos(a)*r+age*66,Math.sin(a)*r*.64-age*(57+i%7*9),14+age*63+i%9*2,'#766f61','#d9cfba88')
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
