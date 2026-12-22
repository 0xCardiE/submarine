const assert=require('node:assert/strict')
global.Path2D=class{moveTo(){}lineTo(){}closePath(){}}
const api={}
const src=require('esbuild').buildSync({stdin:{contents:"export * from './resting';export {loadWorld} from './world'; export {flooding} from './damage';export {shipModel,sizeOf} from './fleet';export {Vector3,Euler} from 'three'",resolveDir:process.cwd()},bundle:true,platform:'node',write:false})
new Function('module',src.outputFiles[0].text)(api)
const {loadWorld,bedField,landing,shipModel,sizeOf,flooding,Vector3,Euler}=api.exports
loadWorld().then(()=>{
 let frames=0,worst=100,cases=0
 for(let type=0;type<6;type++){
 const s={x:-83130,z:12210,type,course:90,seed:8,scars:[{x:-27,side:1}]}
 const bed=bedField(s.x,s.z),geo=shipModel(type).geometry.attributes.position
 const vertices=[],seen=new Set()
 for(let i=0;i<geo.count;i++){
 const v=new Vector3().fromBufferAttribute(geo,i)
 if(v.y>11)continue
 const key=v.toArray().join()
 if(!seen.has(key)){vertices.push(v);seen.add(key)}
 }
 for(const course of [0,37,79,90,129,161,210,282,315])for(const split of type===1?[0,1]:[0])for(const sec of [43,50,59,65,75.9,82,90,100,105]){
 s.course=course;if(sec===105)cases++;const f=sec/105,pose=flooding(s,f)
 const rest=landing(s,f,pose.drop*sizeOf[type],pose.pitch,pose.roll,split)
 const rot=new Euler(rest.roll,rest.yaw,rest.pitch,'YXZ')
 for(const part of rest.parts){
 let clearance=Infinity
 for(const v of vertices){
 if(part.side*(v.x+Math.sin(v.y*1.7)+.4*Math.sin(v.z*3))<0)continue
 const q=v.clone().applyEuler(new Euler(0,0,part.rotation))
 q.x+=part.side*16
 q.applyEuler(rot).multiplyScalar(sizeOf[type])
 clearance=Math.min(clearance,part.y+q.y-bed(s.x+q.x,s.z-q.z))
 }
 worst=Math.min(clearance,worst)
 if(clearance<-.06)console.log('Clip',type,sec,part.side,clearance)
 if(sec===105)assert(Math.abs(clearance)<.1)
 frames++
 }
 }
 }
 console.log(cases,"sinkings",frames,'poses, worst clearance',worst)
 assert(worst>=-.06)
})
