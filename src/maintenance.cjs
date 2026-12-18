const assert=require('node:assert/strict')
const mod={}
const code=require('esbuild').buildSync({entryPoints:['maintenance.ts'],platform:'node',bundle:true,write:false})
new Function('module',code.outputFiles[0].text)(mod)
const {seal,bookYard,readiness,turnAround}=mod.exports
const p={hull:50,wear:.5,time:110,party:2,patch:{room:2,left:35},leaks:[0,0,.2],fire:-1,flood:[0,0,4],model:1}
seal(p,90,()=>{});assert.equal(p.patch.left,35)
p.leaks[2]=0;p.flood[2]=0;seal(p,12,()=>{});assert.equal(p.patch.left,23)
const restored=JSON.parse(JSON.stringify(p))
seal(restored,23,()=>{});assert.equal(restored.hull,56);assert.equal(restored.patch,null)
bookYard(restored)
assert.equal(readiness(restored,1,1).remain,6)
assert.equal(readiness(restored,2,1).hull,100)
const next={hull:100,wear:0,model:1,time:86400+110,events:[]}
turnAround(next,restored);assert.equal(next.hull,65)
assert.equal(readiness(next,1,6).hull,100)
console.log('PASS interrupted repairs, save, return, short turnaround, command change, full overhaul')
