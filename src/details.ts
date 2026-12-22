import {isEscort} from './ships'
import * as T from 'three'
import {stays,deckHeight,hullWidth,sizeOf} from './fleet'
import {lost,fireRoot} from './breakage'

// A single line batch for the stays, spray streaks and sparks of nearby ships.
export function details(scene){
 const geo=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(36000),3)
 const colors=new T.BufferAttribute(new Float32Array(36000),3)
 geo.setAttribute('position',pos);geo.setAttribute('color',colors)
 const lines=new T.LineSegments(geo,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.76,depthWrite:false}))
 lines.frustumCulled=false;lines.layers.set(1);scene.add(lines)
 const bubbles=new T.BufferGeometry(),dots=new T.BufferAttribute(new Float32Array(4500),3)
 bubbles.setAttribute('position',dots)
 const cloud=new T.Points(bubbles,new T.ShaderMaterial({
 transparent:true,depthWrite:false,
 vertexShader:`void main(){vec4 q=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*q;
 gl_PointSize=clamp(42./max(.1,-q.z),1.2,8.);}`,
 fragmentShader:`void main(){vec2 v=gl_PointCoord-.5;float r=length(v);
 float a=.34*exp(-abs(r-.34)*28.)+.61*exp(-length(v+vec2(.15,.16))*15.);
 gl_FragColor=vec4(.71,.91,.98,a*(1.-smoothstep(.42,.5,r)));}`
 }))
 cloud.frustumCulled=false;cloud.layers.set(1);scene.add(cloud)
 let n=0,count=0
 const v=new T.Vector3(),w=new T.Vector3(),color=new T.Color()
 function line(a,b,tint){
 if(n+2>pos.count)return
 color.setHex(tint)
 for(const q of [a,b]){
 pos.setXYZ(n,q.x,q.y,q.z);colors.setXYZ(n++,color.r,color.g,color.b)
 }
 }
 function ship(g,s,p,t,below,wind,sample,speed){
 if((s.d??0)>750)return
 g.updateMatrixWorld(true)
 const mat=x=>(x>0&&g.userData.half?.visible?g.userData.half:g.children[0]).matrixWorld
 const span=sizeOf[s.type],surface=below?p.depth:0
 if(below){
 const twin=s.type===2||isEscort(s)||s.type>=6
 for(const sign of twin?[-1,1]:[1]){
 if(s.failedSide===sign||s.disabled)continue
 const power=Math.min(1,speed/6)
 if(power<.04)continue
 for(let j=0;j<Math.ceil(power*405)&&count<dots.count;j++){
 const u=(t*.81+j*.618)%1,r=(1.2+u*2.7)*Math.sin(j*12.23),a=j*2.4+t
 v.set((twin?69:71)+u*19,-4.25+r*Math.sin(a)+u*u*3,(twin?sign*3.35:0)+r*Math.cos(a)).applyMatrix4(mat(1))
 if(v.y>surface-.16)continue
 dots.setXYZ(count++,v.x,v.y,v.z)
 }
 }
 }else{
 for(const [x,y,X,Y,Z] of stays.get(s.type)||[]){
 const torn=lost(s,'mast',x)||g.userData.half?.visible&&x*X<0
 for(let j=0;j<=12;j++){
 const u=j/12,k=Math.sin(u*Math.PI),a=t*1.6+x+u
 if(torn)w.set(X+Math.sin(a)*u,Y+u*(1.9+Math.cos(a)),Z+u*wind.x*1.6)
 else w.set(X+(x-X)*u,Y+(y-Y)*u-.48*k,Z*(1-u)+k*(wind.x+.25*Math.sin(a)))
 w.applyMatrix4(mat(X))
 if(j&&w.y>0&&v.y>0)line(v,w,0x262728)
 v.copy(w)
 }
 }
 }
 const hit=s.scrape,age=hit?p.time-hit.time:10
 if(age<1.6&&age>=0&&hit.force>.5){
 const a=mat(hit.x)
 for(let j=0;j<90;j++){
 const u=age-j*.006
 if(u<0||u>.65)continue
 const flight=k=>v.set(hit.x+k*Math.cos(j*46)*6,(hit.above?Math.max(.6,hit.y):hit.y)+k*(3+5*Math.sin(j)**2)-7*k*k,hit.z+Math.sign(hit.z)*k*(1+j%5)).applyMatrix4(a)
 w.copy(flight(u));flight(u+.044)
 if((w.y<surface)===below)line(w,v,below?0x9dcacb:j%2?0xffac37:0xffe6a3)
 }
 }
 if(below)return
 // A moving stream from the clear side of the deck to the active fire.
 if(s.sunk==null&&s.fires?.length&&s.control?.work>0&&p.time>=s.control.ready){
 const m=fireRoot(s,g.children[0].geometry,s.fires[0])
 const x=m.x+(m.x>0?-11:11),z=-Math.sign(m.z||1)*Math.min(5,hullWidth(s.type,x)*.7)
 const y=deckHeight(s.type,x)+1
 const jet=(q,j)=>v.set(x+(m.x-x)*q,y+(Math.max(m.y,deckHeight(s.type,m.x))-y)*q+(19+j*.31)*q*(1-q)+q*q*.24*Math.sin(j+t*14+q*7),
 z+(m.z-z)*q+q*Math.sin(t*2.7)).applyMatrix4(mat(x))
 for(let j=-1;j<=1;j++)for(let i=0;i<32;i++){
 const q=(i/32+t*1.6+j*.009)%1
 w.copy(jet(q,j));jet(Math.min(1,q+.025),j)
 line(w,v,i%3?0xb6d8df:0xf5ffff)
 }
 }
 // Fine bow spray follows the actual crest on either side. Suppress the
 // sheet as the stem emerges, with droplets arcing aft under gravity.
 if(speed>1.8&&s.sunk===null&&(s.d??0)<480){
 const m=mat(-65),drive=Math.min(1.3,speed/8)
 for(const side of [-1,1]){
 const z=side*hullWidth(s.type,-65)
 v.set(-65,0,z).applyMatrix4(m)
 const level=sample(p.x+v.x,p.z-v.z)
 const load=drive*Math.max(0,Math.min(1.45,.79+(level-v.y)*.37))
 if(load<.1)continue
 for(let j=0;j<44*load;j++){
 const u=(t*1.35+.618*j)%1,spread=.55+.45*Math.sin(j*23)**2
 const spray=q=>{
 const x=-68+5*Math.sin(j*7)+q*speed*.89
 v.set(x,0,side*(hullWidth(s.type,x)+q*4*load*spread)).applyMatrix4(m)
 v.y=level+.08+load*spread*7.6*q*(1-q)
 }
 spray(u);w.copy(v);spray(u+.021);line(w,v,j%3?0x9ebdc6:0xdbedee)
 }
 }
 }
 // Water entering a torn plate falls from its jagged upper edge.
 for(const m of s.scars||[]){
 if(m.r<1.6||m.y-m.r>4)continue
 const matrix=mat(m.x)
 for(let j=0;j<18;j++){
 const u=(t*1.76+j*.618)%1
 v.set(m.x+Math.sin(j*23)*m.r*.58,m.y+m.r*.58,(m.z??0)+m.side*.12).applyMatrix4(matrix)
 const level=sample(p.x+v.x,p.z-v.z)
 if(v.y<level-.25||v.y>level+4)continue
 const drop=v.y-level
 v.y-=drop*u*u;w.copy(v);w.y-=drop*.23
 w.x+=.04*Math.sin(j+t*4);line(v,w,0xa5c7ce)
 }
 }
 // Advect water over the low rail and let it stream off as the deck rises.
 const wet=g.userData.wet??=[]
 const dt=Math.max(0,Math.min(.5,t-(g.userData.wetAt??t)))
 g.userData.wetAt=t
 for(let i=0;i<36;i++){
 const x=-68+8*(i>>1),side=i%2?1:-1,z=side*hullWidth(s.type,x),y=deckHeight(s.type,x)
 const m=mat(x)
 v.set(x,y,z).applyMatrix4(m)
 const level=sample(p.x+v.x,p.z-v.z),gap=v.y-level
 wet[i]=gap<.15?1:Math.max(0,(wet[i]||0)-dt*.47)
 if(!wet[i]||gap< -1.6)continue
 const flow=wet[i]
 for(let j=0;j<12;j++){
 const k=(j*.618+t*1.3)%1,l=x+3.4*Math.cos(j*15+i)
 v.set(l,y+.12,z-side*k*3*flow).applyMatrix4(m)
 w.copy(v);w.y=Math.max(level+.1,w.y);v.y=w.y+.12*Math.sin(j+t*6);w.x+=span*.65
 line(v,w,0xafd6d7)
 if(gap>.18){
 v.set(l,y,z+side*.18).applyMatrix4(m);w.copy(v)
 w.y-=Math.min(gap,3.8)*flow*(.5+.5*k);w.z+=.08*Math.sin(j)
 line(v,w,0xa9d2dc)
 }
 }
 }
 }
 return {ship,start(){n=count=0},finish(){cloud.visible=count>0;bubbles.setDrawRange(0,count);dots.needsUpdate=true;geo.setDrawRange(0,n);lines.visible=n>0;pos.needsUpdate=colors.needsUpdate=true}}
}
