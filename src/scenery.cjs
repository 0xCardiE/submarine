const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const js=require('esbuild').buildSync({stdin:{resolveDir:process.cwd(),contents:`
import * as T from 'three'
import {watchmen,dockLife} from './life'
import {loadWorld,ports,land} from './world'
import {portsView} from './harbour'
import {shipModel,distantHull} from './fleet'
import {seabed} from './scenery'
import {breeze} from './foundering'
window.exercise=async()=>{
 await loadWorld()
 const root=new T.Group(),crew=watchmen(root,1)
 function pose(t){
 crew.clear();crew.pose(1,t,0,0,0,0,1,1,true);crew.finish()
 return Array.from(crew.meshes[0].instanceMatrix.array)
 }
 const pose1=pose(1),walking=pose(0).some((v,i)=>pose1[i]!==v)
 const scene=new T.Scene(),shade={tex:{},strength:{},transform:{value:new T.Vector4()}}
 const towns=portsView(scene,shade)
 let piers=0,fishing=0,tracked=0,safe=true
 for(const port of ports){
 const q={...port,depth:0}
 const boats=[]
 towns(q,0,1,false,()=>0,boats)
 const active=scene.children.filter(g=>g.visible&&g.userData.life&&g.children.some(o=>o.isGroup&&o.visible))
 if(!active.length)continue
 piers++
 const crane=active[0].children.find(g=>g.isGroup)
 const arm=crane.children[4].instanceMatrix
 const before=arm.array.slice()
 for(let t=0;t<46;t+=3){
 const moving=[]
 towns(q,t,1,false,()=>0,moving)
 if(moving.some(o=>land(o.x,o.z)))safe=false
 if(t===9&&boats.some((o,i)=>Math.hypot(o.x-moving[i].x,o.z-moving[i].z)>1))fishing++
 }
 if(arm.array.some((v,i)=>v!==before[i]))tracked++
 }
 const ocean=new T.Scene(),floor=seabed(ocean)
 const p={x:-83130,z:11970,depth:18,heading:80,time:0,wrecks:[{x:-83121,z:12003,time:0,duration:102,course:75}]}
 const hull=()=>ocean.children[0].children.at(-2).count
 floor(p,0,true);const early=hull()
 p.time=110;floor(p,20,true);const late=hull()
 const classGeometry=shipModel(1).geometry
 const halves=()=>ocean.children[0].children.filter(o=>o.visible&&o.geometry===classGeometry).length
 Object.assign(p.wrecks[0],{type:1,split:true})
 floor(p,21,true);const split=halves()
 p.wrecks.length=0;floor(p,22,true);const cleared=halves()===0
 const lod=Array.from({length:6},(_,i)=>{
 const low=distantHull(i),high=shipModel(i).geometry
 return Math.round(low.index.count/high.attributes.position.count*100)
 })
 floor(p,30,false)
 return {split,cleared,lod,walking,piers,tracked,fishing,safe,early,late,hidden:!ocean.children[0].visible,wind:breeze(0,1).x>breeze(0,0).x}
}
`},bundle:true,write:false}).outputFiles[0].text
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']})
 try{
 const page=await b.newPage()
 await page.addScriptTag({content:js})
 const r=await page.evaluate(()=>window.exercise())
 console.log(r)
 assert(r.split===2&&r.cleared&&r.lod.every(n=>n>0&&n<100))
 assert(r.walking&&r.wind&&r.hidden&&r.safe)
 assert(r.piers>0&&r.piers===r.tracked&&r.fishing>0)
 assert(r.early===0&&r.late>40)
 }finally{await b.close()}
})()
