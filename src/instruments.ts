import {drawOrder,periscopeMark} from './orders'
import {zone} from './plant'
const el=(s):any=>document.getElementById(s)
const tau=2*Math.PI
export const rooms=['Motors','Diesels','Control','Quarters','Stores']
export function brass(c){
 const g=c.createConicGradient(-.7,0,0)
 const tones=['#4a2812','#ffda91','#97592a','#42220f','#e3a457','#ffe4a0','#784424','#29170e','#c68137','#ffe1a0','#946037','#4a2812']
 tones.forEach((v,i)=>g.addColorStop(i/(tones.length-1),v))
 return g
}
export function dial(id,label,value,max,text,marks=8,target=null){
 const a=el(id)
 if(!a)return
 if(a.width!==300||a.height!==300)a.width=a.height=300
 let c=a.getContext('2d');c.save();c.translate(150,150)
 function disk(r,col){c.fillStyle=col;c.beginPath();c.arc(0,0,r,0,tau);c.fill()}
 const g=brass(c)
 disk(149,'#100d09');disk(146,g);disk(142,'#51311d');disk(139,g);disk(130,'#21160e');disk(127,g)
 const enamel=c.createRadialGradient(-12,30,18,0,0,128)
 ;['#fff2cd','#f5d69c','#d6ae77','#90673c','#513118'].forEach((v,i)=>enamel.addColorStop([0,.71,.88,.97,1][i],v))
 disk(124,enamel)
 c.textAlign='center';c.textBaseline='middle';c.fillStyle='#192124'
 const compass=max===360,min=id==='telegraph'?-5:0,span=max-min
 for(let j=0;j<=marks*5;j++){
 const angle=tau*(compass?j/(marks*5):-.357+j/(marks*5)*.714)
 c.save();c.rotate(angle);c.fillRect(-1.5,-122,3,j%5?7:15)
 if(!(j%5)&&(!compass||j<marks*5)){
 c.translate(0,-90);c.rotate(-angle);c.font='23px B'
 c.fillText(compass?['N','NE','E','SE','S','SW','W','NW'][j/5]:Math.round(min+j*span/(marks*5)),0,0)
 }
 c.restore()
 }
 c.font='25px B';c.fillText(label,0,compass?38:68)
 c.font='bold 22px M';if(!compass)c.fillText(text,0,95)
 if(target!==null)drawOrder(c,tau*(compass?target/max:-.357+.714*(target-min)/span),true)
 if(id==='depthDial')periscopeMark(c,tau*(-.357+.714*8/max),true)
 c.save();c.shadowColor='#281003a6';c.shadowBlur=5;c.shadowOffsetY=4
 c.rotate(tau*(compass?value/max:-.357+.714*(value-min)/span));c.fillStyle='#913021'
 c.beginPath();c.moveTo(0,-114);c.lineTo(7,22);c.lineTo(-7,22);c.fill()
 disk(13,'#311809');disk(10,g);c.restore()
 const glass=c.createLinearGradient(-55,-126,24,80)
 glass.addColorStop(0,'#fff7dd52');glass.addColorStop(.46,'#fff4d511');glass.addColorStop(.47,'#ffffff00')
 disk(123,glass);c.restore()
}
export function sideDials(p,limit){
 dial('depthDial','DEPTH',p.depth,100,p.depth.toFixed(1)+' m',5,p.dive)
 dial('cellDial','BAT',p.battery,100,Math.round(p.battery)+'%',4)
 dial('airDial','AIR',p.air,100,Math.round(p.air)+'%',4)
 dial('telegraph','ENGINE',p.speed,20,p.speed.toFixed(1)+' kt',5,Math.min(limit,p.throttle))
 dial('bearingDial','SCOPE',p.bearing,360,'')
 dial('compassDial','BOAT',p.heading,360,'',8,p.course)
}
function visual(){
 const c=el('visual').getContext('2d');c.clearRect(0,0,900,210);return c
}
export function diagram(p,t){
 let c=visual()
 function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
 const metal='#788887',gold='#edbc6c'
 rect(336,49,121,25,metal);rect(349,42,106,7,'#afbab2');rect(381,16,6,30,metal);rect(381,15,17,5,metal);rect(418,27,5,20,metal)
 c.beginPath();c.moveTo(12,132);c.quadraticCurveTo(68,77,184,75);c.lineTo(746,75);c.quadraticCurveTo(859,78,888,112);c.quadraticCurveTo(830,177,745,177);c.lineTo(189,177);c.quadraticCurveTo(81,164,12,132);c.closePath()
 c.strokeStyle=metal;c.lineWidth=7;c.stroke();c.save();c.clip();rect(0,70,900,110,'#101e24')
 for(let j=0;j<5;j++){
 let x=50+j*160
 rect(x,82,151,82,(p.party===j||zone[p.systems?.work]===j)?'#423925':'#263337')
 for(let k=0;k<8;k++){rect(x+5+k*18,84,2,80,'#3c494b');rect(x+6+k*17,90,5,3,k%3===0?gold:'#80918f')}
 rect(x+2,150,144,6,metal)
 for(let k=0;k<4;k++){
 let r=x+9+k*34
 if(j<2){rect(r,116,29,32,'#677477');rect(r,111+4*Math.sin(k+t*p.speed),28,8,'#a5ada6');rect(r+4,128,21,5,gold)}
 if(j===2){rect(r,111,30,18,'#596869');rect(r+3,114,21,9,'#95cdbb');rect(r+10,129,8,21,metal)}
 if(j===3){rect(x+12,100+k*14,123,6,'#ad9977');rect(x+13,100+k*14,20,6,'#d5d5c4')}
 if(j===4){rect(x+15,102+k*12,109,7,metal);rect(x+116,102+k*12,8,7,gold)}
 }
 rect(x,166-p.flood[j]*.82,150,p.flood[j]*.82,'#3596b6d6')
 if(p.fire===j)for(let k=0;k<17;k++)rect(x+20+k*6,117+18*Math.sin(t*7+k),6,26,k%2?'#ff8b38':'#f1bd45')
 if(j<4){rect(x+151,74,7,103,metal);rect(x+151,119,7,28,p.closed[j]?'#f68a57':'#101e24')}
 }
 c.restore()
 rect(70,193,760,4,metal);rect(448,187,4,16,'#eb7446');rect(444+p.trim*3,188,11,14,gold)
}
export function scopePlot(p,targets,t){
 let c=visual()
 c.save();c.translate(450,111);c.strokeStyle='#8cc6b3';c.fillStyle='#c1e1ce';c.textAlign='center';c.font='13px M'
 for(let i=0;i<=36;i++){
 c.fillStyle='#557f74';c.fillRect(i*24-432,-76,1,145)
 if(i%3===0){c.fillStyle='#abd7c8';c.fillText(i*10+'°',i*24-432,-87)}
 }
 let peaks=targets.map(q=>({x:((q.offset+p.listenAt+360)%360)*2.4-432,h:q.strength*57}))
 for(const r of p.reports||[])if(Number.isFinite(r.bearing)&&p.time-r.time<900){
 c.fillStyle='#87dbd4';c.fillRect(r.bearing*2.4-434,-73,4,9)
 }
 const dial=p.listenAt*2.4-432
 c.fillStyle='#ffcb6e33';c.fillRect(dial-24,-76,48,145)
 c.fillStyle='#ffcb6e';c.fillRect(dial,-76,2,145)
 c.beginPath()
 for(let x=-432;x<=432;x+=2){
 let y=peaks.reduce((a,b)=>a+Math.exp(-(Math.min(Math.abs(x-b.x),864-Math.abs(x-b.x))**2)/220)*b.h,0)
 c.lineTo(x,Math.sin(t*17+x*1.3)*(5+y)*Math.cos(x*7+t)+3*Math.sin(x*5+t))
 }
 c.stroke();c.fillText('HYDROPHONE   /   '+peaks.length+' CONTACTS',0,86)
 c.restore()
}
