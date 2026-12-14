import data from './data.json'
export const {ports}=data
export const zones=[['Vis passage',-81800,8800],['Gulf of Venice',-330000,254000],['Istria',-272500,199000],['Dubrovnik',77500,-44500],['Bari roads',-5000,-197000],['Otranto Strait',138000,-305000]].map(([name,x,z])=>({name,x:+x,z:+z}))
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),wrap=a=>(a%360+360)%360,delta=a=>wrap(a+180)-180,rad=Math.PI/180,az=(a,b)=>wrap(Math.atan2(b.x-a.x,b.z-a.z)/rad),clamp=(n,a,b)=>Math.max(a,Math.min(n,b)),move=(a,deg,d)=>({x:a.x+Math.sin(deg*rad)*d,z:a.z+Math.cos(deg*rad)*d})
// A scanline index tests the actual coastline, at any chart scale.
let rows=new Map<number,number[]>()
export const coast=new Path2D()
for(let ring of data.land){
 let [x,y]=ring[ring.length-1];coast.moveTo(x,-y)
 for(let [a,b] of ring){
 coast.lineTo(a,-b)
 if(b!==y)for(let k=Math.floor(Math.min(y,b)/160);k<=Math.floor(Math.max(y,b)/160);k++){
 if(!rows.has(k))rows.set(k,[])
 rows.get(k).push(x,y,a,b)
 }
 x=a;y=b
 }
 coast.closePath()
}
export function land(x,z){
 let r=rows.get(Math.floor(z/160)),hit=false
 if(r)for(let i=0;i<r.length;i+=4){
 let y=r[i+1],b=r[i+3]
 if((y>z)!=(b>z)&&x<r[i]+(r[i+2]-r[i])*(z-y)/(b-y))hit=!hit
 }
 return hit
}
export const outside=(x,z)=>x< -414600||x>345400||z< -614200||z>329900
async function unzip(src){
 let stream=new Blob([Uint8Array.from(atob(src),s=>s.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))
 return new Uint8Array(await new Response(stream).arrayBuffer())
}
function unpack(bytes,w,h,start){
 let n=w*h,field=new Int16Array(n)
 for(let y=0;y<h;y++){
 let sum=0
 for(let x=0;x<w;x++){
 let k=x+y*w
 sum+=bytes[k+start]+256*bytes[k+n+start]
 field[k]=sum+(y?field[k-w]:0)
 }}
 return field
}
let grid=new Map(),fine=new Map(),heights,dx,dz
export async function loadWorld(){
 let b=await unzip(data.depth),v=new DataView(b.buffer),n=v.getInt32(16,true)
 dx=v.getInt32(4,true);dz=v.getInt32(8,true)
 for(let i=0;i<n;i++)grid.set(v.getInt16(20+i*4,true)+4096*v.getInt16(22+i*4,true),new Uint8Array(b.buffer,20+n*4+i*4225,4225))
 heights=unpack(await unzip(data.relief),1585,1969,8)
 await Promise.all(Object.entries(data.tiles).map(async ([name,s])=>fine.set(name,unpack(await unzip(s),257,257,12))))
}
export function height(x,z){
 let u=(x+414720)/120,v=(z+614400)/120,i=Math.floor(u/256),j=Math.floor(v/256)
 let tile=fine.get(i+'_'+j),w=tile?257:1585,field=tile||heights
 u=tile?u-i*256:clamp(u/4,0,1583.99);v=tile?v-j*256:clamp(v/4,0,1967.99)
 let k=Math.floor(v)*w+Math.floor(u),a=u%1,b=v%1
 return ((field[k]*(1-a)+field[k+1]*a)*(1-b)+(field[k+w]*(1-a)+field[k+w+1]*a)*b)*.1
}
export function bottom(x,z){
 if(land(x,z)||outside(x,z))return 0
 let a=Math.floor((x-dx)/120),b=Math.floor((z-dz)/120),v=grid.get((a>>6)+4096*(b>>6))?.[(a%64)+65*(b%64)]??12
 return v<12?v:Math.max(3,Math.floor(-height(x,z)))
}
export function water(pos,min=12){
 if(bottom(pos.x,pos.z)>=min)return pos
 for(let r=120;r<33000;r*=1.35)for(let a=0;a<360;a+=15){
 let q=move(pos,a,r);if(bottom(q.x,q.z)>=min)return q
 }
 throw Error('No water nearby')
}

// Constrain the coarse soundings with a continuous shelf along charted shore.
export function sounding(x,z){
 let depth=bottom(x,z)
 if(!depth)return 0
 let best=200**2
 for(let k=Math.floor((z-200)/160);k<=Math.floor((z+200)/160);k++){
 const r=rows.get(k)
 if(!r)continue
 for(let i=0;i<r.length;i+=4){
 const a=r[i],b=r[i+1],u=r[i+2],v=r[i+3]
 if(x<Math.min(a,u)-200||x>Math.max(a,u)+200)continue
 const dx=u-a,dz=v-b,t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz),0,1)
 best=Math.min(best,(x-a-dx*t)**2+(z-b-dz*t)**2)
 }
 }
 return best===40000?depth:Math.min(depth,Math.sqrt(best)*.09)
}
// Match the 72 m hull in vessel.ts, including the keel below the waterline.
export const draft=5.56
export function underHull(pos,heading){
 let low=Infinity
 for(const d of [-36,-18,0,18,36]){
 const q=move(pos,heading,d)
 low=Math.min(low,sounding(q.x,q.z))
 }
 return low
}
