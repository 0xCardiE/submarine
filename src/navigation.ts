import {dist,az,move,sounding,draft,delta,clamp} from './world'

// Trace a full 72 m hull along the leg, including overhang at both ends.
export function passable(a,b,depth,margin=.32){
 const d=dist(a,b),course=az(a,b)
 const min=draft+depth+margin
 const start=move(a,course,-36),end=move(b,course,36)
 const n=Math.ceil((d+72)/14)
 for(let i=0;i<=n;i++){
 const u=i/n
 if(sounding(start.x+(end.x-start.x)*u,start.z+(end.z-start.z)*u)<min)return false
 }
 return true
}
function push(heap,node){
 let i=heap.length
 while(i){
 const parent=(i-1)>>1
 if(heap[parent].cost<=node.cost)break
 heap[i]=heap[parent];i=parent
 }
 heap[i]=node
}
function pop(heap){
 const first=heap[0],last=heap.pop()
 if(heap.length){
 let i=0
 while(i*2+1<heap.length){
 let child=i*2+1
 if(child+1<heap.length&&heap[child+1].cost<heap[child].cost)child++
 if(heap[child].cost>=last.cost)break
 heap[i]=heap[child];i=child
 }
 heap[i]=last
 }
 return first
}
// Weighted A* with smaller steps close to either harbour. Cache soundings
// within this search. Recheck all chosen legs at full resolution.
export function plan(a,b,depth){
 const room=Math.min(sounding(a.x,a.z),sounding(b.x,b.z))-draft-depth
 if(room<.32)return null
 const margin=Math.min(2.8,room)
 return search(a,b,depth,margin) || (margin>.32?search(a,b,depth,.32):null)
}
function search(a,b,depth,margin){
 if(passable(a,b,depth,margin))return [b]
 const spacing=120,seen=new Map(),heap=[],water=new Map()
 const level=draft+depth+margin+.5
 function clear(x,z){
 const key=x*1000000+z
 if(!water.has(key))water.set(key,sounding(x,z)>=level)
 return water.get(key)
 }
 function edge(q,dx,dz,step){
 for(let j=step;j>0;j-=60)if(!clear(q.x+j*dx,q.z+j*dz))return false
 return true
 }
 const root={x:a.x,z:a.z,g:0,cost:0,key:0,prev:null}
 push(heap,root)
 const closed=new Set();let scans=0
 while(heap.length&&scans++<30000){
 const q=pop(heap)
 if(closed.has(q.key)||q!==root&&seen.get(q.key)!==q)continue
 closed.add(q.key)
 const remaining=dist(q,b)
 const gap=Math.min(dist(a,q),remaining)
 const step=spacing*2**Math.min(6,Math.floor(Math.log2(1+gap/900)))
 if(q!==root&&remaining<Math.max(step*9,1600)&&passable(q,b,depth,margin)){
 const chain=[b]
 for(let v=q;v.prev;v=v.prev)chain.push({x:v.x,z:v.z,auto:true})
 chain.reverse()
 const path=[]
 let origin=a
 for(let i=0;i<chain.length;){
 let j=chain.length-1
 while(j>=i&&!passable(origin,chain[j],depth,margin))j--
 if(j<i)return null
 origin=chain[j];path.push(origin);i=j+1
 }
 return path
 }
 for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){
 if(!dx&&!dz)continue
 const x=a.x+(Math.round((q.x-a.x)/step)+dx)*step
 const z=a.z+(Math.round((q.z-a.z)/step)+dz)*step
 const key=Math.round((x-a.x)/spacing)*32768+Math.round((z-a.z)/spacing)
 const g=q.g+Math.hypot(x-q.x,z-q.z)
 if(!key||closed.has(key)||seen.get(key)?.g<=g||!edge(q,(x-q.x)/step,(z-q.z)/step,step))continue
 const node={x,z,key,g,cost:g+1.45*Math.hypot(x-b.x,z-b.z),prev:q}
 seen.set(key,node);push(heap,node)
 }
 }
 return null
}
export function autoSpeed(p,maximum){
 const error=Math.abs(delta(p.course-p.heading))
 if(error>8)return 0
 const distance=dist(p,p.way)
 // Slow enough to settle at a bend before swinging the bow onto the next leg.
 const cap=Math.sqrt(Math.max(1,distance-5)*1.15)
 return Math.min(maximum,cap)*clamp(1-error/10,.18,1)
}
