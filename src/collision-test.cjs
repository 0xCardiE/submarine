const assert=require('node:assert/strict')
global.Path2D=class{moveTo(){}lineTo(){}closePath(){}}
const api={}
const src=require('esbuild').buildSync({stdin:{contents:"export * from './collision';export {loadWorld} from './world';export {sizeOf} from './fleet'",resolveDir:process.cwd()},bundle:true,platform:'node',write:false})
new Function('module',src.outputFiles[0].text)(api)
const {shape,overlap,contact,damage,loadWorld,sizeOf}=api.exports
loadWorld().then(()=>{
 const base={x:-83130,z:14200}
 for(let type=0;type<6;type++){
 const s={...base,type,course:90,sunk:null,seed:1}
 const p={...base,depth:0,heading:0,time:10}
 const parts=shape(s,p.time)
 assert.ok(overlap(p,s,parts))
 const limit=7*sizeOf[type]+6.8
 assert.ok(overlap({...p,depth:limit-.1},s,parts))
 assert.ok(!overlap({...p,depth:limit+.1},s,parts))
 for(const course of Array.from({length:36},(_,j)=>j*10)){
 s.course=course
 let strike
 for(let d=145;d>0&&!strike;d-=6){
 strike=contact({...p,z:p.z-d+6},s,{...p,z:p.z-d},s,.25)
 }
 assert.ok(strike?.out)
 assert.ok(!overlap(strike.out,s,shape(s,p.time)))
 }
 }
 const merchant={...base,type:0,course:0,sunk:null}
 let scrape
 for(let off=17;off>7&&!scrape;off-=.15){
 const q={...base,x:base.x+off,heading:0,depth:0,time:10}
 scrape=contact(q,merchant,{...q,x:q.x+.15,z:q.z-2},merchant,.25)
 }
 assert(scrape?.slide>.7&&scrape.out&&!overlap(scrape.out,merchant,shape(merchant,10)))
 const s={...base,type:1,course:90,sunk:0,duration:100,seed:2,blast:true,blastAt:1,split:true}
 assert.ok(shape({...s,blastAt:undefined},40).every(part=>part.inverse.elements.every(Number.isFinite)))
 const p={...base,heading:0,depth:22}
 for(const time of [40,75,100]){
 const parts=shape(s,time)
 assert.equal(parts.length,2)
 assert.ok(!overlap(p,s,parts))
 for(const part of parts){
 const m=part.inverse.clone().invert().elements
 const x=part.side*32
 const q={...p,x:p.x+m[12]+x*m[0],z:p.z-m[14]-x*m[2],depth:-m[13]-x*m[1]}
 assert.equal(overlap(q,s,parts)?.side,part.side)
 }
 }
 assert.deepEqual(damage(.3,0),{sub:0,ship:0})
 assert.ok(damage(7,0).ship>=1&&damage(7,0).sub>0)
 console.log('Six classes, 216 crossings, tower clearance, split hull descent and seabed contact passed')
})
