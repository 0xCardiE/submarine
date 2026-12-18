import * as T from 'three'
import {batch} from './life'
import {ferries} from './traffic'
import {land,dist,ports,move} from './world'

const rad=Math.PI/180
// A quiet passage creates a chance to see a pod, never a guaranteed crossing.
export function marineTraffic(random=Math.random){
 let pod=null,next=0,last=-1,quiet=0
 return (p,t,weather,coast)=>{
 if(t<last||last<0){pod=null;quiet=t;next=t+75+random()*140}
 last=t
 const noise=p.escort>0||p.incoming||p.runs?.length||p.projectile||p.diversion||
 (p.gunReady>0&&p.time-p.gunReady<65)||p.time-p.impact?.time<75||
 p.ships?.some(s=>dist(s,p)<3000&&((s.sunk!=null&&p.time-s.sunk<200)||
 (s.flash>=0&&p.time-s.flash<90)||s.burning&&s.sunk==null||s.flee>p.time))
 if(noise||weather.storm>=.63||coast||p.mode==='training'){
 quiet=t
 if(pod)pod.leave??=t
 }
 if(pod&&(t-pod.leave>3||t-pod.start>42||dist(p,pod)>1900))pod=null
 if(!pod&&t>=next&&t-quiet>=75){
 next=t+130+random()*250
 if(random()<.23){
 const a=(p.heading||0)+random()*70-35
 const q=move(p,a,145+random()*260)
 if(!land(q.x,q.z))pod={...q,start:t,a,large:random()<.08,count:2+Math.floor(random()*4)}
 }
 }
 return pod
 }
}
export function crossings(scene){
 const group=new T.Group();scene.add(group)
 const parts=batch(group,500),root=new T.Object3D()
 const at=(q,y,a=0,roll=0)=>{
 root.position.set(q.x-player.x,y,player.z-q.z)
 root.rotation.set(roll,-a,0,'YXZ');root.updateMatrix()
 }
 let player
 function shape(k,x,y,z,w,h,d,c,roll=0,tilt=0){
 parts.put(k,x,y,z,w,h,d,c,roll,0,tilt,root.matrix)
 }
 const white=0xe6e1d3,dark=0x323d42
 const animals=marineTraffic()
 let fly=null
 return (p,t,weather,below,sample,wakes)=>{
 player=p;parts.clear()
 const time=p.start+p.time
 if(p.projectile){
 at(p,0,p.heading*rad)
 shape(2,0,0,0,.26,5,.26,0x414f50,0,Math.PI/2)
 shape(0,0,0,-2.49,.262,.262,.37,0x222b30)
 shape(0,0,0,2.4,.258,.258,.65,0x475157)
 shape(1,0,0,2.41,.84,.04,.48,dark);shape(1,0,0,2.41,.04,.84,.48,dark)
 for(let j=0;j<90;j++){
 const u=(t*2+j*.618)%1,r=.07+.44*u,k=.013+u*.026
 shape(0,r*Math.sin(j),r*Math.cos(j)+u*.28,3+u*6,k,k,k*2,0x93bdbe)
 }
 for(const s of p.ships){
 if(s.sunk!==null||dist(p,s)>200)continue
 at(s,4.7,s.course*rad)
 shape(0,0,0,0,7,6,47,0x402324)
 }
 return parts.finish()
 }
 const job=p.assignment
 if(!below&&job?.service!=null&&!job.done&&dist(p,job.point)<2200){
 const q=move(job.point,104,28)
 at(q,sample(q.x,q.z),1,.08*Math.sin(t))
 if([3,4,6].includes(job.service)){
 shape(2,0,.41,0,1.3,1.45,1.3,0xce5829)
 shape(2,0,1.21,0,1.32,.42,1.32,white)
 }else{
 shape(0,0,.21,0,2.1,1.38,6,0x903d23)
 shape(1,0,1.21,0,3.2,.51,8,white)
 shape(1,0,2,1.4,2.8,1.7,3.5,0xb3996a)
 shape(1,0,2.37,1.4,2.83,.56,3.53,dark)
 }
 shape(2,0,3,0,.087,6,.087,dark)
 shape(1,.93,5.51,.18*Math.sin(t*4),1.85,.89,.12,0xff7324)
 if(Math.cos(t*3)>.32)shape(0,0,6.1,0,.31,.31,.31,0xffffba)
 }
 const coast=ports.find(v=>dist(v,p)<1800)
 if(!below&&weather.storm<.83){
 for(const f of ferries(time)){
 if(dist(f,p)>4100)continue
 const a=f.course*rad
 at(f,sample(f.x,f.z),a,.025*Math.sin(t))
 shape(0,0,.22,0,4.8,3.8,23,0x243945)
 shape(1,0,3,-.4,8.35,1.2,32,white)
 shape(1,0,5,1,7.7,3.2,24,0xb5ab94)
 shape(1,0,5.6,1,7.82,1.33,24.1,dark)
 for(let j=-5;j<=6;j++)shape(1,0,5.6,j*2,8,1.55,.28,white)
 shape(1,0,7,1,9,.54,26,white)
 shape(1,0,8,-8,7.5,2.1,5,white)
 shape(1,0,8.4,-8,7.64,.85,5.14,dark)
 shape(2,0,10,3,1.54,6,1.56,0xb4542a)
 shape(2,0,13,3,1.61,1,1.61,dark)
 shape(2,0,10,-10,.13,14,.13,dark)
 if(f.moving)wakes.push({...f,dx:Math.sin(a),dz:Math.cos(a),speed:.9})
 }
 const anchor=coast
 if(anchor&&weather.day>.24)for(let j=0;j<20;j++){
 const a=t*(.15+.011*(j%5))+j*6.79
 const q=move(anchor,a/rad,48+j*4)
 at(q,17+j%11*2+Math.sin(a*2)*4,a+1.57)
 shape(0,0,0,0,.11,.105,.36,white)
 for(const s of [-1,1]){
 const bend=.34+.43*Math.sin(t*7+j)*Math.max(0,Math.sin(t*.8+j))
 shape(0,s*.341,.34*Math.sin(bend),0,.41,.054,.16,white,s*bend)
 shape(0,s*.91,.66*Math.sin(bend)-.08,.08,.32,.034,.10,dark,-s*.28)
 }
 }
 if(!fly||fly.start>t||t-fly.start>185)fly={x:p.x,z:p.z,start:t}
 const run=t-fly.start
 if(p.flight?.at||p.mode!=='career'&&run>38&&run<123){
 const q=p.flight?.at||move(fly,72,(run-80)*63)
 at(q,193+12*Math.sin(run*.16),(p.flight?.heading??72)*rad,.07*Math.sin(run*.48))
 shape(0,0,.93,-4,.84,.82,1.94,0x243943)
 for(const s of [-1,1]){
 shape(0,s*4,0,-5,1.65,1.65,.054,0x565956)
 shape(0,s*11.3,.12,-1.7,.64,.34,1.42,0x942f22)
 shape(0,s*2.1,-.82,-2,.42,.49,1.94,0x363e41)
 }
 shape(0,0,0,0,1.1,1.3,9,0x686b5a)
 shape(0,0,0,-1.7,12,.43,2.1,0x696c60)
 shape(0,0,.1,6.8,4,.21,1.1,0x50594a)
 shape(0,0,1.2,7,.21,2.1,1.6,0x435047)
 for(const s of [-1,1])shape(0,s*4,0,-2.8,.78,.85,2.2,dark)
 }
 }
 const pod=animals(p,t,weather,coast)
 if(pod){
 const departure=pod.leave==null?0:T.MathUtils.smoothstep(t-pod.leave,0,3)
 const submerge=departure+1-T.MathUtils.smoothstep(t-pod.start,0,4)+T.MathUtils.smoothstep(t-pod.start,38,42)
 const large=pod.large
 for(let j=0;j<(large?1:pod.count);j++){
 const q=move(pod,pod.a+90,(t-pod.start-20)*5.8-j*4.3)
 const pos=move(q,pod.a,j%3*5)
 if(land(pos.x,pos.z))continue
 const phase=(t*.57+j*.3)%3.8
 const dive=large?.32*Math.cos(t*.56)-.69:phase<1?1.9*Math.sin(phase*Math.PI)-.34:-.34-2.7*Math.sin((phase-1)*Math.PI/2.8)
 const m=large?4.8:1,coat=large?0x344653:0x566d79
 at(pos,sample(pos.x,pos.z)+dive-submerge*10+(below?p.depth:0),(pod.a+90)*rad,large?.04*Math.sin(t):phase<1?.55*Math.cos(phase*Math.PI):0)
 shape(0,0,0,0,.32*m,.32*m,1.34*m,coat)
 shape(0,0,-.12*m,-.18*m,.3*m,.23*m,1.01*m,0xb2b9ae)
 shape(0,0,.29*m,.18*m,.042*m,.34*m,.15*m,coat,0,.44)
 shape(0,0,-.082*m,-1.28*m,.12*m,.095*m,.32*m,coat)
 shape(0,0,.11*m*Math.sin(t*7),1.38*m,.48*m,.055*m,.25*m,coat)
 if(!below&&submerge===0&&large&&Math.sin(t*.56)>.74)for(let k=0;k<32;k++){
 const u=(k/32+t*.67)%1
 shape(0,Math.sin(k*27)*u,1+u*5,-3+u*Math.cos(k*11),.06,.12,.08,white)
 }
 }
 }
 if(!below)for(const wreck of p.wrecks||[]){
 const age=p.time-wreck.time
 if(age<7||age>1700||dist(wreck,p)>1350)continue
 for(let j=0;j<17;j++){
 const slip=T.MathUtils.smoothstep(age,7+j*2,21+j*2)
 const pos=move(wreck,j>1?j*137: wreck.course+(j?90:-90),j>1?16+j*2+.05*age:10* wreck.span+9*slip+.054*age)
 if(land(pos.x,pos.z))continue
 const lift=j<2?(wreck.type===2?13:8)*wreck.span*(1-slip):0
 at(pos,sample(pos.x,pos.z)+lift,j<2?wreck.course*rad+slip*.24*Math.sin(j*37+t*.17):j*7,.08*Math.sin(t+j))
 if(lift>.1)for(const side of [-1,1])shape(2,0,(1+9*slip)*.5+.8,side*2.6,.052,1+9*slip,.052,0x42362b)
 if(j>1)shape(1,0,.08,0,.45,.26,1+j%4,0x795331)
 else{
 shape(0,0,.06,0,1.39,.83,4.11,0x914622)
 shape(0,0,.49,0,1.31,.41,3.9,0xe1cc98)
 shape(0,0,.65,0,1.18,.34,3.55,0x553826)
 for(let i=-1;i<=1;i++)shape(1,0,.89,i*1.52,2.05,.14,.51,0xc09862)
 }
 }
 }
 parts.finish()
 }
}
