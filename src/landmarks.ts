// Port-local silhouettes inspired by the Adriatic. Choose a real, connected
// building plot, then clear neighbouring lots before adding the monument.
export function district(id,lots,ground,add,walls,roof){
 const radius=({zadar:45,rijeka:67,bari:52,pula:55,venice:67,trieste:80,split:48,dubrovnik:88,kotor:46,vis:40,komiza:40})[id]
 if(!radius)return []
 const rank=l=>Math.abs(l.x+120)+1.2*Math.abs(l.z+5)+2*l.y
 const site=lots.slice().sort((a,b)=>rank(a)-rank(b)).find(q=>[-.65,0,.65].every(v=>ground(q.x+radius*v,q.z)>0))
 if(!site)return []
 const {x,y,z}=site
 const h=y+1,stone=0xc4b28e,cap=0xeed6aa,iron=0x343936
 const box=(a,b,c,w,f,d,col,k=0,r=0)=>add(x+a,h+b,z+c,w,f,d,col,k,r)
 function tower(a,w,t,spire){
 walls(x+a,-2,z,w,h+t,w,14)
 for(const j of [t*.34,t-1,t+8])box(a,j,0,w+1,.72,w+1,cap)
 for(const side of [-1,1])box(a+side*(w/2-.6),t/2,w/2,.83,t,.8,cap)
 walls(x+a,h+t,z,w,8,w,15)
 for(let j=-1;j<=1;j++)box(a+j*w*.29,t+4,w*.51,w*.14,6,.2,iron)
 if(spire)box(a,t+19,0,w*.69,22,w*.69,0x45736a,4)
 else roof(x+a,h+t+9,z,w+1,w+1,10,12)
 box(a,t+(spire?31:20),0,.36,5,.36,0xc3a453)
 }
 if(id==='zadar'){
 // Romanesque rotunda and the neighbouring bell tower.
 for(let j=0;j<20;j++){
 const a=j*Math.PI/10
 box(13+15*Math.cos(a),8,15*Math.sin(a),2.6,22,5.45,stone,0,-a)
 box(13+15*Math.cos(a),19,15*Math.sin(a),3.2,1.1,5.6,cap,0,-a)
 }
 box(13,22,0,10,12,10,stone,2);box(13,31,0,11,8,11,0x884a33,4)
 tower(-19,9,38,true)
 }else if(id==='rijeka'||id==='bari'){
 const palace=id==='rijeka'
 walls(x,-2,z,88,h+18,24,9)
 for(let i=-6;i<=6;i++){
 box(i*6,7,13,3.8,11,1,iron)
 box(i*6,12.5,13,1.93,2,.61,iron,1)
 box(i*6+2.7,9,13,.87,18,1.2,cap)
 }
 for(const i of [-1,1])tower(i*36,13,palace?25:32,palace)
 if(palace)roof(x,h+16,z,87,26,6,12)
 else for(let j=-13;j<=13;j++)box(j*3,17,12,1.64,2,1.4,cap)
 }else if(id==='pula'){
 // Elliptical arena with open arcades on three levels.
 for(let i=0;i<50;i++){
 const a=i*Math.PI/25,u=44*Math.sin(a),v=33*Math.cos(a),r=Math.atan2(33*Math.sin(a),44*Math.cos(a))
 const floors=2+Number(Math.cos(a)<.43)
 box(u,-(h+1)/2,v,6.6,h+2,4,stone,0,r)
 for(let j=0;j<floors;j++){
 box(u,j*7+3.3,v,1.56,6.8,2.7,stone,0,r)
 box(u,j*7+6.6,v,6.3,1.38,3,cap,0,r)
 box(u,j*7+5.36,v,2.95,1.14,2.72,stone,0,r)
 }
 }
 }else if(id==='venice'){
 tower(-42,14,54,true)
 for(let i=0;i<2;i++){
 const a=6+i*30
 walls(x+a,-2,z,28,h+16,27,6)
 for(let j=-1;j<=1;j++){
 box(a+j*8,17,0,5,7,5,0x809494,1)
 box(a+j*8,21,0,.27,3,.27,ochre)
 }
 }
 for(let i=-1;i<=1;i++)box(20+i*7,8,15,4,11,1,iron)
 }else if(id==='trieste'){
 for(let i=-1;i<=1;i++){
 const a=i*44,t=i?22:29
 walls(x+a,-2,z,44,h+t,27,9);roof(x+a,h+t,z,46,29,5,13)
 for(let k=-3;k<=3;k++)box(a+k*6,t*.49,14,.86,t,.86,cap)
 for(const level of [8,t])box(a,level,0,45,1.2,30,cap)
 }
 tower(0,8,31,false)
 }else if(id==='dubrovnik'){
 for(let j=-7;j<=7;j++){
 const u=j*11,v=17-Math.abs(j)*1.6,t=16+Math.cos(j*.69)*3
 const base=ground(x+u,z+v)
 if(base<0)continue
 walls(x+u,-3,z+v,11.3,base+t+3,11,14)
 for(let m=-2;m<=2;m++)add(x+u+m*2.2,base+t+.66,z+v+5,1.4,1.5,1.5,stone)
 if(j%6===0){
 add(x+u,(base+t+5)/2,z+v,10,base+t+7,10,stone,2)
 add(x+u,base+t+5,z+v,11,1.8,11,cap,2)
 }
 }
 }else if(id==='split'||id==='kotor'){
 const twin=id==='kotor'
 walls(x,-3,z,60,h+16,26,14)
 roof(x,h+13,z,62,28,5,13)
 for(let j=-6;j<=6;j++){
 box(j*4,7,14,2.7,9,1,iron)
 box(j*4,11.5,14,1.36,1.36,.63,iron,1)
 }
 tower(-19,10,twin?26:44,false)
 if(twin)tower(19,10,26,false)
 }else{
 // Dry stone vineyard walls and rows of vines.
 for(let i=-10;i<=10;i++)for(let j=-5;j<=5;j++){
 const u=x+i*3.4,v=z+j*5.7,a=ground(u,v)
 if(a<0)continue
 add(u,a+.36,v,3.54,.87,1.21,0xaca089)
 add(u,a+1.23,v-1,2.1,1,1.39,i%3?0x495630:0x67713d,1)
 }
 }
 return lots.filter(q=>Math.abs(q.x-x)<radius&&Math.abs(q.z-z)<(id==='pula'?43:30))
}
const ochre=0xc79643
