const assert=require('node:assert/strict')
global.Path2D=class{moveTo(){}lineTo(){}closePath(){}}
const api={}
const src=require('esbuild').buildSync({entryPoints:['spill.ts'],bundle:true,platform:'node',write:false})
new Function('module',src.outputFiles[0].text)(api)
const {leakOil,lightOil,advanceOil,radius}=api.exports
const p={time:2},a={type:0,i:0},b={type:1,i:1}
const m={x:10,y:2,r:3}
assert.equal(leakOil(p,a,{...m,x:-41},0,0),undefined)
assert.equal(leakOil(p,a,{...m,y:21},0,0),undefined)
const small=leakOil(p,a,m,0,0),big=leakOil(p,b,{...m,x:-50},65,0)
assert.ok(!small.lit&&!big.lit&&big.limit>small.limit)
p.time=70
assert.ok(radius(big,70)>radius(big,2))
assert.ok(!lightOil(p,{x:45,z:97}))
assert.ok(lightOil(p,{x:65,z:0}))
assert.equal(big.lit,70)
assert.ok(!lightOil(p,{x:65,z:0}))
p.time=90;advanceOil(p);assert.equal(small.lit,90)
p.time=210;advanceOil(p);assert.equal(p.slicks.length,0)
b.burning=true;assert.equal(leakOil(p,b,m,2,2).lit,210)
console.log('PASS fuel location, tanker spill, direct ignition, near miss, spread and burnout')
