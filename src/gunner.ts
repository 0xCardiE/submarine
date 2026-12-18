// Shared game-space pivot, launch tangent and optical instrument.
export const elevation=arc=>.006+.28*Math.pow((arc??30)/100,1.36)
export const barrelReach=arc=>3.65*Math.cos(elevation(arc))
export const muzzleHeight=arc=>2.93+3.65*Math.sin(elevation(arc))

// The lookout produces observations only. Never feed an estimate back to the mount.
export function estimateRange(d,level,seed,time,poor){
 const unit=[5,10,20,25][level]
 const bias=.68*Math.sin(1.7*seed+2.3)+.32*Math.sin(.28*time+seed*3)
 const error=[.012,.035,.065,.10][level]*(1+.45*poor)
 return Math.max(unit,Math.round(d*(1+bias*error)/unit)*unit)
}

export function reticle(c,w,h,glass,night,aimY,arc){
 const x=w/2,y=glass?h*.5:aimY,r=Math.min(w,h)*.47
 c.save()
 c.translate(x,y)
 if(glass){
 const shade=c.createRadialGradient(0,0,r*.65,0,0,r)
 shade.addColorStop(0,'#00000000');shade.addColorStop(.95,'#0b100f55');shade.addColorStop(1,'#080c0dfc')
 c.fillStyle=shade;c.fillRect(-w,-h,2*w,2*h)
 c.strokeStyle='#ac9463';c.lineWidth=1
 for(const radius of [r,r+3]){
 c.beginPath();c.arc(0,0,radius,0,Math.PI*2);c.stroke()
 }
 c.strokeStyle=night?'#eec180ce':'#121818de'
 c.shadowColor=night?'#000':'#ffe6b4';c.shadowBlur=2
 c.fillStyle=c.strokeStyle;c.font='11px M';c.textAlign='center'
 c.beginPath()
 for(const side of [-1,1]){
 c.moveTo(side*8,0);c.lineTo(side*r*.94,0)
 for(let i=1;i<=20;i++){
 const a=side*r*i/24,b=i%5?3:8
 c.moveTo(a,-b);c.lineTo(a,b)
 if(!(i%5))c.fillText(String(i),a,19)
 }
 c.moveTo(0,side*10);c.lineTo(0,side*r*.93)
 for(let i=1;i<10;i++){
 const a=side*r*i/12,b=i%2?4:8
 c.moveTo(-b,a);c.lineTo(b,a)
 }
 }
 c.stroke()
 c.fillText('3×',0,r*.75+8)
 // The sight is range compensated. Its drum shows barrel movement while
 // keeping the point of aim clear of the gun at high elevation.
 const range=180+16.2*arc
 c.save();c.translate(-r*.76,r*.31)
 c.fillStyle='#101514bc';c.fillRect(-18,-31,47,62)
 for(let i=200;i<=1800;i+=25){
 const y=(range-i)*.3
 if(Math.abs(y)>27)continue
 c.fillStyle='#c9c3aa';c.fillRect(-15,y,i%100?5:10,1)
 if(i%100===0){c.textAlign='left';c.fillText(String(i),-3,y)}
 }
 c.fillStyle='#ffcb73';c.fillRect(-19,-1,8,2);c.restore()
 }else{
 c.strokeStyle='#ffe2a5';c.lineWidth=1.6;c.shadowColor='#080a09';c.shadowBlur=3
 c.beginPath()
 for(const side of [-1,1]){
 c.moveTo(side*6,0);c.lineTo(side*16,0)
 c.moveTo(0,side*6);c.lineTo(0,side*11)
 }
 c.stroke()
 }
 c.fillStyle='#ffbd60';c.beginPath();c.arc(0,0,1.65,0,Math.PI*2);c.fill()
 c.restore()
}
