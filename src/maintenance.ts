// Careers track a separate repair queue for each available command. Time in
// another boat counts as yard time, including the days spent on patrol.
export function bookYard(p){
 const loss=Math.max(0,100-p.hull)
 const days=Math.ceil(loss/9+Math.max(0,p.wear||0)*3)
 const queue=p.yards??={}
 delete queue[p.model]
 if(days>0)queue[p.model]={at:p.time,days,loss,wear:p.wear||0}
}
export function readiness(p,model,leave){
 const job=p.yards?.[model]
 const remain=job?Math.max(0,job.days-Math.floor((p.time-job.at)/86400)-leave):0
 const fraction=remain/job?.days||0
 // Temporary plates make a boat seaworthy but do not replace yard repairs.
 return {remain,hull:100-Math.round(Math.min(35,(job?.loss||0)*fraction)),wear:(job?.wear||0)*fraction}
}
export function turnAround(p,prev){
 p.yards={...prev.yards}
 const status=readiness(p,p.model,0)
 if(!status.remain)return
 p.hull=Math.min(p.hull,status.hull)
 p.wear=Math.max(p.wear,status.wear)
 p.events.unshift('Temporary plates · Hull '+p.hull+'% · machinery wear '+Math.round(p.wear*100)+'%')
}
export function seal(p,dt,record){
 if(!p.patch)return
 if(p.party!==p.patch.room||p.fire>=0||p.leaks[p.party]>.01||p.flood[p.party]>2)return
 p.patch.left-=dt
 if(p.patch.left<=0){
 p.hull=Math.min(95,p.hull+6)
 p.wear=Math.max(0,p.wear-.08)
 record('Temporary plate fitted · hull '+Math.round(p.hull)+'%')
 p.patch=null
 }
}
