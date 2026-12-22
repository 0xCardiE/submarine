const assert=require('node:assert/strict')
global.Path2D=class{moveTo(){}lineTo(){}closePath(){}}
const api={}
const code=require('esbuild').buildSync({stdin:{contents:"export * from './damage';export {hullPose} from './resting'",resolveDir:process.cwd()},bundle:true,platform:'node',write:false})
new Function('module',code.outputFiles[0].text)(api)
const {breachShip,controlDamage,hullPose}=api.exports
function test(x,side,r=5.7,y=0,seconds=12){
 const s={type:0,course:0,hp:10,maxHp:11,sunk:null,scars:[{x,y,r,time:0,side}]}
 breachShip(s,s.scars[0])
 for(let i=0;i<seconds*4;i++)controlDamage(s,(i+1)/4,.25)
 const c=s.control
 assert(c.cells.every(n=>n>=0))
 assert(Math.abs(c.water-c.cells.reduce((a,b)=>a+b))<1e-8)
 return {s,c,...hullPose(s,seconds,0)}
}
for(const side of [-1,1])for(const x of [-60,-30,0,30,60]){
 const q=test(x,side)
 assert(q.roll*side>0)
 if(x)assert(q.pitch*x<0)
 assert(q.c.cells.filter(n=>n>0).length>1)
 const saved=JSON.parse(JSON.stringify(q.s))
 for(const s of [q.s,saved])controlDamage(s,13,.25)
 assert.deepEqual(q.s.control,saved.control)
}
assert.equal(test(30,1,2,9).c.water,0)
assert.equal(test(30,-1,2,0,80).c.water,0)
console.log('PASS 10 breach locations, flow, save continuity, dry upper hit and pump recovery')
