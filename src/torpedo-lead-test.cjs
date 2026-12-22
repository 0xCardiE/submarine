// Fires on every authored crossing with the game's own launch, noise, traffic
// and hull code. Checks that lead matters and that a good shot is worth taking.
const assert=require('node:assert/strict')
global.Path2D=class{moveTo(){}lineTo(){}closePath(){}}
const api={}
new Function('module',require('esbuild').buildSync({stdin:{contents:"export * from './world';export * from './traffic';export * from './encounter';export * from './torpedo';export {contactSense} from './lookout'",resolveDir:process.cwd()},bundle:true,platform:'node',write:false}).outputFiles[0].text)(api)
const {loadWorld,advanceTraffic,openCrossing,alarm,az,dist,delta,outfit,play,sweep,intercept,contactSense,pressure,runTime,settings,firstWatch,populate}=api.exports
const noop=()=>{},counts=[1,2,3,2,1,2,3,3,2,1,2,2,2,1]
function scenario(episode,difficulty){
 const p={mode:'battle',difficulty,episode,depth:8,start:43200,time:30,front:0,fire:-1,speed:0,runs:[],escort:0,guard:-1,
 ships:[...Array(counts[episode]).fill(0),3].map((type,i)=>({i,type,sunk:null,convoy:0,hp:2}))}
 openCrossing(p);p.ships.forEach(outfit)
 return p
}
const step=p=>{const prior=new Map(p.ships.map(s=>[s,{x:s.x,z:s.z,course:s.course}]));p.time+=.25;advanceTraffic(p,.25,noop);if(p.escort)pressure(p,.25);return prior}
const aim=(p,s)=>intercept({bearing:az(p,s),range:dist(p,s),course:s.course,speed:Math.abs(s.lastDrive??s.pace)/.51444,fast:true})
function launch(p){
 const shot=play(p,false,1);p.runs.push(shot)
 p.launchUntil=p.time+4
 const heard=p.ships.find(a=>(a.type===3||a.type===9)&&a.sunk===null&&contactSense(p,a)?.kind==='Launch noise')
 if(heard)alarm(p,heard,noop,{x:p.x,z:p.z})
 return {shot,heard:!!heard}
}
function fly(p,shot){
 while(p.time<shot.when){const prior=step(p),hit=sweep(shot,p,.25,prior);if(hit)return hit.ship?.i??null}
 return null
}
function shoot(episode,difficulty,lead){
 const p=scenario(episode,difficulty),s=p.ships[0]
 let last=null
 for(let n=0;n<2400;n++){
 step(p)
 const off=delta((lead?aim(p,s).angle:az(p,s))-p.heading)
 if(last!==null&&Math.sign(off)!==Math.sign(last)&&Math.abs(off)<20){
 const range=dist(p,s),{shot,heard}=launch(p)
 return {hit:fly(p,shot)!==null,heard,range}
 }
 last=off
 }
 return {none:true}
}
loadWorld().then(()=>{
 const table=[]
 for(const difficulty of [0,1,2,3]){
 const led=[],flat=[]
 for(let e=0;e<14;e++){led.push(shoot(e,difficulty,true));flat.push(shoot(e,difficulty,false))}
 const n=(a,k)=>a.filter(v=>v[k]).length
 table.push({difficulty,led:n(led,'hit'),unled:n(flat,'hit'),heard:n(led,'heard'),none:n(led,'none'),missed:led.map((v,i)=>v.hit?'':i+'@'+Math.round(v.range)).filter(Boolean).join(' ')})
 }
 console.table(table)
 console.log('fast',Math.round(runTime()),'s over',settings.fast.reach,'m')
 if(!process.env.TUNE)for(const r of table){assert(r.led>=[13,11,9,7][r.difficulty],'A well led shot must usually pay off');assert(r.unled<=r.led-3,'Lead must matter')}
 // The first watch must be winnable from the opening seconds.
 for(let zone=0;zone<6;zone++)for(const patrol of [1,2])for(const wait of [4,8,12]){
 const p={zone,patrol,assignment:{},mode:'career',dayOffset:-1500,start:20400,time:(patrol-1)*86400,depth:8,fire:-1,speed:0,runs:[],difficulty:1,ships:[0,1].map(i=>({i,hp:2,sunk:null}))}
 populate(p);if(patrol===2)p.ships.push({i:p.ships.length,type:3,convoy:0,sunk:null,hp:2})
 firstWatch(p);p.ships.forEach(outfit)
 for(let t=0;t<wait;t+=.25)step(p)
 const {shot,heard}=launch(p),hit=fly(p,shot)
 if(process.env.TUNE)console.log({zone,patrol,wait,hit,heard})
 else assert.equal(hit,0,'Opening '+[zone,patrol,wait])
 }
 console.log('PASS crossings and opening watches')
})
