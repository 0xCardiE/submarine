const assert=require('node:assert/strict')
global.Path2D=class{moveTo(){}lineTo(){}closePath(){}}
const src=require('esbuild').buildSync({stdin:{contents:"export * from './traffic';export * from './ships';export {land} from './world'",resolveDir:process.cwd()},bundle:true,platform:'node',write:false})
const api={};new Function('module',src.outputFiles[0].text)(api)
const {advanceTraffic,populate,land}=api.exports
let p={zone:0,depth:8,mode:'career',time:0,ships:[]}
populate(p)
const tags=p.ships.map(s=>s.name)
assert.equal(new Set(tags).size,72)
let stops=new Set,grounded=new Set
for(let j=1;j<=1440;j++){
 p.time+=60;advanceTraffic(p,60,()=>{})
 for(let s of p.ships){
 if(s.docked)stops.add(s.line)
 if(land(s.x,s.z))grounded.add(s.line)
 }
 if(j===720)p=JSON.parse(JSON.stringify(p))
}
assert.deepEqual(tags,p.ships.map(s=>s.name))
console.log('24 h, 72 ships, lines calling at port',stops.size,'lines with land samples',grounded)
assert.equal(grounded.size,0)
const {classes,knot}=api.exports
for(const s of p.ships){
 const c=classes[s.type]
 assert(s.independent>=c.min*knot&&s.independent<=c.max*knot)
 assert(s.pace<=s.independent)
}
for(const dayOffset of [-1500,0]){
 const patrol={mode:'career',time:0,start:20400,zone:1,dayOffset,patrol:1,ships:[{i:0,hp:2,sunk:null}]}
 populate(patrol)
 assert.equal(patrol.ships[0].type,dayOffset===0?5:4)
}
