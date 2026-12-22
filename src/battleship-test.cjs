const assert=require('node:assert/strict')
global.Path2D=class{moveTo(){}lineTo(){}closePath(){}}
const mod={}
new Function('module',require('esbuild').buildSync({stdin:{contents:"export * from './fleet';export * from './breakage'",resolveDir:process.cwd()},bundle:true,platform:'node',write:false}).outputFiles[0].text)(mod)
const {shipModel,layouts,fracture,damagedMesh,distantHull}=mod.exports
const geo=shipModel(7).geometry,xyz=geo.attributes.position,{sections}=layouts.get(7),faces=xyz.count/3
assert(xyz.array.every(Number.isFinite)&&geo.attributes.normal.array.every(Number.isFinite))
assert(faces>80000&&faces<130000,'triangles '+faces)
assert(distantHull(7).index.count/3<faces*.75)
const named=name=>sections.find(s=>s.name===name)
assert.equal(sections.filter(s=>s.kind==='turret').length,12)
// Each main turret turns as one piece and stays clear of the next through its arc.
for(const x of [-49,-34,34,49]){
 const s=named('mount '+x),tags=geo.attributes.mount
 for(const [a,b] of s.runs)for(let j=a;j<b;j++)assert.equal(tags.getX(j),x)
 assert(s.size.x>20&&Math.abs(s.center.z)<.1)
}
const reach=(name,x,low,high)=>{let r=0;for(const [a,b] of named(name).runs)for(let j=a;j<b;j++)if(xyz.getY(j)>low&&xyz.getY(j)<high)r=Math.max(r,Math.hypot(xyz.getX(j)-x,xyz.getZ(j)));return r}
for(const side of [-1,1])assert(named('mount '+34*side).bounds.min.y<9)
const roof=named('mount -49').bounds.max.y
assert(reach('mount -34',-34,16.4,roof)<30&&roof<17.2,'lower roof '+roof)
// Hits collapse what they undermine, and nothing hangs above the wreck.
const lowest=(geometry,s)=>{let y=99;for(const [a,b] of s.runs)for(let j=a;j<b;j++)y=Math.min(y,geometry.getY(j));return y}
for(const [x,name,limit] of [[-12,'mast -9',12],[22,'mast 21',12],[4,'funnel 8',11]]){
 const ship={type:7},time=10
 fracture(ship,{x,y:3,z:9,side:1,r:7,time})
 const after=damagedMesh({},ship,time+8).attributes.position
 assert(after.array.every(Number.isFinite))
 assert(ship.breakage[0].ids.includes(named(name).id),name+' stands')
 assert(lowest(after,named(name))<limit,name+' hangs at '+lowest(after,named(name)))
 for(const far of x<0?['mount 49','house 24 16']:['mount -49','house -16 23'])if(x!==4)assert(!ship.breakage[0].ids.includes(named(far).id),far)
}
console.log('PASS detailed battleship · '+faces+' triangles · '+sections.length+' breakable parts')
