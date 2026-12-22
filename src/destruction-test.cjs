const assert=require('node:assert/strict')
global.Path2D=class{moveTo(){}lineTo(){}closePath(){}}
const api={}
const src=require('esbuild').buildSync({stdin:{contents:"export * from './breakage';export * from './gunner';export {deckModel} from './deck';export {shellPoint} from './shell';export {Vector3,Mesh,MeshBasicMaterial,DoubleSide,Raycaster} from 'three'",resolveDir:process.cwd()},bundle:true,platform:'node',write:false})
new Function('module',src.outputFiles[0].text)(api)
const {plan,weaken,fracture,damagedMesh,lost,deckModel,elevation,barrelReach,muzzleHeight,shellPoint,Vector3,Mesh,MeshBasicMaterial,DoubleSide,Raycaster}=api.exports
const model=deckModel()
for(const arc of [0,20,50,80,100]){
 model.pose(0,arc,10)
 const m=model.tip.getWorldPosition(new Vector3())
 assert(Math.abs(m.y-muzzleHeight(arc))<.00001)
 assert(Math.abs(m.z+18+barrelReach(arc))<.00001)
 const to={x:180+arc*16.2,z:0},q={arc,from:{x:0,z:0},to}
 const dy=shellPoint(q,1e-6).y-shellPoint(q,0).y
 assert(Math.abs(dy/to.x*1e6-Math.tan(elevation(arc)))<.00001)
 assert.equal(shellPoint(q,1).y,0)
 console.log('elevation',arc,(elevation(arc)*180/Math.PI).toFixed(2),m.y.toFixed(2))
}
for(let type=0;type<10;type++){
 const {geometry,sections,ids}=plan(type)
 const s={type}
 // An edge fire must stay above the tapered deck, even from a legacy hit
 // recorded against the full beam. Check both sides at the bow and stern.
 for(const side of [-1,1])for(const end of [-1,1]){
 const root=api.exports.fireRoot(s,geometry,{x:74*end,y:12,z:side*10,side})
 const down=new Raycaster(new Vector3(root.x,root.y+1,root.z),new Vector3(0,-1,0))
 const deck=down.intersectObject(new Mesh(geometry,new MeshBasicMaterial({side:DoubleSide})),false)
 assert(deck.some(h=>Math.abs(h.point.y-root.y)<.25),'unsupported fire '+type)
 }
 const hot={type,fires:[{time:5,x:-25,y:5,z:7,side:1}]}
 assert(!weaken(hot,10))
 assert(weaken(hot,30))
 assert(!weaken(hot,31))
 const before=geometry.attributes.position.array.slice()
 const total=sections.reduce((n,v)=>n+v.runs.reduce((n,[a,b])=>n+b-a,0),0)
 assert.equal(total,before.length/3)
 assert.equal(ids.length,total/3)
 const stack=sections.find(v=>v.kind==='funnel')
 const {x,y}=stack.center
 const ray=new Raycaster(new Vector3(x,y,-65),new Vector3(0,0,1))
 const body=new Mesh(geometry,new MeshBasicMaterial({side:DoubleSide}))
 const hits=()=>ray.intersectObject(body,false).filter(v=>ids[v.faceIndex]===stack.id)
 assert(hits().length)
 fracture(s,{x,y,z:-2,r:3,time:2,side:-1},hits()[0].faceIndex)
 assert(lost(s,'funnel',x))
 body.geometry=damagedMesh(body,s,9)
 assert.equal(hits().length,0)
 assert.deepEqual(geometry.attributes.position.array,before)
 assert.equal(damagedMesh({}, {type},9),geometry)
 const replay=damagedMesh({},JSON.parse(JSON.stringify(s)),9)
 assert.deepEqual(body.geometry.attributes.position.array,replay.attributes.position.array)
 body.geometry=damagedMesh(body,s,1)
 assert(hits().length)
 const mast=sections.find(v=>v.kind==='mast')
 fracture(s,{...mast.center,r:3,time:10,side:1},mast.runs[0][0]/3)
 assert(lost(s,'mast'))
 const plate=sections.find(v=>v.kind==='plate'&&v.center.x>9&&v.center.x<12&&v.center.z<0&&v.center.y>4)
 const kinds=fracture(s,{...plate.center,r:3,side:-1,time:15})
 const site={...plate.center,side:-1,anchor:[plate.runs[0][0]/3,1,0,0]}
 const root=api.exports.fireRoot(s,geometry,site)
 assert.deepEqual(api.exports.fireRoot(s,damagedMesh(body,s,19),site),root)
 assert(kinds.includes('plate'))
 const actual=plate.center
 const hole=new Raycaster(new Vector3(actual.x,actual.y,-32),new Vector3(0,0,1))
 body.geometry=geometry
 const plating=()=>hole.intersectObject(body,false).some(v=>ids[v.faceIndex]===plate.id)
 assert(plating())
 const result=damagedMesh(body,s,20)
 body.geometry=result
 assert(!plating())
 assert(result.attributes.position.array.every(Number.isFinite))
 console.log(type,sections.length,'sections, removed or deformed:',s.breakage.flatMap(e=>e.ids).length)
}
