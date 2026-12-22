const assert=require('node:assert/strict')
global.Path2D=class{moveTo(){}lineTo(){}closePath(){}}
const api={}
const src=require('esbuild').buildSync({stdin:{contents:"export * from './lookout';export * from './conditions';export * from './passage';export {pressure} from './encounter';export {loadWorld,dist} from './world'",resolveDir:process.cwd()},bundle:true,format:'cjs',write:false})
new Function('module',src.outputFiles[0].text)(api)
const {trackBoat,visibility,conditions,outlook,pressure,loadWorld,passage,dist}=api.exports
loadWorld().then(()=>{
 const p={x:-83130,z:11970,time:0,front:1,start:43200,difficulty:2,heading:90,depth:24,speed:1,quiet:true,escort:120,guard:0,pulse:0,lock:1,lastSignal:{x:-83130,z:11970,time:0}}
 const g={type:3,x:p.x,z:p.z+360,sunk:null,i:0}
 p.ships=[g]
 for(const row of outlook(p))assert.equal(row.ship,visibility(conditions({...p,time:60*row.minutes})).ship)
 assert(visibility(conditions(p)).boat>visibility(conditions({...p,gale:true})).boat)
 for(let j=1;j<=40;j++){
 p.time=j*.25;p.x+=.12
 const aim=trackBoat(p,g,.25)
 assert(Number.isFinite(aim.x))
 }
 assert(p.searching&&p.lastSignal.time===0)
 g.z=p.z+180;pressure(p,.25);assert(!p.incoming)
 p.speed=10;p.quiet=false
 for(let j=0;j<10;j++){p.time+=.25;trackBoat(p,g,.25)}
 assert(!p.searching&&p.lastSignal.time===p.time)
 pressure(p,.25);assert.equal(p.incoming.kind,'Depth charge')
 console.log('PASS forecast, lost contact, withheld attack and reacquisition')
 for(const crossing of [false,true]){
 const run=passage(-83130,12370,crossing)
 let min=Infinity,held=false,off=0
 const [a,b]=run.ships
 for(let j=1;j<=660;j++){
 run.advance(j*.25)
 min=Math.min(min,dist(a,b));held||=b.hold>.8
 off=Math.max(off,Math.abs(a.offset?.z||0))
 }
 console.log({crossing,min,held,off,progress:a.progress,other:b.progress,end:a.offset})
 assert(min>100)
 assert(crossing?held&&b.progress<a.progress:off>50&&!a.offset)
 assert(a.lastDrive>4.9&&b.lastDrive>4.9)
 }
})
