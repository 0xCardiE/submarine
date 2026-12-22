const assert=require('node:assert/strict')
global.Path2D=class{moveTo(){}lineTo(){}closePath(){}}
const api={}
const src=require('esbuild').buildSync({stdin:{contents:"export * from './watchdesk';export * from './spill';export {loadWorld,dist} from './world';export {fleet} from './endurance'",resolveDir:process.cwd()},bundle:true,format:'cjs',write:false})
new Function('module',src.outputFiles[0].text)(api)
const {loadWorld,dist,advanceOil,lightOil,logReports,passagePlan,fleet}=api.exports
loadWorld().then(()=>{
 const p={x:0,z:-50000,time:0,front:1,start:43200,dive:8,air:100,battery:100,fuel:100,fire:-1,ships:[],way:{x:2000,z:-50000},route:[{x:5000,z:-50000}],difficulty:2,reports:[]}
 const run=v=>passagePlan(p,fleet[1],v).at(-1)
 const full=run(17),quiet=run(3)
 assert.equal(full.knots,9)
 assert(full.hours<quiet.hours&&full.battery<quiet.battery&&full.room>0)
 const s={x:0,z:-47000,i:1}
 const record=()=>logReports(p,[{s,signal:.8}],()=> 'Trader')
 record()
 const q=p.reports[0]
 p.time=20;s.z-=2200;record()
 assert.equal(p.reports[0].trend,'closing')
 assert.equal(p.reports[0].previous.x,q.x)
 logReports(p,[],()=>null);assert.equal(p.reports.length,1)
 p.time=1000;logReports(p,[],()=>null);assert.equal(p.reports.length,0)
 const sea={time:350,slicks:[{x:-83156,z:14200,time:345,limit:48},{x:-83107,z:14205,time:349,limit:43}]}
 const initial={...sea.slicks[0]}
 for(;sea.time<=402;sea.time+=.5){
 advanceOil(sea)
 if(sea.time===362)assert(lightOil(sea,sea.slicks[0]))
 }
 assert(sea.slicks[1].lit>362&&dist(initial,sea.slicks[0])>1)
 const copy=JSON.parse(JSON.stringify(sea))
 sea.time=copy.time=405;advanceOil(sea);advanceOil(copy)
 assert.deepEqual(sea,copy)
 console.log('PASS route energy, report history and expiry, ignition, drift and save continuity')
})
