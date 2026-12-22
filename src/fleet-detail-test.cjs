const assert=require('node:assert/strict')
global.Path2D=class{moveTo(){}lineTo(){}closePath(){}}
const mod={}
new Function('module',require('esbuild').buildSync({stdin:{contents:"export * from './fleet';export * from './breakage';export {vessel} from './vessel'",resolveDir:process.cwd()},bundle:true,platform:'node',write:false}).outputFiles[0].text)(mod)
const {shipModel,layouts,fracture,damagedMesh,distantHull,refit,hullRevision,vessel}=mod.exports
const low=(geometry,s)=>{let y=99;for(const [a,b] of s.runs)for(let j=a;j<b;j++)y=Math.min(y,geometry.getY(j));return y}
// Guns per class, by section name. Merchants keep their holds and derricks.
const mounts={3:[-52,58],8:[-49,-34,34,49],9:[-52,-37,46,58]},hatches={0:4,4:2,5:5}
for(const type of [0,1,2,3,4,5,8,9]){
 const geo=shipModel(type).geometry,xyz=geo.attributes.position,{sections}=layouts.get(type),faces=xyz.count/3
 assert(xyz.array.every(Number.isFinite)&&geo.attributes.normal.array.every(Number.isFinite))
 assert(faces>50000&&faces<150000,type+' triangles '+faces)
 assert(distantHull(type).index.count/3<faces*.8)
 for(const x of mounts[type]||[]){
 const s=sections.find(s=>s.name==='mount '+x),tags=geo.attributes.mount;assert(s,type+' mount '+x)
 for(const [a,b] of s.runs)for(let j=a;j<b;j++)assert.equal(tags.getX(j),x)
 assert(Math.abs(s.center.z)<.2)
 }
 if(hatches[type])assert.equal(sections.filter(s=>s.kind==='hatch').length,hatches[type])
 // A mast that falls takes its radio wires, and nothing tall stays hanging.
 for(const v of sections.filter(s=>s.kind==='mast'||s.kind==='funnel')){
 const ship={type},time=10,x=Number(v.name.split(' ')[1])
 fracture(ship,{x,y:3,z:9,side:1,r:7,time})
 const ids=new Set(ship.breakage[0].ids),after=damagedMesh({},ship,time+8).attributes.position
 assert(after.array.every(Number.isFinite))
 if(!ids.has(v.id))continue
 const houses=[...ids].map(i=>sections[i]).filter(q=>q.kind==='house'&&q.bounds.min.x<=x&&q.bounds.max.x>=x)
 assert(low(after,v)<Math.max(...[13,...houses.map(q=>q.bounds.min.y+4)]),type+' '+v.name+' hangs at '+low(after,v))
 if(v.kind==='mast')for(const q of sections)if(q.kind==='aerial'&&q.name.split(' ').slice(1,3).some(a=>Math.abs(a-x)<1.6))assert(ids.has(q.id),type+' wire '+q.name)
 }
 console.log(type,faces,'triangles',sections.length,'parts')
}
// An older save replays its hits against the present parts.
const mark={x:-9,y:3,z:9,side:1,r:7,time:5}
const fresh={type:0,i:0};fracture(fresh,mark)
const old={ships:[{type:0,i:0,sunk:9,scars:[{...mark,anchor:[1,1,0,0]}],fires:[{x:0,y:9,anchor:[4,1,0,0]}],breakage:[{ids:[99999,3],time:5,side:1,rim:[2],origin:[-9,3,9],radius:7}]},{type:3,i:1}],wrecks:[{type:0,time:9,breakage:[{ids:[7],time:5}]},{type:2,time:3,breakage:[{ids:[7],time:5}]}]}
refit(old)
assert.deepEqual(old.ships[0].breakage,fresh.breakage);assert.equal(old.ships[0].scars[0].anchor,undefined);assert.equal(old.ships[0].fires[0].anchor,undefined)
assert.equal(old.wrecks[0].breakage,old.ships[0].breakage);assert.equal(old.wrecks[1].breakage,undefined);assert.equal(old.hulls,hullRevision);assert.equal(old.ships[1].breakage,undefined)
// The three boats differ and stay below the bridge watch's line of sight.
const boat=vessel(),counts=[0,1,2].map(m=>{
 boat.outfit(m);const p=boat.body.geometry.attributes.position
 assert(p.array.every(Number.isFinite))
 for(let j=0;j<p.count;j++)if(p.getZ(j)<-3&&p.getZ(j)>-8)assert(p.getY(j)<7.05,'blocked bridge view '+p.getY(j))
 return p.count/3
})
assert.equal(new Set(counts).size,3)
console.log('PASS detailed fleet · submarines',counts.join(' / '))
