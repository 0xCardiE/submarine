const assert=require('node:assert/strict')
global.Path2D=class{moveTo(){}lineTo(){}closePath(){}}
const mod={}
new Function('module',require('esbuild').buildSync({stdin:{contents:"export * from './fleet';export * from './breakage'",resolveDir:process.cwd()},bundle:true,platform:'node',write:false}).outputFiles[0].text)(mod)
const {shipModel,layouts,fracture,damagedMesh,distantHull,hullWidth}=mod.exports
const geo=shipModel(6).geometry,xyz=geo.attributes.position,{sections}=layouts.get(6)
const faces=xyz.count/3
assert(xyz.array.every(Number.isFinite)&&geo.attributes.normal.array.every(Number.isFinite))
assert(faces>90000&&faces<140000,'triangles '+faces)
assert(distantHull(6).index.count/3<faces*.75)
const count=kind=>sections.filter(s=>s.kind===kind).length
assert.equal(count('airframe'),13);assert.equal(count('battery'),25)
// The flight deck stays clear of the hull fittings beneath it.
for(const s of sections)if(s.name.startsWith('flag'))assert(s.center.z<-10)
// The forward hangar steps in with the bow and stands on the hull.
const fore=sections.find(s=>s.name==='house -52 9')
assert(fore.bounds.max.z<=hullWidth(6,-57)&&fore.bounds.min.z>=-hullWidth(6,-57))
// One torpedo leaves the far bays standing, and nothing hangs over the wreck.
const ship={type:6},time=10
const kinds=fracture(ship,{x:-20,y:3,z:9,side:1,r:7,time})
assert(kinds.includes('airframe')&&kinds.includes('mast'))
const broken=new Set(ship.breakage[0].ids)
for(const name of ['house 59.25 15','house -60.75 15','airframe -59 4.2'])assert(!broken.has(sections.find(s=>s.name===name).id),name)
const after=damagedMesh({},ship,time+8).attributes.position
assert(after.array.every(Number.isFinite))
const mast=sections.find(s=>s.name==='mast -5');let low=99
for(const [a,b] of mast.runs)for(let j=a;j<b;j++)low=Math.min(low,after.getY(j))
assert(low<14,'mast hangs at '+low)
console.log('PASS detailed carrier · '+faces+' triangles · '+sections.length+' breakable parts')
