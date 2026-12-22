// Port/starboard pairs from forepeak to steering flat. Water is measured
// against the ship's total reserve buoyancy. Leaks use a common orifice scale.
import {clamp} from './world'
const zeros=()=>Array(10).fill(0)
const bay=x=>clamp(Math.floor((x+75)/30),0,4)
function spaces(c,x){
 if(c.cells?.length===10&&c.holes?.length===10)return
 c.cells=zeros();c.holes=zeros()
 const i=2*bay(x)+Number(c.side>0)
 c.cells[i]=c.water;c.holes[i]=c.leak
}
export function admit(c,mark,rate){
 spaces(c,mark.x)
 c.holes[2*bay(mark.x)+Number(mark.side>0)]+=rate
}
// Pumps and patch crews share capacity across flooded spaces. Crossflow
// starts above a sill and accelerates when an adjacent bulkhead is damaged.
export function pump(s,c,dt,crew){
 spaces(c,s.scars?.at(-1)?.x??0)
 const w=c.cells,h=c.holes
 const engine=2*bay([10,51,14,10,47,8,4,8,5,10][s.type])
 const power=crew*(s.disabled?.62:s.engineDamage?.82:1)*(1-.45*clamp((w[engine]+w[engine+1])*3,0,1))
 const seal=Math.min(c.leak,.032*crew*dt)
 const remaining=c.leak>0?1-seal/c.leak:0
 let total=0
 for(let i=0;i<10;i++){
 h[i]*=remaining
 w[i]+=dt*.013*h[i]*(1+.25*Math.min(1,c.water))
 total+=w[i]
 }
 function flow(i,j,sill){
 const diff=w[i]-w[j]
 const transfer=Math.min(Math.abs(diff)*.5,Math.max(0,Math.max(w[i],w[j])-sill)*dt*.32)*Math.sign(diff)
 w[i]-=transfer;w[j]+=transfer
 }
 for(let i=0;i<10;i++){
 if(!(i%2))flow(i,i+1,.055)
 if(i<8)flow(i,i+2,h[i]+h[i+2]>.85?.055:.105)
 }
 const keep=total?Math.max(0,1-.009*power*dt/total):0
 let trim=0,list=0
 c.leak=0;c.water=0
 for(let i=0;i<10;i++){
 w[i]*=keep
 c.leak+=h[i];c.water+=w[i]
 trim+=w[i]*(2-(i>>1))*.5
 list+=w[i]*(i%2?1:-1)
 }
 c.water=Math.min(1,c.water)
 c.trim=trim;c.list=list
 if(Math.abs(list)>.005)c.side=Math.sign(list)
}
