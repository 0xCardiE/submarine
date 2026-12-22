const assert=require('node:assert/strict')
global.Path2D=class{moveTo(){}lineTo(){}closePath(){}}
const api={}
const src=require('esbuild').buildSync({stdin:{contents:"export * from './breakage';export {shipModel} from './fleet';export {propulsion} from './propulsion';export {Vector3,Raycaster,Box3} from 'three'",resolveDir:process.cwd()},bundle:true,platform:'node',write:false})
new Function('module',src.outputFiles[0].text)(api)
const {shipModel,propulsion,plan,fracture,Raycaster,Vector3,Box3}=api.exports
for(let type=0;type<10;type++){
 const mesh=shipModel(type),{sections,ids,geometry}=plan(type)
 const pivot=type===2||type===3||type>=6?71:73
 const {position:p,rudder}=geometry.attributes
 const ray=new Raycaster(new Vector3(pivot,4.35,-15),new Vector3(0,0,1))
 const hits=ray.intersectObject(mesh,false)
 for(const kind of ['plate','sternframe'])assert(hits.some(h=>sections[ids[h.faceIndex]].kind===kind),type+' missing '+kind)
 const parts=sections.filter(v=>v.kind==='rudder')
 const shaft=sections.find(v=>v.kind==='sternframe'&&v.size.y>10)
 assert(shaft&&parts.length===7)
 const blade=parts[0].bounds
 assert(shaft.bounds.intersectsBox(blade))
 const propellers=new Box3().setFromObject(propulsion(type).group)
 let gap=Infinity
 for(let k=-11;k<=11;k++){
 const angle=k*.05
 for(const part of parts)for(const [a,b] of part.runs)for(let j=a;j<b;j++){
 assert.equal(rudder.getX(j),1)
 const x=pivot+(p.getX(j)-pivot)*Math.cos(angle)-p.getZ(j)*Math.sin(angle)
 gap=Math.min(gap,x-propellers.max.x)
 }
 }
 assert(gap>0,'propeller interference '+type)
 const s={type}
 fracture(s,{x:pivot,y:-4,z:0,r:3,time:2,side:1})
 const broken=s.breakage[0].ids
 assert(parts.every(v=>broken.includes(v.id))&&!broken.includes(shaft.id))
 console.log(type,'embedded stock, 23 angles, minimum axial gap',gap.toFixed(3))
}
