import * as T from 'three'

// A shared mipmapped atlas keeps windows legible as the optics zoom out.
// Each facade covers a complete building, including the shadow below the eaves.
export function masonry(){
 const sheet=document.createElement('canvas'),night=document.createElement('canvas')
 sheet.width=sheet.height=night.width=night.height=2048
 const c=sheet.getContext('2d'),n=night.getContext('2d')
 n.fillStyle='#000';n.fillRect(0,0,2048,2048)
 let seed=341
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const rect=(x,y,w,h,tint)=>{c.fillStyle=tint;c.fillRect(x,y,w,h)}
 const paint=['#d9c2a0','#d3ac81','#e6dec9','#c9bea8','#dfb492','#e6d3ac','#bd9274','#dad1bd','#e7d4be','#d5a878','#ccc1ac','#d5b9a2']
 for(let i=0;i<16;i++){
 c.setTransform(1,0,0,1,(i%4)*512,Math.floor(i/4)*512)
 n.setTransform(1,0,0,1,(i%4)*512,Math.floor(i/4)*512)
 if(i===12||i===13){
 rect(0,0,512,512,'#6e3a25')
 for(let y=0;y<512;y+=16)for(let x=0;x<512;x+=8){
 rect(x,y,7,14,i===12?'#cc6841':'#a54c30')
 rect(x,y,7,14,'rgba(63,23,12,'+rand()*.36+')')
 rect(x+1,y,2,14,'#ffc38666')
 }
 continue
 }
 rect(0,0,512,512,paint[i]||'#978c78')
 const stone=i>=14||i%4===3
 if(stone)for(let y=0;y<512;y+=16)for(let x=y%32?-19:0;x<512;x+=38){
 rect(x,y,36,15,rand()<.5?'#39251721':'#fff7dd2e')
 rect(x,y,36,1,'#fff6d945')
 }
 const shade=c.createLinearGradient(0,0,0,512)
 shade.addColorStop(0,'#1c1513b0');shade.addColorStop(.09,'#44342404');shade.addColorStop(.67,'#53463811');shade.addColorStop(1,'#251d15a6')
 rect(0,0,512,512,shade)
 for(let j=0;j<800;j++)rect(rand()*512,rand()*512,1+rand()*5,rand()*82,'#351f1308')
 if(i===14)continue
 if(i===15){
 for(let j=0;j<2;j++){
 const x=157+j*194
 c.fillStyle='#261f1b';c.beginPath();c.arc(x,153,67,Math.PI,0);c.lineTo(x+67,428);c.lineTo(x-67,428);c.fill()
 rect(x-75,425,150,12,'#dfceaa')
 }
 continue
 }
 const floors=2+Math.floor(i/4),cols=3+(i%3)
 const dh=512/floors,dw=512/cols
 const shutter=['#405b4e','#39474b','#6c4938','#395651'][i%4]
 for(let j=0;j<floors;j++){
 rect(0,j*dh+4,512,5,'#fff6dd55')
 rect(0,j*dh+9,512,4,'#42322047')
 for(let k=0;k<cols;k++){
 const door=j===floors-1&&k===Math.floor(cols/2)
 const x=(k+.5)*dw,y=(j+.26)*dh,w=dw*(door?.42:.31),h=dh*(door?.74:.49)
 rect(x-w*.5-7,y-7,w+14,h+14,'#eadac0')
 rect(x-w*.5,y,w,h,door?'#402c23':'#1f292c')
 rect(x-w*.5,y,w,8,'#111313')
 if(door){
 rect(x-2,y,4,h,'#815538');rect(x+5,y+h*.54,6,6,'#ddab58')
 continue
 }
 if(rand()<.34){
 n.fillStyle=rand()<.4?'#ffb364':'#ffdc93'
 n.fillRect(x-w*.5,y+5,w,h-5)
 n.clearRect(x-2,y,4,h);n.clearRect(x-w*.5,y+.35*h,w,3)
 }
 rect(x-1,y,3,h,'#b09f84');rect(x-w*.5,y+h*.35,w,3,'#a89979')
 if(rand()>.16)for(const side of [-1,1]){
 const u=x+(side<0?-1.24:.67)*w
 rect(u+3,y+5,w*.55,h,'#281f177a');rect(u,y,w*.55,h,shutter)
 for(let v=4;v<h;v+=5)rect(u,y+v,w*.55,1,'#1117127f')
 }
 rect(x-w*.7,y+h+6,w*1.4,8,'#42302077')
 rect(x-w*.7,y+h+2,w*1.4,6,'#f5e1bd')
 if(j===floors-2&&k===1&&i%2){
 rect(x-dw*.48,y+h+6,dw*.96,19,'#351d1288')
 rect(x-dw*.48,y+h,dw*.96,8,'#f4e3bf')
 for(let a=-.45;a<.48;a+=.08)rect(x+dw*a,y+h-36,2,37,'#272523')
 rect(x-dw*.46,y+h-36,dw*.92,4,'#272523')
 }
 }
 }
 }
 function map(canvas){
 const tex=new T.CanvasTexture(canvas)
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 return tex
 }
 return new T.MeshLambertMaterial({map:map(sheet),emissiveMap:map(night),emissive:0xffffff,side:T.DoubleSide})
}

// Crossed foliage cards preserve a fine silhouette without thousands of
// individual leaf meshes. Mipmaps filter the foliage at patrol distances.
export function foliage(cypress:boolean){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=256
 const ctx=canvas.getContext('2d')
 let seed=cypress?321:845
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const dot=(x,y,r,color)=>{
 ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()
 }
 ctx.fillStyle='#594d3e';ctx.fillRect(123,76,10,180)
 for(let j=0;j<90;j++){
 const u=rand(),a=rand()*6.28
 const x=128+Math.cos(a)*(cypress?Math.sin(u*2.85)*65:87)*Math.sqrt(rand())
 const y=cypress?24+u*173:101+Math.sin(a)*58*Math.sqrt(rand())
 const r=11+rand()*19
 ctx.strokeStyle='#4b4332';ctx.lineWidth=3
 ctx.beginPath();ctx.moveTo(128,177);ctx.lineTo(x,y);ctx.stroke()
 dot(x,y,r*.79,cypress?'#20392f':'#323d27')
 for(let i=0;i<115;i++){
 const angle=rand()*6.28,d=Math.sqrt(rand())*r
 const tone=rand()-.34*Math.sin(angle)-.35*u
 dot(x+Math.sin(angle)*d,y+Math.cos(angle)*d,1+rand()*4,
 cypress?(tone>.73?'#48664a':tone>.21?'#314b37':'#1f362a'):
 (tone>.7?'#899057':tone>.14?'#606d41':'#3e522f'))
 }
 }
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace
 return new T.MeshLambertMaterial({map:tex,alphaTest:.39,side:T.DoubleSide})
}
