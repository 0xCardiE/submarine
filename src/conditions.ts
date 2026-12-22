export const starts=[20400,43200,65700,82800]
const fronts=[0,.18,.61,1,.75,.19,.04,.48,.96,.53,.2,0]
export const initialFront=()=>Math.floor(Math.random()*fronts.length)
export function conditions(p){
 const phase=((p.time+p.start)%86400)/86400*Math.PI*2
 const sunHeight=-Math.cos(phase+.22)
 const day=Math.max(0,Math.min(1,(sunHeight+.15)*4.7))
 const hour=(p.time+p.start)%86400/3600
 const {shift,drift,fog:bank}=frontAt(p)
 const month=new Date(Date.UTC(1944,8,16)+((p.dayOffset||0)*86400+p.time+p.start)*1000).getUTCMonth()
 const winter=month<3||month>9
 const mist=Math.max(0,1-Math.abs(hour-6)/2)*Math.max(0,Math.sin(p.x*.00013+p.z*.00042+shift*2))
 const fog=Math.min(.91,bank+.69*mist)
 const f=((p.time/960+p.front+shift+drift*Math.min(1,p.time/1800))%fronts.length+fronts.length)%fronts.length,i=Math.floor(f),frac=f-i
 const k=Math.max(0,Math.min(1,(frac-.56)/.44))
 const storm=p.gale?.97:Math.min(1,(winter?1.23:1)*(fronts[i]+(fronts[(i+1)%fronts.length]-fronts[i])*k*k*(3-2*k)))
 const rain=Math.max(0,(storm-.3)/.7)
 return {fog,day,storm,rain,phase,sunHeight,period:hour<4.8||hour>=18.9?'Night':hour<7?'Dawn':hour<17?'Day':'Dusk',bora:winter&&storm>.67,name:winter&&storm>.67?'Bora':storm>.79?'Heavy seas':storm>.3?'Rain':fog>.32?'Fog':storm>.12?'Cloudy':'Fair'}
}
export function heave(t,storm){return .0015*Math.sin(t*.58)+storm*storm*(.010*Math.sin(t*.78)+.004*Math.cos(t*1.05))}
export function frontAt(p){
 // Travelling bands share a clock across the entire chart.
 const hour=(p.time+p.start)/3600
 const dx=(p.x-(p.climateX??p.x))/84000, dz=(p.z-(p.climateZ??p.z))/118000
 const shift=dx+dz
 const drift=.45*Math.sin(hour*.36+dz*2.7)+.39*Math.cos(hour*.82+dx*3.1)
 return {shift,drift,fog:Math.max(0,Math.sin(hour*.47+shift+2.17)*.72+.26*Math.cos(hour*.18-dx)-.31)*1.25}
}

// Effective recognition ranges for a large surface ship and a surfaced boat.
export function visibility(w){
 const clear=(1-.63*w.fog)*(1-.45*w.rain)*(.56+.44*w.day)
 return {ship:Math.max(500,6000*clear),boat:Math.max(280,2400*clear)}
}
export function outlook(p){
 return [0,5,10,15,20,30].map(minutes=>{
 const w=conditions({...p,time:p.time+minutes*60})
 return {minutes,w,...visibility(w)}
 })
}
