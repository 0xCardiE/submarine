const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const code=require('esbuild').buildSync({stdin:{contents:"export {portsView,waterfront} from './harbour';export {land,loadWorld,ports} from './world';export {Scene,Vector4} from 'three'",resolveDir:process.cwd()},bundle:true,format:'iife',globalName:'api',write:false}).outputFiles[0].text
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']})
 try{
 const page=await b.newPage()
 await page.addScriptTag({content:code})
 const report=await page.evaluate(async()=>{
 const {Scene,Vector4,portsView,land,ports,loadWorld,waterfront}=api
 await loadWorld()
 const scene=new Scene()
 const draw=portsView(scene,{tex:{value:null},strength:{value:0},transform:{value:new Vector4()}})
 const issues=[]
 let min=Infinity,lit=0
 for(const port of ports){
 const q=waterfront(port)
 if(!land(q.x,q.z))issues.push(port.id+' origin')
 draw({...port,depth:0},0,1)
 const g=scene.children.find(o=>o.userData.origin.x===q.x)
 if(!g||!g.visible){issues.push(port.id+' missing');continue}
 const geo=g.userData.geo
 const vertices=geo.attributes.position
 if(!vertices.count||!vertices.array.every(Number.isFinite)||geo.attributes.uv.count!==vertices.count)issues.push(port.id+' mesh')
 min=Math.min(min,vertices.count)
 draw({...port,depth:0},5,0)
 if(g.userData.lamp?.visible)lit++
 draw({...port,depth:35},5,0)
 if(g.visible)issues.push(port.id+' submerged')
 }
 draw({x:0,z:1000000,depth:0},0,1)
 return {count:ports.length,issues,min,lit,remaining:scene.children.length}
 })
 console.log(report)
 assert.deepEqual(report.issues,[])
 assert.equal(report.remaining,0)
 }finally{await b.close()}
})()
