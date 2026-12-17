const assert=require('node:assert/strict')
global.Path2D=class{moveTo(){}lineTo(){}closePath(){}}
const api={}
const src=require('esbuild').buildSync({stdin:{contents:"export * from './traffic';export * from './world';export * from './endurance';export * from './ships'",resolveDir:process.cwd()},bundle:true,platform:'node',write:false})
new Function('module',src.outputFiles[0].text)(api)
const {loadWorld,openCrossing,advanceTraffic,dist,delta,az,land,underHull,move,draft}=api.exports
loadWorld().then(()=>{
 for(let episode=0;episode<11;episode++){
 const count=[1,2,3,2,1,2,3,4,2,1,2][episode]
 const ships=Array.from({length:Math.min(4,count+1)},(_,i)=>({i,type:i===count?3:i,hp:2,sunk:null,convoy:0}))
 const p={episode,ships,mode:'battle',time:0}
 openCrossing(p)
 for(const s of ships){
 const c=api.exports.classes[s.type]
 assert(s.independent>=c.min*api.exports.knot&&s.independent<=c.max*api.exports.knot)
 }
 assert.equal(ships[0].pace,Math.min(...ships.map(s=>s.independent)))
 const first=ships[0],opening=delta(az(p,first)-p.heading)
 console.log(episode+1,p.crossing.route,opening.toFixed(1),Math.floor(underHull(p,p.heading)),Math.round(p.crossing.at))
 assert(underHull(p,p.heading)>draft+10)
 assert.equal(Math.sign(opening),p.crossing.side==='right to left'?1:-1)
 for(const s of ships){
 const range=dist(p,s)
 for(let j=0;j<range;j+=20){const q=move(p,az(p,s),j);assert(!land(q.x,q.z))}
 }
 const start={...first}
 for(let i=0;i<Math.ceil(p.crossing.at)+50;i++){
 p.time++;advanceTraffic(p,1,()=>{})
 if(!i)assert(dist(start,first)<=first.pace+.01)
 if(i===Math.floor(p.crossing.at))assert(dist(p.crossing,first)<=first.pace+.01)
 for(const s of ships)assert(!land(s.x,s.z))
 }
 assert(opening*delta(az(p,first)-p.heading)<0)
 }
 const {fleet,discharge,inspectionRun,sector,portNotice,populate}=api.exports
 for(const b of fleet){
   assert(discharge(b,b.sub)>4*discharge(b,b.sub/2))
   for(let zone=0;zone<6;zone++){
     const a=sector(zone)
     const p={zone,mode:'career',time:0,start:20400,assignment:{},...a.base,ships:[0,3].map((type,i)=>({type,i,convoy:0,sunk:null,hp:2}))}
     inspectionRun(p,b.sub)
     p.time=p.assignment.eta
     advanceTraffic(p,p.time,()=>{})
     assert(dist(p.ships[0],a.objective)<.1)
   }
 }
 const traffic={zone:0,mode:'career',time:0,start:20400,...sector(0).base,ships:[]}
 populate(traffic)
 assert.match(portNotice(traffic),/Convoy .* (due|sailing) \d\d:\d\d/)
 console.log('18 career rendezvous and service report passed')
})
